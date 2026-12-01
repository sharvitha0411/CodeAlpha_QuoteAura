const DB_NAME = 'quoteaura_scrapbook_media_v1';
const STORE_NAME = 'images';
const DB_VERSION = 1;

// In-memory fallback when IndexedDB is unavailable or storage quota is full
const memoryImageCache = new Map<string, string>();

function openMediaDb(): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      resolve(null);
      return;
    }
    try {
      const request = window.indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function compressUploadedImage(file: File): Promise<{
  dataUrl: string;
  wasCompressed: boolean;
}> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Please select a valid image file.'));
      return;
    }
    if (file.size > 18 * 1024 * 1024) {
      reject(new Error('Please choose an image smaller than 18 MB.'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image.'));
    reader.onload = () => {
      const rawUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!rawUrl) {
        reject(new Error('Image file appeared empty.'));
        return;
      }

      const img = new Image();
      img.onerror = () => reject(new Error('Could not decode this image format.'));
      img.onload = () => {
        const MAX_DIM = 1080;
        let targetW = img.naturalWidth || 800;
        let targetH = img.naturalHeight || 600;

        if (targetW > MAX_DIM || targetH > MAX_DIM) {
          const ratio = Math.min(MAX_DIM / targetW, MAX_DIM / targetH);
          targetW = Math.max(1, Math.round(targetW * ratio));
          targetH = Math.max(1, Math.round(targetH * ratio));
        }

        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve({ dataUrl: rawUrl, wasCompressed: false });
          return;
        }

        ctx.drawImage(img, 0, 0, targetW, targetH);
        const compressedUrl = canvas.toDataURL('image/jpeg', 0.82);
        resolve({
          dataUrl: compressedUrl,
          wasCompressed: compressedUrl.length < rawUrl.length,
        });
      };
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
  });
}

export async function saveScrapbookImage(
  imageId: string,
  dataUrl: string
): Promise<{ persisted: boolean; reason?: 'quota' | 'unavailable' }> {
  memoryImageCache.set(imageId, dataUrl);
  const db = await openMediaDb();
  if (!db) {
    return { persisted: false, reason: 'unavailable' };
  }

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(dataUrl, imageId);
      req.onerror = () => {
        const isQuota = req.error?.name === 'QuotaExceededError';
        resolve({ persisted: false, reason: isQuota ? 'quota' : 'unavailable' });
      };
      tx.oncomplete = () => {
        db.close();
        resolve({ persisted: true });
      };
      tx.onerror = () => {
        const isQuota = tx.error?.name === 'QuotaExceededError';
        db.close();
        resolve({ persisted: false, reason: isQuota ? 'quota' : 'unavailable' });
      };
    } catch {
      db.close();
      resolve({ persisted: false, reason: 'unavailable' });
    }
  });
}

export async function loadScrapbookImage(
  imageId: string
): Promise<string | null> {
  const cached = memoryImageCache.get(imageId);
  if (cached) return cached;

  const db = await openMediaDb();
  if (!db) return null;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(imageId);
      req.onsuccess = () => {
        const val = typeof req.result === 'string' ? req.result : null;
        if (val) {
          memoryImageCache.set(imageId, val);
        }
        db.close();
        resolve(val);
      };
      req.onerror = () => {
        db.close();
        resolve(null);
      };
    } catch {
      db.close();
      resolve(null);
    }
  });
}

export async function loadAllScrapbookImages(
  imageIds: string[]
): Promise<Record<string, string>> {
  const unique = Array.from(new Set(imageIds.filter(Boolean)));
  const result: Record<string, string> = {};
  await Promise.all(
    unique.map(async (id) => {
      const url = await loadScrapbookImage(id);
      if (url) {
        result[id] = url;
      }
    })
  );
  return result;
}

export async function deleteScrapbookImage(imageId: string): Promise<void> {
  memoryImageCache.delete(imageId);
  const db = await openMediaDb();
  if (!db) return;

  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(imageId);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    } catch {
      db.close();
      resolve();
    }
  });
}
