export interface ParsedEpubChapter {
  id: string;
  title: string;
  content: string;
  wordCount: number;
}

export interface ParsedEpubBook {
  id: string;
  title: string;
  author?: string;
  chapters: ParsedEpubChapter[];
  createdAt: string;
}

const SIG_EOCD = 0x06054b50;
const SIG_CENTRAL_DIR = 0x02014b50;
const SIG_LOCAL_HEADER = 0x04034b50;

const DRM_ERROR_MESSAGE = 'Este EPUB parece protegido por DRM; use um arquivo EPUB sem DRM.';

const NAMED_ENTITIES: Record<string, string> = {
  nbsp: ' ',
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  rsquo: '\u2019',
  lsquo: '\u2018',
  rdquo: '\u201D',
  ldquo: '\u201C',
  mdash: '\u2014',
  ndash: '\u2013',
  hellip: '\u2026',
  laquo: '\u00AB',
  raquo: '\u00BB',
  bull: '\u2022',
  middot: '\u00B7',
  copy: '\u00A9',
  reg: '\u00AE',
  trade: '\u2122',
  shy: '',
  ensp: ' ',
  emsp: ' ',
  thinsp: ' ',
  aacute: '\u00E1',
  Aacute: '\u00C1',
  agrave: '\u00E0',
  Agrave: '\u00C0',
  acirc: '\u00E2',
  Acirc: '\u00C2',
  atilde: '\u00E3',
  Atilde: '\u00C3',
  eacute: '\u00E9',
  Eacute: '\u00C9',
  ecirc: '\u00EA',
  Ecirc: '\u00CA',
  iacute: '\u00ED',
  Iacute: '\u00CD',
  oacute: '\u00F3',
  Oacute: '\u00D3',
  ocirc: '\u00F4',
  Ocirc: '\u00D4',
  otilde: '\u00F5',
  Otilde: '\u00D5',
  uacute: '\u00FA',
  Uacute: '\u00DA',
  ccedil: '\u00E7',
  Ccedil: '\u00C7',
  ntilde: '\u00F1',
  Ntilde: '\u00D1'
};

function decodeHtmlEntities(input: string): string {
  return input.replace(/&(#x[0-9a-fA-F]+|#\d+|[a-zA-Z]+);/g, (full, body: string) => {
    if (body.startsWith('#x') || body.startsWith('#X')) {
      const code = parseInt(body.slice(2), 16);
      if (Number.isFinite(code) && code > 0 && code <= 0x10ffff) {
        return String.fromCodePoint(code);
      }
      return full;
    }
    if (body.startsWith('#')) {
      const code = parseInt(body.slice(1), 10);
      if (Number.isFinite(code) && code > 0 && code <= 0x10ffff) {
        return String.fromCodePoint(code);
      }
      return full;
    }
    return Object.prototype.hasOwnProperty.call(NAMED_ENTITIES, body) ? NAMED_ENTITIES[body] : full;
  });
}

async function inflateRaw(compressed: Uint8Array): Promise<Uint8Array> {
  if (compressed.byteLength === 0) return new Uint8Array(0);
  if (typeof DecompressionStream === 'undefined') {
    throw new Error('Este navegador não suporta descompressão nativa (DecompressionStream) para arquivos EPUB.');
  }

  const ds = new DecompressionStream('deflate-raw');
  const writer = ds.writable.getWriter();
  const reader = ds.readable.getReader();

  const writePromise = (async () => {
    const copy = new Uint8Array(compressed.byteLength);
    copy.set(compressed);
    await writer.write(copy);
    await writer.close();
  })().catch((err) => {
    reader.cancel(err).catch(() => {});
    throw err;
  });

  const chunks: Uint8Array[] = [];
  let totalLen = 0;

  const readPromise = (async () => {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      if (value) {
        chunks.push(value);
        totalLen += value.byteLength;
      }
    }
  })();

  try {
    await Promise.all([writePromise, readPromise]);
  } catch {
    throw new Error('Não foi possível descomprimir o arquivo EPUB (arquivo corrompido ou formato incompatível).');
  }

  const out = new Uint8Array(totalLen);
  let offset = 0;
  for (const chunk of chunks) {
    out.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return out;
}

