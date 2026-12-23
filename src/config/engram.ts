import { isTauri } from '@tauri-apps/api/core';
import { fetch as tauriFetch } from '@tauri-apps/plugin-http';
import axios from 'axios';
import { buildEngramClientOptions, resolveEngramTransport } from './engram-transport.ts';

const transport = resolveEngramTransport({
  isTauri: isTauri(),
  envUrl: import.meta.env.VITE_ENGRAM_URL
});

if (transport.ignoredUrl !== undefined) {
  console.warn(
    `Ignoring VITE_ENGRAM_URL "${transport.ignoredUrl}": using ${transport.baseURL} instead. ` +
      'The desktop HTTP capability only authorizes the local Engram server.'
  );
}

// Inside the packaged app the webview's CORS rules do not apply to the Tauri
// HTTP plugin: route the same axios instance through the Rust-side fetch.
export const engramApi = axios.create({
  ...buildEngramClientOptions(transport, tauriFetch),
  timeout: 8000,
  headers: {
    'Content-Type': 'application/json'
  }
});
