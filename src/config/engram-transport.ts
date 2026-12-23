export const DEFAULT_ENGRAM_URL = 'http://127.0.0.1:7437';

export interface EngramTransportInput {
  isTauri: boolean;
  envUrl?: string;
}

export interface EngramTransport {
  baseURL: string;
  nativeFetch: boolean;
}

const isAbsoluteHttpUrl = (url: string) => /^https?:\/\//i.test(url);

/**
 * Chooses the Engram base URL and whether requests must use the native Tauri
 * fetch. A relative URL (the Vite `/engram-api` proxy) only works in the
 * browser; the packaged app has no dev proxy, so it falls back to the local
 * server there.
 */
export function resolveEngramTransport({ isTauri, envUrl }: EngramTransportInput): EngramTransport {
  const nativeFetch = isTauri;

  if (!envUrl) {
    return { baseURL: DEFAULT_ENGRAM_URL, nativeFetch };
  }

  if (isAbsoluteHttpUrl(envUrl)) {
    return { baseURL: envUrl, nativeFetch };
  }

  return { baseURL: isTauri ? DEFAULT_ENGRAM_URL : envUrl, nativeFetch };
}