function normalizeZipPath(path: string): string {
  return path.replace(/\\/g, '/').replace(/^\/+/, '');
}

function findEocdOffset(view: DataView, totalLength: number): number {
  const minOffset = Math.max(0, totalLength - 65557);
  for (let i = totalLength - 22; i >= minOffset; i--) {
    if (view.getUint32(i, true) === SIG_EOCD) {
      const commentLen = view.getUint16(i + 20, true);
      if (i + 22 + commentLen === totalLength) {
        return i;
      }
    }
  }
  // Fallback relaxado caso haja bytes extras após o comentário ZIP
  for (let i = totalLength - 22; i >= minOffset; i--) {
    if (view.getUint32(i, true) === SIG_EOCD) {
      const cdSize = view.getUint32(i + 12, true);
      const cdOffset = view.getUint32(i + 16, true);
      if (cdOffset + cdSize <= i) {
        return i;
      }
    }
  }
  return -1;
}

/**
 * Extrai todas as entradas de um arquivo ZIP (Stored = 0 e Deflate = 8) via Central Directory.
 */
export async function extractZipEntries(buffer: ArrayBuffer): Promise<Map<string, Uint8Array>> {
  const bytes = new Uint8Array(buffer);
  if (bytes.byteLength < 22) {
    throw new Error('Arquivo inválido: este arquivo não possui estrutura ZIP/EPUB.');
  }

  const view = new DataView(buffer);
  const eocdOffset = findEocdOffset(view, bytes.byteLength);
  if (eocdOffset === -1) {
    throw new Error('Arquivo inválido: cabeçalho ZIP/EPUB não encontrado.');
  }

  const entryCount = view.getUint16(eocdOffset + 10, true);
  const cdSize = view.getUint32(eocdOffset + 12, true);
  const cdOffset = view.getUint32(eocdOffset + 16, true);

  if (cdOffset + cdSize > bytes.byteLength) {
    throw new Error('Arquivo EPUB inválido ou truncado.');
  }

  const decoder = new TextDecoder('utf-8');
  const entries = new Map<string, Uint8Array>();

  let ptr = cdOffset;
  const cdEnd = cdOffset + cdSize;

  for (let i = 0; i < entryCount && ptr + 46 <= cdEnd; i++) {
    const sig = view.getUint32(ptr, true);
    if (sig !== SIG_CENTRAL_DIR) {
      throw new Error('Arquivo EPUB inválido: diretório central ZIP corrompido.');
    }

    const flags = view.getUint16(ptr + 8, true);
    const method = view.getUint16(ptr + 10, true);
    const compressedSize = view.getUint32(ptr + 20, true);
    const uncompressedSize = view.getUint32(ptr + 24, true);
    const nameLen = view.getUint16(ptr + 28, true);
    const extraLen = view.getUint16(ptr + 30, true);
    const commentLen = view.getUint16(ptr + 32, true);
    const localOffset = view.getUint32(ptr + 42, true);

    const nameStart = ptr + 46;
    const rawName = decoder.decode(bytes.subarray(nameStart, nameStart + nameLen));
    const name = normalizeZipPath(rawName);
    ptr = nameStart + nameLen + extraLen + commentLen;

    if (!name || name.endsWith('/')) continue;

    if ((flags & 0x01) !== 0) {
      throw new Error(DRM_ERROR_MESSAGE);
    }

    if (localOffset + 30 > bytes.byteLength || view.getUint32(localOffset, true) !== SIG_LOCAL_HEADER) {
      throw new Error('Arquivo EPUB corrompido: cabeçalho local inválido.');
    }

    const localNameLen = view.getUint16(localOffset + 26, true);
    const localExtraLen = view.getUint16(localOffset + 28, true);
    const dataStart = localOffset + 30 + localNameLen + localExtraLen;
    const dataEnd = dataStart + compressedSize;

    if (dataEnd > bytes.byteLength) {
      throw new Error('Arquivo EPUB truncado ou corrompido.');
    }

    const rawSlice = bytes.subarray(dataStart, dataEnd);
    if (method === 0) {
      const out = new Uint8Array(rawSlice.byteLength);
      out.set(rawSlice);
      entries.set(name, out);
    } else if (method === 8) {
      if (compressedSize === 0 && uncompressedSize === 0) {
        entries.set(name, new Uint8Array(0));
      } else {
        const inflated = await inflateRaw(rawSlice);
        entries.set(name, inflated);
      }
    } else {
      throw new Error(`Método de compressão ZIP não suportado (${method}) no arquivo EPUB.`);
    }
  }

  return entries;
}

