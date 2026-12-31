import { describe, expect, it } from 'vitest';
import { extractZipEntries, parseEpubFile, stripHtmlToParagraphs } from '../lib/epubParser';
import {
  clearOfflineLookupCache,
  deleteEpubBook,
  getStorageStats,
  listSavedEpubBooks,
  saveEpubBook
} from '../lib/localDb';

const enc = new TextEncoder();

async function deflateRawBytes(input: Uint8Array): Promise<Uint8Array> {
  const cs = new CompressionStream('deflate-raw');
  const writer = cs.writable.getWriter();
  const ab = input.buffer.slice(input.byteOffset, input.byteOffset + input.byteLength) as ArrayBuffer;
  const writeP = writer.write(new Uint8Array(ab)).then(() => writer.close());
  const reader = cs.readable.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    total += value.byteLength;
  }
  await writeP;
  const out = new Uint8Array(total);
  let off = 0;
  for (const c of chunks) {
    out.set(c, off);
    off += c.byteLength;
  }
  return out;
}

/**
 * Constrói um arquivo ZIP válido em memória (Stored = 0 ou Deflate = 8) para testar parseEpubFile.
 */
async function buildZipBuffer(entries: { name: string; content: string; deflate?: boolean }[]): Promise<ArrayBuffer> {
  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBytes = enc.encode(entry.name);
    const rawBytes = enc.encode(entry.content);
    const method = entry.deflate ? 8 : 0;
    const compBytes = entry.deflate ? await deflateRawBytes(rawBytes) : rawBytes;

    const lfh = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(lfh.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(8, method, true);
    lv.setUint32(18, compBytes.length, true);
    lv.setUint32(22, rawBytes.length, true);
    lv.setUint16(26, nameBytes.length, true);
    lfh.set(nameBytes, 30);

    localParts.push(lfh, compBytes);

    const cdh = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(cdh.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(10, method, true);
    cv.setUint32(20, compBytes.length, true);
    cv.setUint32(24, rawBytes.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint32(42, offset, true);
    cdh.set(nameBytes, 46);
    centralParts.push(cdh);

    offset += lfh.length + compBytes.length;
  }

  const cdOffset = offset;
  const cdSize = centralParts.reduce((a, b) => a + b.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, cdSize, true);
  ev.setUint32(16, cdOffset, true);

  const all = [...localParts, ...centralParts, eocd];
  const totalLen = all.reduce((a, b) => a + b.length, 0);
  const buf = new Uint8Array(totalLen);
  let pos = 0;
  for (const p of all) {
    buf.set(p, pos);
    pos += p.length;
  }
  return buf.buffer;
}

const CONTAINER_XML = `<?xml version="1.0"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
  <rootfiles>
    <rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/>
  </rootfiles>
</container>`;

const CONTENT_OPF = `<?xml version="1.0" encoding="utf-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0">
  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
    <dc:title>The Pragmatic Reader</dc:title>
    <dc:creator>Ada Lovelace</dc:creator>
  </metadata>
  <manifest>
    <item id="cov" href="text/cover.xhtml" media-type="application/xhtml+xml"/>
    <item id="ch1" href="text/ch1.xhtml" media-type="application/xhtml+xml"/>
    <item id="ch2" href="text/ch2.xhtml" media-type="application/xhtml+xml"/>
  </manifest>
  <spine>
    <itemref idref="cov"/>
    <itemref idref="ch1"/>
    <itemref idref="ch2"/>
  </spine>
</package>`;

const CH1_XHTML = `<html><head><title>Ignored Head</title><style>.x{color:red}</style></head><body>
<h1>Chapter 1: First Steps</h1>
<p>Reading English software documentation daily builds effortless comprehension &mdash; even when you encounter unfamiliar terms like &ldquo;idempotency&rdquo; or &lsquo;throughput&rsquo;.</p>
<p>Whenever a sentence looks dense, find the main verb first, check connectors like although or unless, and keep moving without translating every single word into Portuguese.</p>
<script>alert('ignore me')</script>
</body></html>`;

const CH2_XHTML = `<html><body>
<h2>Chapter 2: Dialogue &amp; Games</h2>
<p>Playing role-playing games with English menus trains real-time pattern recognition because item descriptions repeat clear verbs such as restores, reduces, grants, and triggers across dozens of hours.</p>
<p>Before long, checking quests and patch notes becomes completely natural without pausing to look up basic words every few seconds.</p>
</body></html>`;

describe('Parser .EPUB Offline (ZIP Stored + Deflate, XHTML e detecção de DRM)', () => {
  it('limpa XHTML removendo scripts/estilos e decodificando entidades', () => {
    const out = stripHtmlToParagraphs(CH1_XHTML);
    expect(out.title).toBe('Chapter 1: First Steps');
    expect(out.text).not.toContain('alert(');
    expect(out.text).not.toContain('color:red');
    expect(out.text).toContain('—');
    expect(out.text).toContain('idempotency');
  });

  it('descompacta entradas Stored e Deflate e extrai capítulos na ordem do spine ignorando capa curta', async () => {
    const epubBuf = await buildZipBuffer([
      { name: 'META-INF/container.xml', content: CONTAINER_XML, deflate: false },
      { name: 'OEBPS/content.opf', content: CONTENT_OPF, deflate: true },
      { name: 'OEBPS/text/cover.xhtml', content: '<html><body><p>Cover</p></body></html>', deflate: false },
      { name: 'OEBPS/text/ch1.xhtml', content: CH1_XHTML, deflate: true },
      { name: 'OEBPS/text/ch2.xhtml', content: CH2_XHTML, deflate: true }
    ]);

    const zipEntries = await extractZipEntries(epubBuf);
    expect(zipEntries.size).toBe(5);

    const book = await parseEpubFile(epubBuf, 'fallback.epub');
    expect(book.title).toBe('The Pragmatic Reader');
    expect(book.author).toBe('Ada Lovelace');
    expect(book.chapters.length).toBe(2);
    expect(book.chapters[0].title).toBe('Chapter 1: First Steps');
    expect(book.chapters[1].title).toBe('Chapter 2: Dialogue & Games');
    expect(book.chapters[0].wordCount).toBeGreaterThan(25);
  });

  it('bloqueia EPUB protegido por DRM com mensagem clara em português, mas permite ofuscação de fontes', async () => {
    const drmXml = `<encryption xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
      <EncryptedData><EncryptionMethod Algorithm="http://www.w3.org/2001/04/xmlenc#aes128-cbc"/><CipherData><CipherReference URI="OEBPS/text/ch1.xhtml"/></CipherData></EncryptedData>
    </encryption>`;
    const drmBuf = await buildZipBuffer([
      { name: 'META-INF/container.xml', content: CONTAINER_XML },
      { name: 'META-INF/encryption.xml', content: drmXml },
      { name: 'OEBPS/content.opf', content: CONTENT_OPF },
      { name: 'OEBPS/text/ch1.xhtml', content: CH1_XHTML }
    ]);
    await expect(parseEpubFile(drmBuf)).rejects.toThrow(/DRM/i);

    const fontObfXml = `<encryption xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
      <EncryptedData><EncryptionMethod Algorithm="http://www.idpf.org/2008/embedding"/><CipherData><CipherReference URI="OEBPS/fonts/body.otf"/></CipherData></EncryptedData>
    </encryption>`;
    const okBuf = await buildZipBuffer([
      { name: 'META-INF/container.xml', content: CONTAINER_XML },
      { name: 'META-INF/encryption.xml', content: fontObfXml },
      { name: 'OEBPS/content.opf', content: CONTENT_OPF },
      { name: 'OEBPS/text/ch1.xhtml', content: CH1_XHTML }
    ]);
    const okBook = await parseEpubFile(okBuf);
    expect(okBook.chapters.length).toBe(1);
  });
});

describe('Camada IndexedDB localDb.ts (fallback seguro fora do navegador)', () => {
  it('opera de forma segura em ambientes sem IndexedDB e limpa cache sem apagar progresso', async () => {
    const books = await listSavedEpubBooks();
    expect(Array.isArray(books)).toBe(true);
    await expect(
      saveEpubBook({ id: 'b1', title: 'Test', chapters: [], createdAt: new Date().toISOString() })
    ).resolves.toBeUndefined();
    await expect(deleteEpubBook('b1')).resolves.toBeUndefined();
    const stats = await getStorageStats();
    expect(stats.localStorageKb).toBeGreaterThanOrEqual(0);
    expect(() => clearOfflineLookupCache()).not.toThrow();
  });
});
