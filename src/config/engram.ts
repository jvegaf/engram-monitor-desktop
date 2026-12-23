import { isTauri } from '@tauri-apps/api/core';
import { fetch as tauriFetch } from '@tauri-apps/plugin-http';
import axios from 'axios';
import { resolveEngramTransport } from './engram-transport.ts';

const transport = resolveEngramTransport({
  isTauri: isTauri(),
  envUrl: import.meta.env.VITE_ENGRAM_URL
});

// Inside the packaged app the webview's CORS rules do not apply to the Tauri
// HTTP plugin: route the same axios instance through the Rust-side fetch.
export const engramApi = axios.create({
  baseURL: transport.baseURL,
  timeout: 8000,
  headers: {
    'Content-Type': 'application/json'
  },
  ...(transport.nativeFetch ? { adapter: 'fetch', env: { fetch: tauriFetch } } : {})
});
