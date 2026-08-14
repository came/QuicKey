# AGENT.md — QuicKey (Chrome extension)

This file orients automation and contributors to **QuicKey**: a Manifest V3 Chrome extension that provides Quicksilver-style tab search, MRU switching, bookmarks/history prefixes, and a rich options UI.

---

## Phase 1 — Product and platform

- **What it does**: Fast tab switching via keyboard; search ranks open tabs (and optionally closed tabs, bookmarks, history); background logic tracks tab order and shortcut commands.
- **Platform**: **Chrome Manifest V3** (`manifest_version`: 3). Minimum Chrome **115** (see `src/manifest.json`).
- **Store vs local**: Published builds use branded names injected at build time; `src/manifest.json` ships **“QuicKey DEV”** for unpacked development identification.

---

## Phase 2 — Tech stack

| Area | Choice |
|------|--------|
| UI | React 18, react-dom |
| Styling | Goober (CSS-in-js) + `babel-plugin-transform-goober`; static CSS under `src/css/` |
| Lists | react-virtualized |
| Routing (options) | react-router-dom (options app) |
| Build | Webpack 5 + Babel (`@babel/preset-react`, `@babel/preset-env`, Chrome 115 target) |
| Other deps | fast-memoize, pinyin (copied/`js/lib` for runtime loading where needed) |

---

## Phase 3 — Repository layout (high signal)

```
src/manifest.json          # Dev-oriented manifest copied to dev output; version source of truth for zips
src/js/
  background/              # Service worker orchestration (see sw.js → background.js)
  popup/                   # Toolbar popup UI and search logic
  options/                 # Full-page options UI (React)
  common/                  # Shared bits (icons, amd/react shims referenced in prod HTML)
  lib/                     # Shared utilities (ipc, scoring helpers, error handling, …)
src/css/, src/img/         # Assets copied into build output
src/*.html                  # HtmlWebpackPlugin templates
build/
  prod/                     # Reference HTML/asset patterns for production packaging
  mock/                     # Test/build helpers (e.g. `cp.js`, globals)
  scripts/                  # Ancillary webpack entries (popup SSG experiments)
webpack.config.js          # Single config; switches on `--env production` / `--env buildPopup`
```

- **Webpack alias `@` → `src/js`** (`webpack.config.js`). Use `@/popup/…` imports in JS.
- **Aliases `lodash` → `src/js/lib/lodont`** and **`cp` → build mock** (`build/mock/cp.js`) — do not assume real lodash or chrome-remote-style `cp` in the repo.

---

## Phase 4 — Build outputs and npm scripts

| Command | Behavior |
|---------|----------|
| `npm install` | Install dependencies (Node/npm as on your machine). |
| **`npm run dev`** | **`webpack --watch`** — **development** mode, **`dist/`**, source maps, **no minification**; copies **`src/manifest.json`** as-is (**QuicKey DEV**). Prefer this while iterating locally. |
| **`npm run build`** / **`npm run build:prod`** | **`webpack --env production`** — output **`build/out/`**, rewritten **`manifest.json`** (full product name strings), **minified**, **zip** written to **`release/<version>/QuicKey.zip`**. Use for release-like loads or verifying prod bundles. |
| `npm run build:popup` | Secondary config path for popup static-generation tooling (`buildPopup` env); rarely needed for day-to-day extension work. |
| `npm run build:pinyin` | Runs default webpack (`webpack` without `production` env); redundant with normal dev flows unless you have a standalone pinyin pipeline reason. |

**Important**: `.gitignore` excludes `dist*`, `/build/out`, `/release`; generated folders appear only after builds.

---

## Phase 5 — Extension architecture

1. **Service worker**: `manifest.json` points `background.service_worker` at **`js/sw.js`**. `sw.js` defers listeners until **`importScripts("./background.js")`** loads **`background.js`** (built from `@/background/background.js`).
2. **Popup / options**: Standard extension pages loading webpack chunks (`popup.html`, `options.html`). Popup bootstrapping includes **`src/js/popup/init.js`** (copied to output) alongside bundled entries.
3. **IPC**: `src/js/lib/ipc.js` and message handlers in the background glue popup/options to tabs, storage, and window behavior (see `popup-window.js`, `quickey-storage.js`, `settings.js`).
4. **Debugging flag**: **`DEBUG`** guards verbose logging. Production HTML injects **`js/defines.js`** (`DEBUG = false`); dev bundles rely on `error-handler`/global initialization behavior. Prefer the **extension service worker DevTools** and **popup Inspect** while developing.

---

## Phase 6 — Conventions when changing code

- **Version**: Bump the patch version in **`src/manifest.json`** whenever extension source changes (e.g. `2.0.3` → `2.0.4`) so unpacked reloads are easy to identify.
- Match existing style: imports from `@/…`, minimal comments unless clarifying platform quirks.
- **Do not widen permissions** or change `manifest.json` fields without intentional review — store policy and user trust implications.
- **Chrome-only APIs**: `chrome.*` throughout; MV3 lifecycle (lazy service worker suspension) affects long-lived assumptions — prefer event-driven persistence via `chrome.storage`.
- Editing **`webpack.config.js`** affects both dev and prod; `GenerateJsonPlugin` mutates **`manifest`** in memory for prod — keep `src/manifest.json` the editable baseline for versioning and suggested keys.

---

## Phase 7 — Local verification checklist

1. **`npm run dev`**, load **unpacked** from **`dist`** (see `docs/local-build-and-load.md`).
2. Exercise: open popup, search, MRU shortcuts, options page reload.
3. For prod parity: **`npm run build`** and load **`build/out`** once before shipping assumptions about minified behavior.

---

## Phase 8 — Docs and marketing site note

The **`docs/`** directory includes **Jekyll/GitHub Pages** content (`_config.yml`, `_layouts`). New contributor-facing markdown (e.g. local build docs) lives alongside that; avoid breaking site frontmatter unless you intend to publish through Jekyll.

---

## Upstream reference

Upstream repository field in **`package.json`**: `fwextensions/QuicKey` — bugs and release history historically tracked there unless this fork redirects them.
