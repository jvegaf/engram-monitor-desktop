# List available recipes
default:
    just --list

# Install dependencies
install:
    pnpm install

# Start the Vite web app and a local Engram server
dev:
    pnpm dev

# Start only the Vite dev server
dev-web:
    pnpm dev:vite

# Type-check and build the web app (tsc + vite build)
build:
    pnpm build

# Run the test suite
test:
    pnpm test

# Type-check without emitting output
typecheck:
    pnpm exec tsc --noEmit

# Lint and format-check with Biome
check:
    pnpm exec biome check .

# Lint and auto-fix with Biome
fix:
    pnpm exec biome check --write .

# Check the Tauri Rust crate
rust-check:
    cargo check --manifest-path src-tauri/Cargo.toml

# Start the Tauri desktop app in dev mode
desktop-dev:
    pnpm desktop:dev

# Build the Tauri desktop app
desktop-build:
    pnpm desktop:build

# Build Linux desktop bundles (AppImage + Pacman)
desktop-build-linux:
    pnpm exec tauri build --bundles appimage,pacman

# Preview the production web build
preview:
    pnpm preview
