export const ENGRAM_ORIGIN = 'http://127.0.0.1:7437';

const engramUrl = new URL(ENGRAM_ORIGIN);

export const ENGRAM_HOST = engramUrl.hostname;
export const ENGRAM_PORT = engramUrl.port;
export const DEFAULT_ENGRAM_URL = engramUrl.origin;

/**
 * Every Engram origin the app may talk to. The Tauri HTTP capability must
 * allow exactly these origins, so the frontend transport and the capability
 * are configured from one list.
 */
export const ALLOWED_ENGRAM_ORIGINS = [ENGRAM_ORIGIN] as const;

export function isAllowedEngramOrigin(url: string): boolean {
  try {
    const { origin } = new URL(url);
    return (ALLOWED_ENGRAM_ORIGINS as readonly string[]).includes(origin);
  } catch {
    return false;
  }
}
