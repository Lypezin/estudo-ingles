import type { ParsedEpubBook } from './epubParser';
import { archiveRecordKey, stableArchiveRecordId } from './archival';

const DB_NAME = 'ingles2027_idb_v1';
const DB_VERSION = 2;
const STORE_EPUB_BOOKS = 'epub_books';
const STORE_ARCHIVE = 'archive_records';

const LOOKUP_CACHE_KEY = 'ingles2027_lookup_cache_v1';
const TRANSLATE_CACHE_KEY = 'ingles2027_translate_cache_v1';

export type ArchiveBucket =
  | 'activityEvents'
  | 'exerciseAttempts'
  | 'reviewLogs'
  | 'readingHistory'
  | 'subtitleHistory'
  | 'listeningHistory'
  | 'quickInbox'
  | 'savedTexts';

export interface ArchivedRecordRow {
  id: string; // `${bucket}::${recordId}`
  bucket: ArchiveBucket;
  recordId: string;
  at: string;
  payload: unknown;
}

export interface ArchivedRecordPatch {
  recordId: string;
  payload: Record<string, unknown>;
  at?: string;
}

export interface OfflineStorageStats {
  localStorageKb: number;
  cacheEntries: number;
  epubCount: number;
  epubChapters: number;
  archivedRecordsCount?: number;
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
        if (!db.objectStoreNames.contains(STORE_ARCHIVE)) {
          const arch = db.createObjectStore(STORE_ARCHIVE, { keyPath: 'id' });
          arch.createIndex('by_bucket', 'bucket', { unique: false });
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

// =============================================================================
// ARQUIVAMENTO DE HISTÓRICO EM INDEXEDDB (SEÇÃO 7.7 — SEM PERDA SILENCIOSA)
// =============================================================================
export async function restoreArchivedRows(rows: ArchivedRecordRow[]): Promise<number> {
  if (!rows.length) return 0;
  const db = await openLocalDb();
  if (!db) return 0;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_ARCHIVE, 'readwrite');
      const store = tx.objectStore(STORE_ARCHIVE);
      let written = 0;
      for (const row of rows) {
        if (!row || typeof row.id !== 'string' || typeof row.bucket !== 'string') continue;
        store.put(row);
        written++;
      }
      tx.oncomplete = () => {
        db.close();
        resolve(written);
      };
      tx.onerror = () => {
        db.close();
        resolve(0);
      };
      tx.onabort = () => {
        db.close();
        resolve(0);
      };
    } catch {
      try {
        db.close();
      } catch {
        // ignore
      }
      resolve(0);
    }
  });
}

export async function archiveRecordsBatch<
  T extends { id?: string; at?: string; endedAt?: string; createdAt?: string; date?: string; cardId?: string; questionId?: string }
>(
  bucket: ArchiveBucket,
  records: T[]
): Promise<number> {
  if (!records.length) return 0;
  const db = await openLocalDb();
  if (!db) return 0;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_ARCHIVE, 'readwrite');
      const store = tx.objectStore(STORE_ARCHIVE);
      let written = 0;
      for (let i = 0; i < records.length; i++) {
        const rec = records[i];
        const recordId = stableArchiveRecordId(bucket, rec);
        const row: ArchivedRecordRow = {
          id: archiveRecordKey(bucket, recordId),
          bucket,
          recordId,
          at: rec.at || rec.endedAt || rec.createdAt || rec.date || new Date().toISOString(),
          payload: rec
        };
        store.put(row);
        written++;
      }
      tx.oncomplete = () => {
        db.close();
        resolve(written);
      };
      tx.onerror = () => {
        db.close();
        resolve(0);
      };
      tx.onabort = () => {
        db.close();
        resolve(0);
      };
    } catch {
      try {
        db.close();
      } catch {
        // ignore
      }
      resolve(0);
    }
  });
}

/**
 * Applies partial updates to existing archived payloads without replacing fields
 * that were stored by the original archive write.
 */
export async function patchArchivedRecords(
  bucket: ArchiveBucket,
  patches: ArchivedRecordPatch[]
): Promise<number> {
  if (!patches.length) return 0;
  const mergedPatches = new Map<string, ArchivedRecordPatch>();
  for (const patch of patches) {
    if (!patch || typeof patch.recordId !== 'string' || !patch.recordId.trim()) continue;
    const previous = mergedPatches.get(patch.recordId);
    mergedPatches.set(patch.recordId, {
      recordId: patch.recordId,
      payload: { ...(previous?.payload || {}), ...(patch.payload || {}) },
      at: patch.at || previous?.at
    });
  }
  if (!mergedPatches.size) return 0;

  const db = await openLocalDb();
  if (!db) return 0;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_ARCHIVE, 'readwrite');
      const store = tx.objectStore(STORE_ARCHIVE);
      let patched = 0;
      let settled = false;
      tx.oncomplete = () => {
        if (settled) return;
        settled = true;
        db.close();
        resolve(patched);
      };
      tx.onerror = () => {
        if (settled) return;
        settled = true;
        db.close();
        resolve(0);
      };
      tx.onabort = () => {
        if (settled) return;
        settled = true;
        db.close();
        resolve(0);
      };

      for (const patch of mergedPatches.values()) {
        const id = archiveRecordKey(bucket, patch.recordId);
        const request = store.get(id);
        request.onsuccess = () => {
          const row = request.result as ArchivedRecordRow | undefined;
          if (!row || row.id !== id || row.bucket !== bucket) return;
          const previousPayload =
            row.payload && typeof row.payload === 'object' && !Array.isArray(row.payload)
              ? row.payload as Record<string, unknown>
              : {};
          store.put({
            ...row,
            at: patch.at || row.at,
            payload: { ...previousPayload, ...patch.payload }
          } satisfies ArchivedRecordRow);
          patched++;
        };
      }
    } catch {
      try {
        db.close();
      } catch {
        // ignore
      }
      resolve(0);
    }
  });
}

export async function listArchivedRecords(bucket?: ArchiveBucket): Promise<ArchivedRecordRow[]> {
  const db = await openLocalDb();
  if (!db) return [];

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_ARCHIVE, 'readonly');
      const store = tx.objectStore(STORE_ARCHIVE);
      const req = bucket ? store.index('by_bucket').getAll(bucket) : store.getAll();
      req.onsuccess = () => {
        const rows = Array.isArray(req.result) ? (req.result as ArchivedRecordRow[]) : [];
        rows.sort((a, b) => (b.at || '').localeCompare(a.at || ''));
        db.close();
        resolve(rows);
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

export async function countArchivedRecords(): Promise<number> {
  const db = await openLocalDb();
  if (!db) return 0;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_ARCHIVE, 'readonly');
      const req = tx.objectStore(STORE_ARCHIVE).count();
      req.onsuccess = () => {
        const total = typeof req.result === 'number' ? req.result : 0;
        db.close();
        resolve(total);
      };
      req.onerror = () => {
        db.close();
        resolve(0);
      };
    } catch {
      try {
        db.close();
      } catch {
        // ignore
      }
      resolve(0);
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

  const [books, archivedRecordsCount] = await Promise.all([
    listSavedEpubBooks(),
    countArchivedRecords()
  ]);
  const epubCount = books.length;
  const epubChapters = books.reduce((sum, b) => sum + (b.chapters?.length || 0), 0);

  return {
    localStorageKb,
    cacheEntries,
    epubCount,
    epubChapters,
    archivedRecordsCount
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
