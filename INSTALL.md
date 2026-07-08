# Build & Install Feynman from Source

How to build this repo and install the `feynman` CLI on another machine.

## Prerequisites

- **Node.js** `>=22.19.0 <26` (24.x recommended). Check: `node -v`.
  - With nvm: `nvm install 24 && nvm use 24`
- **git**
- Native tooling the runtime shells out to is optional (pandoc, mermaid, Chrome) — the CLI runs without them.

## 1. Clone

```sh
git clone git@github.com:colindomoney/feynman.git
cd feynman
git checkout fix/alpha-login-endpoints   # or main
```

## 2. Install dependencies

```sh
npm install
```

(`preinstall` verifies your Node version and will stop you if it is out of range.)

## 3. Build

```sh
npm run build
```

This bundles the workbench web assets (`vite`) and compiles TypeScript to `dist/`.

## 4. Prepare the runtime workspace

```sh
node ./scripts/prepare-runtime-workspace.mjs
```

This sets up the vendored Pi runtime under `.feynman/npm` and applies the bundled source patches (alphaXiv login, pi-otel, etc). **Required** — the CLI loads its runtime from here.

## 5. Put `feynman` on your PATH

Pick one.

**Option A — wrapper script (simplest, no npm global mess):**

```sh
mkdir -p ~/.local/bin
printf '%s\n' '#!/bin/sh' > ~/.local/bin/feynman
printf '%s\n' "exec node \"$(pwd)/bin/feynman.js\" \"\$@\"" >> ~/.local/bin/feynman
chmod +x ~/.local/bin/feynman
```

Ensure `~/.local/bin` is on your `PATH`.

**Option B — npm link:**

```sh
npm link
```

Symlinks the global `feynman` to this checkout. Note: `npm link` follows two chained symlinks, so `which feynman` can look indirect — that is expected.

## 6. Verify

```sh
which feynman
readlink -f "$(which feynman)"   # should resolve into this repo's bin/feynman.js
feynman --version
```

Launch it — startup should be clean (no SQLite warning, no OTel debug spam).

## Updating later

```sh
cd feynman
git pull
npm install          # only if dependencies changed
npm run build
node ./scripts/prepare-runtime-workspace.mjs
```

The wrapper / link keeps pointing at the checkout, so no re-link needed.

## Notes

- The CLI runs the **built** `dist/`, not `src/`. After changing source, always `npm run build` (or `npm run build:workbench-web` + `tsc -p tsconfig.build.json`) before it takes effect.
- To move a fully built copy without cloning, `npm pack` runs the full `prepack` (build + workspace prep) and emits a `.tgz` you can `npm install -g` on the target machine.
