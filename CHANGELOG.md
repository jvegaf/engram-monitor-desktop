# Changelog

Todos los cambios importantes de este proyecto se documentan aquí.

## [Unreleased]

## [1.2.0] - 2026-12-26
### Added
- Auto-updater de escritorio (Tauri updater) con comprobación al inicio, banner de actualización e instalación con reinicio, y artefactos firmados (`latest.json`) en las releases.

## [1.1.1] - 2026-12-23
### Changed
- El lockfile de pnpm (`pnpm-lock.yaml`) ahora se versiona y CI instala con `--frozen-lockfile`, logrando una resolución de dependencias reproducible.

### Fixed
- Problemas de fin de línea (CRLF) y de formato del código fuente que hacían fallar las comprobaciones de CI.

## [1.1.0] - 2026-12-23
### Added
- Aplicación de escritorio Tauri v2 para Windows y Linux.
- Licencia MIT (`LICENSE`) y campo `license` en `package.json`.

### Changed
- Política de transporte alineada con la capacidad HTTP.
- Workflows de CI para el build de escritorio, la publicación de releases y los pull requests.

### Fixed
- Los enlaces a Engram apuntan ahora al repositorio upstream (`Gentleman-Programming/engram`) en vez del fork personal, incluida la ruta de instalación (`.../engram/v2/cmd/engram@latest`).

## [1.0.0] - 2026-05-13
### Added
- Flujo de release manual con scripts para preparar versión y generar release notes desde el changelog.
- Workflow de GitHub Actions que publica GitHub Releases automáticamente cuando se pushea un tag `v*`.
- Skill de proyecto para resumir cambios acumulados y guiar el corte de versiones de forma human-friendly.

## [0.0.1] - 2026-05-13
### Added
- Versión inicial del monitor web para Engram.
