# Tauri desktop review follow-ups

Resolve the non-blocking findings of the approved native review of the Tauri desktop packaging.
The frontend transport and the Tauri HTTP capability now share one Engram origin allowlist, and the
native-fetch adapter wiring is covered by unit tests that run without a webview.

## Specs

- **S1** Frontend transport policy and the Tauri HTTP capability must come from one allowlist of Engram origins.
- **S2** The desktop app targets the local Engram server; a remote Engram URL must not appear supported while the capability forbids it.
- **S3** An empty VITE_ENGRAM_URL is treated as unset, explicitly and with a test.
- **S4** The axios native-fetch wiring is covered by a unit test that runs without a webview.

## Tasks

- T1 (S1-S4) Write odd/tasks/review-followups.md · route: writer · commit: -
- T2 (S1, S2) Single Engram origin allowlist shared by the frontend transport and the Tauri HTTP capability · route: writer · commit: -
- T3 (S3) Treat an empty VITE_ENGRAM_URL as unset · route: writer · commit: -
- T4 (S4) Extract and unit-test the axios native-fetch adapter wiring · route: writer · commit: -
- T5 (S1-S4) Pin the Tauri npm packages and document the lockfile-less CI install · route: writer · commit: -
- T6 (S1-S4) Verify the follow-ups and hand the reviewed change to the parent · route: writer · commit: -

## Log

- **L1 (original request, verbatim):** "resuelve todos los hallazgos que saco el reviewer"
