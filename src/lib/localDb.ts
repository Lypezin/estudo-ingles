import type { ParsedEpubBook } from './epubParser';

const DB_NAME = 'ingles2027_idb_v1';
const DB_VERSION = 1;
const STORE_EPUB_BOOKS = 'epub_books';

const LOOKUP_CACHE_KEY = 'ingles2027_lookup_cache_v1';
const TRANSLATE_CACHE_KEY = 'ingles2027_translate_cache_v1';

export interface OfflineStorageStats {
  localStorageKb: number;
  cacheEntries: number;
  epubCount: number;
  epubChapters: number;
}

function openLocalDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined' || indexedDB === null) {
    return Promise.resolve(null);
  }

  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION);

      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_EPUB_BOOKS)) {
          db.createObjectStore(STORE_EPUB_BOOKS, { keyPath: 'id' });
        }
      };

      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
      req.onblocked = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function listSavedEpubBooks(): Promise<ParsedEpubBook[]> {
  const db = await openLocalDb();
  if (!db) return [];

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_EPUB_BOOKS, 'readonly');
      const store = tx.objectStore(STORE_EPUB_BOOKS);
      const req = store.getAll();

      req.onsuccess = () => {
        const items = Array.isArray(req.result) ? (req.result as ParsedEpubBook[]) : [];
        items.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
        db.close();
        resolve(items);
      };

      req.onerror = () => {
        db.close();
        resolve([]);
      };
    } catch {
      try {
        db.close();
      } catch {
        // ignore
      }
      resolve([]);
    }
  });
}

export async function saveEpubBook(book: ParsedEpubBook): Promise<void> {
  const db = await openLocalDb();
  if (!db) return;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_EPUB_BOOKS, 'readwrite');
      const store = tx.objectStore(STORE_EPUB_BOOKS);
      store.put(book);

      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
      tx.onabort = () => {
        db.close();
        resolve();
      };
    } catch {
      try {
        db.close();
      } catch {
        // ignore
      }
      resolve();
    }
  });
}

export async function deleteEpubBook(id: string): Promise<void> {
  const db = await openLocalDb();
  if (!db) return;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_EPUB_BOOKS, 'readwrite');
      const store = tx.objectStore(STORE_EPUB_BOOKS);
      store.delete(id);

      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
      tx.onabort = () => {
        db.close();
        resolve();
      };
    } catch {
      try {
        db.close();
      } catch {
        // ignore
      }
      resolve();
    }
  });
}

function countJsonObjectEntries(storageKey: string): number {
  try {
    if (typeof localStorage === 'undefined') return 0;
    const raw = localStorage.getItem(storageKey);
    if (!raw) return 0;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return Object.keys(parsed as Record<string, unknown>).length;
    }
    return 0;
  } catch {
    return 0;
  }
}

function computeLocalStorageKb(): number {
  try {
    if (typeof localStorage === 'undefined') return 0;
    let totalBytes = 0;
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key === null) continue;
      const val = localStorage.getItem(key) || '';
      // UTF-16 code units (2 bytes/char) usados na cota do localStorage dos navegadores
      totalBytes += (key.length + val.length) * 2;
    }
    return Math.round((totalBytes / 1024) * 10) / 10;
  } catch {
    return 0;
  }
}

export async function getStorageStats(): Promise<OfflineStorageStats> {
  const localStorageKb = computeLocalStorageKb();
  const cacheEntries =
    countJsonObjectEntries(LOOKUP_CACHE_KEY) + countJsonObjectEntries(TRANSLATE_CACHE_KEY);

  const books = await listSavedEpubBooks();
  const epubCount = books.length;
  const epubChapters = books.reduce((sum, b) => sum + (b.chapters?.length || 0), 0);

  return {
    localStorageKb,
    cacheEntries,
    epubCount,
    epubChapters
  };
}

/**
 * Remove APENAS os caches temporários de dicionário e traduções.
 * Nunca altera sessões, Anki, dicionário pessoal ou histórico do usuário.
 */
export function clearOfflineLookupCache(): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.removeItem(LOOKUP_CACHE_KEY);
    localStorage.removeItem(TRANSLATE_CACHE_KEY);
  } catch {
    // ignore storage access errors
  }
}
