import { lazy, type ComponentType } from 'react';

const CHUNK_RELOAD_KEY = 'rm_chunk_reload_at';
const CHUNK_RELOAD_COOLDOWN_MS = 15_000;

export function isChunkLoadError(error: unknown): boolean {
  const msg =
    error instanceof Error
      ? `${error.name} ${error.message}`
      : typeof error === 'string'
        ? error
        : '';
  return /Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module|ChunkLoadError|Loading chunk \d+ failed|Unable to preload CSS/i.test(
    msg,
  );
}

export function triggerGuardedChunkReload(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const last = Number(window.sessionStorage.getItem(CHUNK_RELOAD_KEY) || '0');
    const now = Date.now();
    if (now - last < CHUNK_RELOAD_COOLDOWN_MS) {
      return false;
    }
    window.sessionStorage.setItem(CHUNK_RELOAD_KEY, String(now));
    window.location.reload();
    return true;
  } catch {
    return false;
  }
}

export function lazyWithRetry<T extends ComponentType<any>>(
  factory: () => Promise<{ default: T }>,
) {
  return lazy(async () => {
    try {
      const mod = await factory();
      if (typeof window !== 'undefined') {
        try {
          window.sessionStorage.removeItem(CHUNK_RELOAD_KEY);
        } catch {
          // ignore storage errors
        }
      }
      return mod;
    } catch (err) {
      if (isChunkLoadError(err) && triggerGuardedChunkReload()) {
        // Keep Suspense fallback visible while the browser reloads fresh assets
        return new Promise<{ default: T }>(() => {});
      }
      throw err;
    }
  });
}
