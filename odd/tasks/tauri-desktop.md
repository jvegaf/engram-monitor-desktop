# Tauri desktop packaging

Pack the existing React + Vite Engram Monitor web app as a Tauri v2 desktop application for Windows and Linux.
The desktop shell is a pure client of an Engram server the user already runs; it never owns that process.

## Specs

- **S1** The desktop app is a Tauri v2 shell over the existing web build and a pure client: it connects to an Engram server the user already runs at http://127.0.0.1:7437 and never spawns, stops, or bundles the Engram process.
- **S2** "windows versiones instalable / portable y linux versiones Appimage pacman y puede que en un futuro flatpak" - Windows must produce an installer and a portable build, Linux an AppImage and a pacman package; Flatpak is future work and out of scope.
- **S3** In the packaged app every Engram request bypasses browser CORS through the Tauri HTTP plugin (Rust-side fetch); browser and dev behavior stay unchanged, including the Vite `/engram-api` proxy.
- **S4** The desktop shell changes no existing route, feature, or visual of the web app.
- **S5** Every targeted bundle is reproducible in CI and documented in the README.

## Tasks

- T1 (S1-S5) Write odd/tasks/tauri-desktop.md · route: writer · commit: f29c22f
- T2 (S1, S3, S4) Scaffold src-tauri/ for Tauri v2 by hand · route: writer · commit: f29c22f
- T3 (S3) Frontend transport selection with test-first development · route: writer · commit: f29c22f · S3 port-regression fix: 0010589
- T4 (S2, S3, S5) Desktop scripts and dependencies in package.json, index.html title, bundle icon declaration · route: writer · commit: f29c22f · status: done
- T5 (S5) CI workflow for reproducible bundles · route: parent · commit: f29c22f · status: done
- T6 (S5) README desktop section · route: parent · commit: f29c22f · status: done

## Log

- **L1 (original request, verbatim):** "La misión de este fork es poder empaquetar en una aplicación de escritorio el proyecto que tenemos, el cual basicamente es una aplicación web. Para ello había pensado en usar Tauri, pero estoy abierto a nuevas propuestas, por lo cual analízalo y propónme la mejor solución."
- **L2 (targets, verbatim):** "windows versiones instalable / portable y linux versiones Appimage pacman y puede que en un futuro flatpak"
- **L3 (decision):** "vamos por Tauri"
- **L4 (server relationship):** "Cliente puro: la app sólo se conecta a un Engram que el usuario ya tiene corriendo en :7437."
- **L5 (evidence):** "Engrams's Go module root exposes no importable server API (server lives under internal/), so embedding is not possible; Tauri bundler 2.11.0+ has a pacman target."
- **L6 (follow-up):** Bundle icons are declared but not generated yet. Once `@tauri-apps/cli` is installed, run `pnpm exec tauri icon <source-image>`, then `cargo check` and a per-OS `pnpm desktop:build` to produce the AppImage, pacman, NSIS installer, and portable executable.
- **L7 (icons, T4 remainder):** `pnpm exec tauri icon public/images/logo-only.svg` was rejected: "Source image must be square; pass `--fit cover` or `--fit contain`". Built a transparent-padded 1024x1024 PNG in a `/tmp` scratch dir with ImageMagick (`magick -background none public/images/logo-only.svg -resize 1024x1024 -gravity center -extent 1024x1024`) and ran `pnpm exec tauri icon <scratch>/logo-square.png`, which generated `src-tauri/icons/` (exit 0). `ls src-tauri/icons` confirms `32x32.png`, `128x128.png`, `icon.png`, and `icon.ico`, i.e. every path declared in `src-tauri/tauri.conf.json`. `cargo check --manifest-path src-tauri/Cargo.toml` finished in 1m10s with exit 0.
- **L8 (CI, T5):** Added `.github/workflows/desktop-build.yml` (the existing `publish-release.yml` is untouched): `workflow_dispatch`, `v*` tag pushes, and path-filtered `pull_request`; matrix `windows-latest` (`--bundles nsis`) and `ubuntu-22.04` (`--bundles appimage,pacman`); pnpm 10 (no pnpm version is declared in the repo), Node from `.nvmrc` with pnpm cache, `dtolnay/rust-toolchain@stable`, `Swatinem/rust-cache` on `src-tauri`, the Linux apt dependencies, `pnpm install --no-frozen-lockfile` (pnpm-lock.yaml is gitignored), `tauri-apps/tauri-action@v0`, and `actions/upload-artifact@v4` for the NSIS installer + portable exe and the AppImage + pacman package. YAML parsed successfully with the `yaml` Node package (jobs: `build`; matrix: `windows-nsis`, `linux-appimage-pacman`); no release is published.
- **L9 (README, T6):** Added a "Desktop App" section to `README.md` with the Rust/Linux-webkit requirements, the running Engram server, `pnpm desktop:dev` / `pnpm desktop:build`, the per-platform artifacts, and Flatpak as future work.
- **L10 (local bundle evidence):** `pnpm exec tauri build --bundles appimage,pacman` finished with exit 0. It produced `src-tauri/target/release/bundle/appimage/Engram Monitor_1.0.0_amd64.AppImage` (114 MiB) and, under `src-tauri/target/release/bundle/pacman/`, `Engram Monitor_1.0.0_x86_64.tar.gz` (6.68 MiB) plus `PKGBUILD` and `.SRCINFO`; the bundler does not produce a `*.pkg.tar.zst`, so the pacman artifact is a source package that must be built with `makepkg` (the PKGBUILD ships the local tar.gz). The workflow artifact globs and the README table were corrected to match these real paths. No GUI smoke test was possible on the parent host because there is no display or xvfb.
- **L11 (R2-vite-port-regression, S3):** Native review (corroborated by the refuter) found `vite.config.ts` had gained `server.port: 1420` and `strictPort: true`, which changed the documented browser dev workflow (`README.md` documents `http://localhost:5173`) and made `pnpm dev` fail when 1420 was occupied; S3 requires browser and dev behavior to stay unchanged. Proof: the removed lines in `vite.config.ts` plus the README's 5173 URL. Fix: removed both settings (kept the proxy, aliases, and `server.watch.ignored` for `**/src-tauri/**`), set `src-tauri/tauri.conf.json` `build.devUrl` to `http://localhost:5173` so `tauri dev` targets the unchanged Vite default port, and left the browser workflow docs untouched (README documented no desktop dev port). Functional check: `timeout 15 pnpm exec vite 2>&1 | grep -m1 -E "Local:.*http"` printed `Local:   http://localhost:5173/`; `node -e "JSON.parse(require('fs').readFileSync('src-tauri/tauri.conf.json'))"` exited 0.
- **L12 (review outcome and build evidence):** The native RDD review of f29c22f closed as `escalated` with the corroborated severe finding R2-vite-port-regression (Vite dev port moved to 1420 with `strictPort`, breaking the documented 5173 workflow and `pnpm dev` when the port is occupied). It was fixed in 0010589 (`vite.config.ts` reverted to the default port, `src-tauri/tauri.conf.json` `devUrl` set to `http://localhost:5173`; see L11). A fresh assess of that fix commit returned risk medium and reviewDue false. Verified build evidence: `pnpm build` exited 0 and `pnpm exec tauri build --bundles appimage,pacman` exited 0. No GUI smoke test was possible on this host (no display/xvfb).
