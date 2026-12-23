import { DEFAULT_ENGRAM_URL, ENGRAM_ORIGIN, isAllowedEngramOrigin } from './engram-origins.ts';

export { DEFAULT_ENGRAM_URL } from './engram-origins.ts';

export interface EngramTransportInput {
  isTauri: boolean;
  envUrl?: string;
}

export interface EngramTransport {
  baseURL: string;
  nativeFetch: boolean;
  ignoredUrl?: string;
}

export type EngramFetch = (input: URL | Request | string, init?: RequestInit) => Promise<Response>;

export interface EngramClientOptions {
  baseURL: string;
  adapter?: 'fetch';
  env?: { fetch: EngramFetch };
}

const isAbsoluteHttpUrl = (url: string) => /^https?:\/\//i.test(url);

/**
 * Chooses the Engram base URL and whether requests must use the native Tauri
 * fetch. Inside Tauri only the origin allowed by the HTTP capability is used;
 * in the browser a relative URL (the Vite `/engram-api` proxy) is kept.
 */
export function resolveEngramTransport({ isTauri, envUrl }: EngramTransportInput): EngramTransport {
  const nativeFetch = isTauri;

  // The Tauri capability only allows ENGRAM_ORIGIN, so a remote or relative
  // VITE_ENGRAM_URL must not appear supported inside the packaged app.
  if (isTauri) {
    const ignoredUrl =
      envUrl !== undefined && isAbsoluteHttpUrl(envUrl) && !isAllowedEngramOrigin(envUrl) ? envUrl : undefined;

    return {
      baseURL: ENGRAM_ORIGIN,
      nativeFetch,
      ...(ignoredUrl === undefined ? {} : { ignoredUrl })
    };
  }

  // An empty VITE_ENGRAM_URL means "unset": axios would resolve an empty
  // baseURL against the app origin (the webview's own URL), which is meaningless.
  if (envUrl === undefined || envUrl === '') {
    return { baseURL: DEFAULT_ENGRAM_URL, nativeFetch };
  }

  if (isAbsoluteHttpUrl(envUrl)) {
    return { baseURL: envUrl, nativeFetch };
  }

  return { baseURL: envUrl, nativeFetch };
}

/**
 * Builds the axios options for the resolved transport. The Tauri HTTP plugin
 * adapter is only wired when the transport asks for it and a fetch
 * implementation is supplied, so the decision is testable without a webview.
 */
export function buildEngramClientOptions(transport: EngramTransport, nativeFetch?: EngramFetch): EngramClientOptions {
  const options: EngramClientOptions = { baseURL: transport.baseURL };

  if (transport.nativeFetch && nativeFetch) {
    options.adapter = 'fetch';
    options.env = { fetch: nativeFetch };
  }

  return options;
}
