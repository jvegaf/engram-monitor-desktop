import assert from 'node:assert/strict';
import test from 'node:test';
import { resolveEngramTransport } from './engram-transport.ts';

const DEFAULT_URL = 'http://127.0.0.1:7437';

test('missing envUrl falls back to the local Engram server', () => {
  assert.deepEqual(resolveEngramTransport({ isTauri: false, envUrl: undefined }), {
    baseURL: DEFAULT_URL,
    nativeFetch: false
  });
  assert.deepEqual(resolveEngramTransport({ isTauri: true, envUrl: undefined }), {
    baseURL: DEFAULT_URL,
    nativeFetch: true
  });
});

test('absolute http(s) envUrl wins in both shells', () => {
  for (const isTauri of [false, true]) {
    assert.deepEqual(resolveEngramTransport({ isTauri, envUrl: 'http://10.0.0.5:7437' }), {
      baseURL: 'http://10.0.0.5:7437',
      nativeFetch: isTauri
    });
    assert.deepEqual(resolveEngramTransport({ isTauri, envUrl: 'https://engram.example.com' }), {
      baseURL: 'https://engram.example.com',
      nativeFetch: isTauri
    });
  }
});

test('relative envUrl is kept outside Tauri so the Vite proxy handles it', () => {
  assert.deepEqual(resolveEngramTransport({ isTauri: false, envUrl: '/engram-api' }), {
    baseURL: '/engram-api',
    nativeFetch: false
  });
});

test('relative envUrl resolves to the local server inside Tauri (no proxy)', () => {
  assert.deepEqual(resolveEngramTransport({ isTauri: true, envUrl: '/engram-api' }), {
    baseURL: DEFAULT_URL,
    nativeFetch: true
  });
});