function cleanInlineText(raw: string): string {
  const withoutTags = raw.replace(/<[^>]+>/g, ' ');
  return decodeHtmlEntities(withoutTags).replace(/\s+/g, ' ').trim();
}

/**
 * Converte XHTML/HTML de capítulos EPUB em parágrafos limpos de texto plano.
 */
export function stripHtmlToParagraphs(xhtml: string): { title?: string; text: string } {
  const withoutComments = xhtml
    .replace(/<\?[\s\S]*?\?>/g, '')
    .replace(/<!--[\s\S]*?-->/g, '');

  const h1Match = withoutComments.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i);
  const h2Match = withoutComments.match(/<h2\b[^>]*>([\s\S]*?)<\/h2>/i);
  const titleMatch = withoutComments.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);

  const rawTitle =
    (h1Match && cleanInlineText(h1Match[1])) ||
    (h2Match && cleanInlineText(h2Match[1])) ||
    (titleMatch && cleanInlineText(titleMatch[1])) ||
    '';

  const bodyMatch = withoutComments.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i);
  let body = bodyMatch
    ? bodyMatch[1]
    : withoutComments.replace(/<head\b[^>]*>[\s\S]*?<\/head>/gi, '');

  body = body
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<svg\b[^>]*>[\s\S]*?<\/svg>/gi, '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(?:p|div|h[1-6]|li|blockquote|tr|section|article|dt|dd|header|footer)>/gi, '\n\n')
    .replace(/<hr\s*\/?>/gi, '\n\n')
    .replace(/<[^>]+>/g, '');

  const decoded = decodeHtmlEntities(body);
  const text = decoded
    .replace(/\r\n?/g, '\n')
    .replace(/[ \t\u00A0]+/g, ' ')
    .replace(/[ \t]*\n[ \t]*/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  return {
    title: rawTitle || undefined,
    text
  };
}

function getEntryCaseInsensitive(entries: Map<string, Uint8Array>, targetPath: string): Uint8Array | undefined {
  const direct = entries.get(targetPath);
  if (direct) return direct;

  let decodedPath = targetPath;
  try {
    decodedPath = decodeURIComponent(targetPath);
  } catch {
    // mantém original se houver % literal
  }
  const byDecoded = entries.get(decodedPath);
  if (byDecoded) return byDecoded;

  const lowerTarget = decodedPath.toLowerCase();
  for (const [key, val] of entries.entries()) {
    if (key.toLowerCase() === lowerTarget) return val;
  }
  return undefined;
}

function resolveRelativePath(baseDir: string, href: string): string {
  const cleanHref = href.split('#')[0].split('?')[0].trim();
  const combined = baseDir ? `${baseDir}${cleanHref}` : cleanHref;
  const parts = combined.replace(/\\/g, '/').split('/');
  const resolved: string[] = [];
  for (const part of parts) {
    if (!part || part === '.') continue;
    if (part === '..') {
      resolved.pop();
    } else {
      resolved.push(part);
    }
  }
  return resolved.join('/');
}

