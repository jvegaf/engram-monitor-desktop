import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { ALLOWED_ENGRAM_ORIGINS, ENGRAM_ORIGIN } from './engram-origins.ts';
import type { EngramFetch } from './engram-transport.ts';
import { buildEngramClientOptions, DEFAULT_ENGRAM_URL, resolveEngramTransport } from './engram-transport.ts';

const DEFAULT_URL = DEFAULT_ENGRAM_URL;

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

test('absolute http(s) envUrl wins outside Tauri', () => {
  for (const envUrl of ['http://10.0.0.5:7437', 'https://engram.example.com']) {
    assert.deepEqual(resolveEngramTransport({ isTauri: false, envUrl }), {
      baseURL: envUrl,
      nativeFetch: false
    });
  }
});

test('inside Tauri the base URL is always the allowed Engram origin', () => {
  const cases: [string | undefined, string | undefined][] = [
    [undefined, undefined],
    ['http://10.0.0.5:7437', 'http://10.0.0.5:7437'],
    ['https://engram.example.com', 'https://engram.example.com'],
    ['/engram-api', undefined],
    ['', undefined]
  ];

  for (const [envUrl, ignoredUrl] of cases) {
    assert.deepEqual(resolveEngramTransport({ isTauri: true, envUrl }), {
      baseURL: ENGRAM_ORIGIN,
      nativeFetch: true,
      ...(ignoredUrl === undefined ? {} : { ignoredUrl })
    });
  }
});

test('inside Tauri a non-allowed absolute envUrl is reported as ignored', () => {
  for (const envUrl of ['http://10.0.0.5:7437', 'https://engram.example.com']) {
    assert.deepEqual(resolveEngramTransport({ isTauri: true, envUrl }), {
      baseURL: ENGRAM_ORIGIN,
      nativeFetch: true,
      ignoredUrl: envUrl
    });
  }
});

test('inside Tauri an absolute envUrl equal to the allowed origin is not reported as ignored', () => {
  assert.deepEqual(resolveEngramTransport({ isTauri: true, envUrl: ENGRAM_ORIGIN }), {
    baseURL: ENGRAM_ORIGIN,
    nativeFetch: true
  });
});

test('inside Tauri a relative envUrl is not reported as ignored', () => {
  assert.deepEqual(resolveEngramTransport({ isTauri: true, envUrl: '/engram-api' }), {
    baseURL: ENGRAM_ORIGIN,
    nativeFetch: true
  });
});

test('outside Tauri an absolute envUrl is not reported as ignored', () => {
  assert.deepEqual(resolveEngramTransport({ isTauri: false, envUrl: 'https://engram.example.com' }), {
    baseURL: 'https://engram.example.com',
    nativeFetch: false
  });
});

test('relative envUrl is kept outside Tauri so the Vite proxy handles it', () => {
  assert.deepEqual(resolveEngramTransport({ isTauri: false, envUrl: '/engram-api' }), {
    baseURL: '/engram-api',
    nativeFetch: false
  });
});

test('an empty envUrl is treated as unset in both shells', () => {
  assert.deepEqual(resolveEngramTransport({ isTauri: false, envUrl: '' }), {
    baseURL: DEFAULT_URL,
    nativeFetch: false
  });
  assert.deepEqual(resolveEngramTransport({ isTauri: true, envUrl: '' }), {
    baseURL: ENGRAM_ORIGIN,
    nativeFetch: true
  });
});

test('the Tauri HTTP capability only allows the shared Engram origin allowlist', () => {
  const capability = JSON.parse(
    readFileSync(new URL('../../src-tauri/capabilities/default.json', import.meta.url), 'utf8')
  ) as { permissions: Array<string | { allow?: Array<{ url?: string }> }> };

  const allowedUrls = capability.permissions.flatMap((permission) =>
    typeof permission === 'string' ? [] : (permission.allow ?? []).flatMap(({ url }) => (url ? [url] : []))
  );

  assert.ok(allowedUrls.length > 0, 'the capability must allow at least one Engram origin');
  for (const url of allowedUrls) {
    assert.match(url, /^https?:\/\/[^/]+\/\*$/, `${url} must be "<origin>/*"`);
    const origin = url.slice(0, -2);
    assert.ok(
      (ALLOWED_ENGRAM_ORIGINS as readonly string[]).includes(origin),
      `${url} is not in ALLOWED_ENGRAM_ORIGINS`
    );
  }
});

test('buildEngramClientOptions wires the native fetch adapter only inside Tauri with a fetch implementation', () => {
  const stubFetch: EngramFetch = async () => new Response(null);

  assert.deepEqual(buildEngramClientOptions({ baseURL: DEFAULT_URL, nativeFetch: true }, stubFetch), {
    baseURL: DEFAULT_URL,
    adapter: 'fetch',
    env: { fetch: stubFetch }
  });
  assert.deepEqual(buildEngramClientOptions({ baseURL: DEFAULT_URL, nativeFetch: false }, stubFetch), {
    baseURL: DEFAULT_URL
  });
  assert.deepEqual(buildEngramClientOptions({ baseURL: DEFAULT_URL, nativeFetch: true }), {
    baseURL: DEFAULT_URL
  });
});
