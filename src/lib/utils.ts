import type { PausePeriod } from '../types';
import { isDateInPausePeriod, saoPauloTodayISO } from './timezone';

export function pad(n: number): string {
  return String(n).padStart(2, '0');
}

export function plural(count: number, singular: string, pluralForm: string): string {
  return `${count} ${count === 1 ? singular : pluralForm}`;
}

/**
 * Calcula sequência de dias ativos protegendo os dias de descanso configurados (domingo = 0 por padrão)
 * e períodos de pausa/férias registrados, sempre no calendário de America/Sao_Paulo.
 */
export function computeStudyStreak(
  activity: Record<string, { studyMin?: number; immersionMin?: number; reviews?: number; wordsRead?: number; exercisesDone?: number }>,
  restDays: number[] = [0],
  now = new Date(),
  pausePeriods: PausePeriod[] = []
): { current: number; longest: number; todayMin: number } {
  const isActive = (iso: string) => {
    const a = activity[iso];
    if (!a) return false;
    return (
      (a.studyMin || 0) + (a.immersionMin || 0) > 0 ||
      (a.reviews || 0) > 0 ||
      (a.wordsRead || 0) > 0 ||
      (a.exercisesDone || 0) > 0
    );
  };

  const todayKey = saoPauloTodayISO(now);
  const todayUtc = new Date(`${todayKey}T12:00:00Z`);
  const todayAct = activity[todayKey];
  const todayMin = (todayAct?.studyMin || 0) + (todayAct?.immersionMin || 0);

  let current = 0;
  const cursor = new Date(todayUtc);
  if (!isActive(todayKey)) {
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  for (let i = 0; i < 400; i++) {
    const iso = cursor.toISOString().slice(0, 10);
    if (isActive(iso)) {
      current++;
    } else if (!restDays.includes(cursor.getUTCDay()) && !isDateInPausePeriod(iso, pausePeriods)) {
      break;
    }
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }

  let longest = 0;
  let run = 0;
  const start = new Date(todayUtc);
  start.setUTCDate(start.getUTCDate() - 399);
  for (let i = 0; i < 400; i++) {
    const d = new Date(start);
    d.setUTCDate(start.getUTCDate() + i);
    const iso = d.toISOString().slice(0, 10);
    if (isActive(iso)) {
      run++;
      if (run > longest) longest = run;
    } else if (!restDays.includes(d.getUTCDay()) && !isDateInPausePeriod(iso, pausePeriods)) {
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

/**
 * Embaralha alternativas de forma determinística mantendo o vínculo exato
 * com a resposta correta e justificativas das incorretas.
 */
export function shuffleOptionsWithAnswer(
  options: string[],
  correctIndex: number,
  seedKey: string
): { options: string[]; correctIndex: number; originalOrder: number[] } {
  let hash = 2166136261;
  for (let i = 0; i < seedKey.length; i++) {
    hash ^= seedKey.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const indices = options.map((_, i) => i);
  let state = Math.abs(hash) || 1;
  for (let i = indices.length - 1; i > 0; i--) {
    state = (state * 1664525 + 1013904223) >>> 0;
    const j = state % (i + 1);
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }
  return {
    options: indices.map((idx) => options[idx]),
    correctIndex: indices.indexOf(correctIndex),
    originalOrder: indices
  };
}

export function brDate(iso: string): string {
  const [, m, d] = iso.split('-');
  return `${d}/${m}`;
}

export function longBrDate(iso: string): string {
  const dt = new Date(`${iso}T12:00:00-03:00`);
  const text = new Intl.DateTimeFormat('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    weekday: 'long',
    day: 'numeric',
    month: 'long'
  }).format(dt);
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function formatClock(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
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
    window.setTimeout(() => {
      if (ctx.state !== 'closed') void ctx.close().catch(() => undefined);
    }, 700);
  } catch {
    // ignore
  }
}

export function speakEnglish(text: string, rate = 0.96, preferredVoiceName = ''): void {
  try {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'en-US';
    utter.rate = Math.min(1.5, Math.max(0.6, rate));
    const voices = window.speechSynthesis.getVoices();
    const preferred =
      (preferredVoiceName ? voices.find((v) => v.name === preferredVoiceName) : null) ||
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

function decodeHtmlEntities(s: string): string {
  return s
    .replace(/<[^>]+>/g, '')
    .replace(/\{\\[^}]+\}/g, '')
    .replace(/&apos;|&#39;/gi, "'")
    .replace(/&quot;/gi, '"')
    .replace(/&amp;/gi, '&')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .trim();
}

export function parseSrtContent(raw: string): string[] {
  const normalized = raw.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').replace(/^WEBVTT[^\n]*\n+/i, '').trim();
  const blocks = normalized.split(/\n{2,}/);
  const lines: string[] = [];

  for (const b of blocks) {
    const parts = b.split('\n').map((l) => l.trim()).filter(Boolean);
    const cleaned = parts
      .filter((l) => !/^\d+$/.test(l) && !/^\d{2}:\d{2}:\d{2}[,.]\d{3}\s*-->/.test(l) && !/^\d{2}:\d{2}[,.]\d{3}\s*-->/.test(l))
      .map(decodeHtmlEntities)
      .filter(Boolean);
    if (cleaned.length) {
      lines.push(cleaned.join(' '));
    }
  }
  if (!lines.length) {
    return normalized.split('\n').map((l) => l.trim()).filter(Boolean);
  }
  return lines;
}

export interface TimedSubtitleCue {
  id: number;
  startSec: number;
  endSec: number;
  text: string;
}

function parseTimestampSec(ts: string): number {
  const clean = ts.trim().replace(',', '.');
  const parts = clean.split(':').map(Number);
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return 0;
}

/**
 * Parser completo de .SRT e .VTT preservando timestamps exatos para o Player de Mídia Local.
 */
export function parseTimedSubtitles(raw: string): TimedSubtitleCue[] {
  const normalized = raw.replace(/\r\n/g, '\n').replace(/^\uFEFF/, '').replace(/^WEBVTT[^\n]*\n+/i, '').trim();
  const blocks = normalized.split(/\n{2,}/);
  const cues: TimedSubtitleCue[] = [];
  const timeRe = /(\d{1,2}:\d{2}:\d{2}[,.]\d{3}|\d{1,2}:\d{2}[,.]\d{3})\s*-->\s*(\d{1,2}:\d{2}:\d{2}[,.]\d{3}|\d{1,2}:\d{2}[,.]\d{3})/;

  for (const b of blocks) {
    const lines = b.split('\n').map((l) => l.trim()).filter(Boolean);
    const timeIdx = lines.findIndex((l) => timeRe.test(l));
    if (timeIdx === -1) continue;
    const match = lines[timeIdx].match(timeRe);
    if (!match) continue;
    const text = lines
      .slice(timeIdx + 1)
      .map(decodeHtmlEntities)
      .filter(Boolean)
      .join(' ');
    if (!text) continue;
    cues.push({
      id: cues.length + 1,
      startSec: parseTimestampSec(match[1]),
      endSec: parseTimestampSec(match[2]),
      text
    });
  }
  return cues.sort((a, b) => a.startSec - b.startSec);
}

// =============================================================================
// CACHE OFFLINE PERSISTENTE DE TRADUÇÕES E DEFINIÇÕES + ABORT-SAFE FETCH
// =============================================================================
const LOOKUP_CACHE_KEY = 'ingles2027_lookup_cache_v1';
const TRANSLATE_CACHE_KEY = 'ingles2027_translate_cache_v1';

export interface WordLookupResult {
  word: string;
  phonetic?: string;
  partOfSpeech?: string;
  definitionEn?: string;
  translationPt?: string;
  example?: string;
  fromCache?: boolean;
}

function readCache<T>(key: string): Record<string, T> {
  try {
    if (typeof localStorage === 'undefined') return {};
    const raw = localStorage.getItem(key);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as Record<string, T>)
      : {};
  } catch {
    return {};
  }
}

function isMyMemoryWarning(value: unknown): boolean {
  return typeof value === 'string' && /MYMEMORY WARNING/i.test(value);
}

function writeCache<T>(key: string, data: Record<string, T>, maxEntries = 600): void {
  try {
    if (typeof localStorage === 'undefined') return;
    const keys = Object.keys(data);
    if (keys.length > maxEntries) {
      const trimmed: Record<string, T> = {};
      for (const k of keys.slice(-maxEntries)) trimmed[k] = data[k];
      localStorage.setItem(key, JSON.stringify(trimmed));
    } else {
      localStorage.setItem(key, JSON.stringify(data));
    }
  } catch {
    // ignore quota errors
  }
}

export async function lookupEnglishWord(
  rawWord: string,
  signal?: AbortSignal,
  fallbackGlossary?: Record<string, { meaning: string; phonetic?: string; partOfSpeech?: string }>
): Promise<WordLookupResult> {
  const word = normalizeWord(rawWord);
  const result: WordLookupResult = { word };
  if (!word) return result;

  // 1. Checa cache persistente offline primeiro
  const cache = readCache<WordLookupResult>(LOOKUP_CACHE_KEY);
  const cachedLookup = cache[word];
  if (cachedLookup && typeof cachedLookup === 'object' && !Array.isArray(cachedLookup)) {
    if (!isMyMemoryWarning(cachedLookup.translationPt)) {
      return { ...cachedLookup, fromCache: true };
    }
    delete cache[word];
    writeCache(LOOKUP_CACHE_KEY, cache);
  } else if (cachedLookup !== undefined) {
    delete cache[word];
    writeCache(LOOKUP_CACHE_KEY, cache);
  }

  // 2. Fallback em glossário local embutido se offline
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    const localHit = fallbackGlossary?.[word];
    if (localHit) {
      return { word, translationPt: localHit.meaning, phonetic: localHit.phonetic, partOfSpeech: localHit.partOfSpeech, fromCache: true };
    }
    return result;
  }

  const [dictRes, transRes] = await Promise.allSettled([
    fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`, { signal }).then((r) => (r.ok ? r.json() : null)),
    fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(word)}&langpair=en|pt-BR`, { signal }).then((r) => (r.ok ? r.json() : null))
  ]);

  if (signal?.aborted) return result;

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

  if (transRes.status === 'fulfilled' && transRes.value?.responseStatus === 200 && transRes.value?.responseData?.translatedText) {
    const translated = String(transRes.value.responseData.translatedText);
    if (!/MYMEMORY WARNING/i.test(translated)) result.translationPt = translated;
  }

  if (!result.translationPt && fallbackGlossary?.[word]) {
    result.translationPt = fallbackGlossary[word].meaning;
  }

  if (result.translationPt || result.definitionEn) {
    cache[word] = result;
    writeCache(LOOKUP_CACHE_KEY, cache);
  }

  return result;
}

export async function translateEnglishText(text: string, signal?: AbortSignal): Promise<string | null> {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) return null;
  const key = clean.slice(0, 480);

  const cache = readCache<string>(TRANSLATE_CACHE_KEY);
  const cachedTranslation = cache[key];
  if (typeof cachedTranslation === 'string' && !isMyMemoryWarning(cachedTranslation)) return cachedTranslation;
  if (cachedTranslation !== undefined) {
    delete cache[key];
    writeCache(TRANSLATE_CACHE_KEY, cache);
  }

  if (typeof navigator !== 'undefined' && navigator.onLine === false) return null;

  try {
    const res = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(key)}&langpair=en|pt-BR`, { signal });
    if (signal?.aborted || !res.ok) return null;
    const json = await res.json();
    const pt = json?.responseData?.translatedText;
    if (json?.responseStatus === 200 && pt && !isMyMemoryWarning(String(pt))) {
      const str = String(pt);
      cache[key] = str;
      writeCache(TRANSLATE_CACHE_KEY, cache);
      return str;
    }
    return null;
  } catch {
    return null;
  }
}
