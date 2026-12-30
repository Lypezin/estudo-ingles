export function pad(n: number): string {
  return String(n).padStart(2, '0');
}

export function todayISO(): string {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function isoToLocalDay(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso.slice(0, 10);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/**
 * Calcula sequência de dias ativos (streak) protegendo o domingo livre da trilha:
 * se o domingo tiver 0 min, a sequência não quebra (mas conta se você estudar nele).
 */
export function computeStudyStreak(
  activity: Record<string, { studyMin?: number; immersionMin?: number; reviews?: number; wordsRead?: number }>
): { current: number; longest: number; todayMin: number } {
  const isActive = (iso: string) => {
    const a = activity[iso];
    if (!a) return false;
    return (a.studyMin || 0) + (a.immersionMin || 0) > 0 || (a.reviews || 0) > 0 || (a.wordsRead || 0) > 0;
  };

  const today = new Date();
  today.setHours(12, 0, 0, 0);
  const todayKey = `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`;
  const todayAct = activity[todayKey];
  const todayMin = (todayAct?.studyMin || 0) + (todayAct?.immersionMin || 0);

  // Sequência atual olhando para trás a partir de hoje (ou ontem, caso hoje ainda não tenha estudado)
  let current = 0;
  const cursor = new Date(today);
  if (!isActive(todayKey)) {
    cursor.setDate(cursor.getDate() - 1);
  }
  for (let i = 0; i < 400; i++) {
    const iso = `${cursor.getFullYear()}-${pad(cursor.getMonth() + 1)}-${pad(cursor.getDate())}`;
    if (isActive(iso)) {
      current++;
    } else if (cursor.getDay() !== 0) {
      break;
    }
    cursor.setDate(cursor.getDate() - 1);
  }

  // Maior sequência histórica (últimos 400 dias)
  let longest = 0;
  let run = 0;
  const start = new Date(today);
  start.setDate(start.getDate() - 399);
  for (let i = 0; i < 400; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    const iso = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    if (isActive(iso)) {
      run++;
      if (run > longest) longest = run;
    } else if (d.getDay() !== 0) {
      run = 0;
    }
  }

  return { current, longest: Math.max(longest, current), todayMin };
}

export function normalizeWord(raw: string): string {
  return raw
    .replace(/[\u2018\u2019]/g, "'")
    .toLowerCase()
    .replace(/^[^a-z']+|[^a-z']+$/g, '');
}

export function getWordCandidates(raw: string): string[] {
  const w = normalizeWord(raw);
  if (!w) return [];
  const out = new Set<string>([w]);
  if (w.endsWith("'s") && w.length > 3) out.add(w.slice(0, -2));
  if (w.endsWith('ies') && w.length > 4) out.add(`${w.slice(0, -3)}y`);
  if (w.endsWith('ied') && w.length > 4) out.add(`${w.slice(0, -3)}y`);
  if (w.endsWith('es') && w.length > 4) out.add(w.slice(0, -2));
  if (w.endsWith('s') && !w.endsWith('ss') && w.length > 3) out.add(w.slice(0, -1));
  if (w.endsWith('ed') && w.length > 4) {
    out.add(w.slice(0, -2));
    out.add(w.slice(0, -1));
    if (w.length > 5 && w[w.length - 3] === w[w.length - 4]) out.add(w.slice(0, -3));
  }
  if (w.endsWith('ing') && w.length > 5) {
    out.add(w.slice(0, -3));
    out.add(`${w.slice(0, -3)}e`);
    if (w.length > 6 && w[w.length - 4] === w[w.length - 5]) out.add(w.slice(0, -4));
  }
  return Array.from(out);
}

export function brDate(iso: string): string {
  const [, m, d] = iso.split('-');
  return `${d}/${m}`;
}

export function longBrDate(iso: string): string {
  const dt = new Date(iso + 'T12:00:00');
  const text = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }).format(dt);
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function formatClock(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${pad(m)}:${pad(s)}`;
}

export function playGentleChime(): void {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    [523.25, 659.25].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.07, ctx.currentTime + idx * 0.16);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.16 + 0.42);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + idx * 0.16);
      osc.stop(ctx.currentTime + idx * 0.16 + 0.44);
    });
  } catch {
    // ignore
  }
}

export function speakEnglish(text: string, rate = 0.96): void {
  try {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'en-US';
    utter.rate = rate;
    const voices = window.speechSynthesis.getVoices();
    const preferred =
      voices.find((v) => /en[-_]US/i.test(v.lang) && /Natural|Google|Samantha|Aria|Guy/i.test(v.name)) ||
      voices.find((v) => /^en/i.test(v.lang));
    if (preferred) utter.voice = preferred;
    window.speechSynthesis.speak(utter);
  } catch {
    // ignore
  }
}

export function downloadTextFile(content: string, filename: string, mime = 'application/json;charset=utf-8'): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Limpa arquivos .srt (legendas de filmes e séries) removendo índices,
 * timestamps e tags HTML, devolvendo blocos limpos de diálogo.
 */
export function parseSrtContent(raw: string): string[] {
  const normalized = raw.replace(/\r\n/g, '\n').trim();
  const blocks = normalized.split(/\n{2,}/);
  const lines: string[] = [];

  for (const b of blocks) {
    const parts = b.split('\n').map((l) => l.trim()).filter(Boolean);
    const cleaned = parts
      .filter((l) => !/^\d+$/.test(l) && !/^\d{2}:\d{2}:\d{2}[,.]\d{3}\s*-->/.test(l))
      .map((l) =>
        l
          .replace(/<[^>]+>/g, '')
          .replace(/\{\\[^}]+\}/g, '')
          .replace(/&apos;|&#39;/gi, "'")
          .replace(/&quot;/gi, '"')
          .replace(/&amp;/gi, '&')
          .replace(/&nbsp;/gi, ' ')
          .replace(/&lt;/gi, '<')
          .replace(/&gt;/gi, '>')
          .trim()
      )
      .filter(Boolean);
    if (cleaned.length) {
      lines.push(cleaned.join(' '));
    }
  }
  // Se não tinha cara de .srt, trata linha a linha
  if (!lines.length) {
    return normalized.split('\n').map((l) => l.trim()).filter(Boolean);
  }
  return lines;
}

export interface WordLookupResult {
  word: string;
  phonetic?: string;
  partOfSpeech?: string;
  definitionEn?: string;
  translationPt?: string;
  example?: string;
}

export async function lookupEnglishWord(rawWord: string): Promise<WordLookupResult> {
  const word = normalizeWord(rawWord);
  const result: WordLookupResult = { word };
  if (!word) return result;

  // Consulta em paralelo: Dicionário EN gratuito + tradução PT gratuita
  const [dictRes, transRes] = await Promise.allSettled([
    fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`).then((r) => (r.ok ? r.json() : null)),
    fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(word)}&langpair=en|pt-BR`).then((r) => (r.ok ? r.json() : null))
  ]);

  if (dictRes.status === 'fulfilled' && Array.isArray(dictRes.value) && dictRes.value[0]) {
    const entry = dictRes.value[0];
    result.phonetic = entry.phonetic || entry.phonetics?.find((p: { text?: string }) => p.text)?.text;
    const meaning = entry.meanings?.[0];
    if (meaning) {
      result.partOfSpeech = meaning.partOfSpeech;
      result.definitionEn = meaning.definitions?.[0]?.definition;
      result.example = meaning.definitions?.[0]?.example;
    }
  }

  if (transRes.status === 'fulfilled' && transRes.value?.responseData?.translatedText) {
    result.translationPt = String(transRes.value.responseData.translatedText);
  }

  return result;
}

export async function translateEnglishText(text: string): Promise<string | null> {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) return null;
  try {
    const res = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(clean.slice(0, 480))}&langpair=en|pt-BR`);
    if (!res.ok) return null;
    const json = await res.json();
    const pt = json?.responseData?.translatedText;
    return pt ? String(pt) : null;
  } catch {
    return null;
  }
}