function parseTagAttributes(tagText: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  const attrRe = /([a-zA-Z0-9_:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
  let m: RegExpExecArray | null;
  while ((m = attrRe.exec(tagText)) !== null) {
    attrs[m[1].toLowerCase()] = decodeHtmlEntities(m[2] ?? m[3] ?? '');
  }
  return attrs;
}

function countWords(text: string): number {
  const matches = text.match(/[A-Za-zÀ-ÖØ-öø-ÿ0-9]+(?:['\u2019][A-Za-zÀ-ÖØ-öø-ÿ]+)?/g);
  return matches ? matches.length : 0;
}

function hasChapterDrm(encryptionXml: string): boolean {
  const blocks = encryptionXml.match(/<[\w:-]*EncryptedData\b[\s\S]*?<\/[\w:-]*EncryptedData>/gi);
  if (!blocks || blocks.length === 0) {
    return /<[\w:-]*EncryptedData\b/i.test(encryptionXml);
  }

  for (const block of blocks) {
    const isFontObfuscationAlgo =
      /http:\/\/www\.idpf\.org\/2008\/embedding/i.test(block) ||
      /http:\/\/ns\.adobe\.com\/pdf\/enc#RC/i.test(block);
    const uriMatch = block.match(/URI\s*=\s*(?:"([^"]+)"|'([^']+)')/i);
    const uri = (uriMatch?.[1] || uriMatch?.[2] || '').toLowerCase();
    const isFontFile = /\.(ttf|otf|woff2?|eot)$/i.test(uri);

    if (isFontObfuscationAlgo && isFontFile) {
      continue;
    }
    return true;
  }

  return false;
}

/**
 * Faz o parsing completo de um arquivo `.epub` sem DRM diretamente no navegador ou Node 22.
 */
export async function parseEpubFile(buffer: ArrayBuffer, fallbackTitle?: string): Promise<ParsedEpubBook> {
  const entries = await extractZipEntries(buffer);
  const decoder = new TextDecoder('utf-8');

  const encryptionBytes = getEntryCaseInsensitive(entries, 'META-INF/encryption.xml');
  if (encryptionBytes) {
    const encXml = decoder.decode(encryptionBytes);
    if (hasChapterDrm(encXml)) {
      throw new Error(DRM_ERROR_MESSAGE);
    }
  }

  const containerBytes = getEntryCaseInsensitive(entries, 'META-INF/container.xml');
  if (!containerBytes) {
    throw new Error('Arquivo EPUB inválido: META-INF/container.xml não encontrado.');
  }

  const containerXml = decoder.decode(containerBytes);
  const rootfileTagMatch = containerXml.match(/<[\w:-]*rootfile\b[^>]*>/i);
  const rootfileAttrs = rootfileTagMatch ? parseTagAttributes(rootfileTagMatch[0]) : {};
  const opfPath = rootfileAttrs['full-path'] ? normalizeZipPath(rootfileAttrs['full-path']) : '';

  if (!opfPath) {
    throw new Error('Arquivo EPUB inválido: caminho do pacote (.opf) não especificado em container.xml.');
  }

  const opfBytes = getEntryCaseInsensitive(entries, opfPath);
  if (!opfBytes) {
    throw new Error('Arquivo EPUB inválido: arquivo de pacote (.opf) não encontrado.');
  }

  const opfXml = decoder.decode(opfBytes);
  const lastSlash = opfPath.lastIndexOf('/');
  const opfDir = lastSlash >= 0 ? opfPath.slice(0, lastSlash + 1) : '';

  const dcTitleMatch = opfXml.match(/<(?:[\w-]+:)?title\b[^>]*>([\s\S]*?)<\/(?:[\w-]+:)?title>/i);
  const dcCreatorMatch = opfXml.match(/<(?:[\w-]+:)?creator\b[^>]*>([\s\S]*?)<\/(?:[\w-]+:)?creator>/i);

  const cleanedFallback = fallbackTitle ? fallbackTitle.replace(/\.epub$/i, '').trim() : '';
  const bookTitle = (dcTitleMatch && cleanInlineText(dcTitleMatch[1])) || cleanedFallback || 'Livro EPUB';
  const author = (dcCreatorMatch && cleanInlineText(dcCreatorMatch[1])) || undefined;

  // 1. Mapeia <manifest> (id -> href / media-type)
  const manifest = new Map<string, { href: string; mediaType: string; properties: string }>();
  const manifestMatch = opfXml.match(/<[\w:-]*manifest\b[^>]*>([\s\S]*?)<\/[\w:-]*manifest>/i);
  const manifestSource = manifestMatch ? manifestMatch[1] : opfXml;
  const itemRe = /<[\w:-]*item\b[^>]*>/gi;
  let itemMatch: RegExpExecArray | null;
  while ((itemMatch = itemRe.exec(manifestSource)) !== null) {
    const attrs = parseTagAttributes(itemMatch[0]);
    if (attrs.id && attrs.href) {
      manifest.set(attrs.id, {
        href: attrs.href,
        mediaType: attrs['media-type'] || '',
        properties: attrs.properties || ''
      });
    }
  }

  // 2. Percorre <spine> na ordem de leitura
  const spineIds: string[] = [];
  const spineMatch = opfXml.match(/<[\w:-]*spine\b[^>]*>([\s\S]*?)<\/[\w:-]*spine>/i);
  const spineSource = spineMatch ? spineMatch[1] : opfXml;
  const itemRefRe = /<[\w:-]*itemref\b[^>]*>/gi;
  let refMatch: RegExpExecArray | null;
  while ((refMatch = itemRefRe.exec(spineSource)) !== null) {
    const attrs = parseTagAttributes(refMatch[0]);
    if (attrs.idref) {
      spineIds.push(attrs.idref);
    }
  }

  if (spineIds.length === 0) {
    throw new Error('Arquivo EPUB inválido: nenhum capítulo encontrado na estrutura de leitura (<spine>).');
  }

  const rawChapters: { id: string; rawTitle?: string; content: string; wordCount: number; isNav: boolean }[] = [];

  for (const idref of spineIds) {
    const item = manifest.get(idref);
    if (!item) continue;

    // Ignora recursos puramente não-textuais se aparecerem por engano na spine
    if (item.mediaType && !/(html|xml|xhtml|text)/i.test(item.mediaType)) {
      continue;
    }

    const fullPath = resolveRelativePath(opfDir, item.href);
    const chapterBytes = getEntryCaseInsensitive(entries, fullPath);
    if (!chapterBytes) continue;

    const xhtml = decoder.decode(chapterBytes);
    const { title: extractedTitle, text } = stripHtmlToParagraphs(xhtml);
    const wordCount = countWords(text);
    if (!text || wordCount === 0) continue;

    rawChapters.push({
      id: idref,
      rawTitle: extractedTitle,
      content: text,
      wordCount,
      isNav: /\bnav\b/i.test(item.properties)
    });
  }

  if (rawChapters.length === 0) {
    throw new Error('Não foi possível extrair texto legível deste EPUB (o livro pode conter apenas imagens ou estar vazio).');
  }

  // Filtra capas/sumários curtos (< 25 palavras), exceto quando o livro inteiro só tiver seções curtas
  const substantial = rawChapters.filter((ch) => ch.wordCount >= 25 && !ch.isNav);
  const chosen = substantial.length > 0 ? substantial : rawChapters;

  const chapters: ParsedEpubChapter[] = chosen.map((ch, idx) => ({
    id: `${ch.id}-${idx + 1}`,
    title: ch.rawTitle || `Capítulo ${idx + 1}`,
    content: ch.content,
    wordCount: ch.wordCount
  }));

  return {
    id: `epub-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    title: bookTitle,
    author,
    chapters,
    createdAt: new Date().toISOString()
  };
}
