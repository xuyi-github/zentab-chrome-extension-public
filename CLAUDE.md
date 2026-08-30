# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

ZenTab is a Chrome browser extension that replaces the new tab page with a minimalist, feature-rich start page. It is built with **vanilla JavaScript** (no frameworks, no bundler, no dependencies) using **Chrome Extension Manifest V3**.

## Development Workflow

There is no build step, test runner, or package manager. Development is done by:

1. Loading the unpacked extension in Chrome at `chrome://extensions/` with Developer Mode enabled
2. Editing source files directly
3. Clicking the refresh button on the extension card in `chrome://extensions/`
4. Opening a new tab to see changes
5. Using F12 DevTools in the new tab page for debugging

## Architecture

### File Layout

- `manifest.json` — Manifest V3 config. Overrides `newtab` with `index.html`. Permissions: `storage`, `history`, `tabs`, `sessions`, `alarms`, plus broad `host_permissions` for WebDAV/GitHub API access.
- `index.html` — Single page with 5-column layout (left sidebar, todo panel, main content, notes panel, right sidebar) plus several modal dialogs. The right sidebar has a tab switcher between "最近打开" (recent tabs + recently closed tabs) and "历史记录" (history). Loads `crypto.js` before `script.js`.
- `crypto.js` — Shared encryption utilities (used by both `script.js` and `background.js`). Contains: `base64ToUint8Array`, `deriveKey`, `encryptConfig`, `decryptConfig`, `prepareCloudBackupData`.
- `script.js` — All application logic (single file). No modules/imports. Relies on `crypto.js` being loaded first via `<script>` tag.
- `background.js` — Service worker for auto-backup scheduling. Imports `crypto.js` via `importScripts()`.
- `style.css` — All styles. Glassmorphism design with CSS Grid layout and CSS custom property `--primary-color` for theming.
- `config.json` — Sample/default user data (not loaded by the extension; the extension uses `chrome.storage.local`).
- `icons/` — Extension icons and default background image (`beijingye.png`).

### State Management

All state lives in a single global object `currentConfig`, shaped by `DEFAULT_CONFIG` at the top of `script.js`. Key fields:

- `themeColor`, `bgImage` — appearance
- `searchEngine`, `customEngines[]` — search engine selection (built-in engines defined in `BUILTIN_ENGINES` constant)
- `tabs[]` — up to 6 tabs, each containing up to 12 `shortcuts[]`
- `todos[]`, `notes[]`, `customPoems[]` — user content
- `webdavConfig`, `githubToken` — backup credentials

**Persistence**: `saveConfig()` is a **debounced wrapper** (300ms) around `saveConfigImmediate()`, which writes the entire `currentConfig` to `chrome.storage.local` under key `userConfig`. Critical paths that need synchronous persistence (config import, WebDAV/GitHub config save, auto-backup settings) use `saveConfigImmediate()` directly. A `beforeunload` handler calls `saveConfigImmediate()` as a safety net.

**Rendering**: `renderAll()` calls individual render functions (`renderTheme`, `renderBackground`, `renderSearchEngines`, `renderPoetry`, `renderTabs`, `renderShortcuts`, `renderTodos`, `renderNotes`). Most mutation call sites use **targeted rendering** instead of `renderAll()` — e.g., toggling a todo only calls `renderTodos()`, switching tabs only calls `renderTabs()` + `renderShortcuts()`. Full `renderAll()` is reserved for initial load and config import.

### Key Subsystems

**Utility functions**: `escapeHtml(str)` for XSS prevention, `base64ToUint8Array(base64)` for efficient binary conversion, `debounce(fn, delay)` and `throttle(fn, limit)` for rate limiting.

**Event delegation**: The 4 list renderers (`renderTodos`, `renderNotes`, `renderTabs`, `renderShortcuts`) use `data-*` attributes instead of inline event handlers. A single delegated listener on each parent container (`#todo-list`, `#note-list`, `#tabs-nav`, `#shortcuts-grid`) handles click/dblclick/contextmenu events, avoiding per-item closure creation on each re-render.

**Modal system**: A generic `openInputModal(action, payload)` drives a single reusable modal for different CRUD operations (add/edit todo, tab, shortcut, poem, search engine). The `action` string determines the form fields shown. All modal close buttons use the unified `.modal-close` class. A separate modal exists for notes editing and for encryption password entry.

**Encryption** (`crypto.js`): Uses Web Crypto API — PBKDF2 key derivation (100k iterations, SHA-256) into AES-GCM 256-bit. All backup exports (local file, WebDAV, GitHub Gist) go through this pipeline. Functions are shared between `script.js` (via `<script>` tag) and `background.js` (via `importScripts()`).

**Cloud backup**: WebDAV backup uses `fetch()` with Basic Auth, creates a `ZenTab/` folder via `MKCOL`, and stores `zentab-config-encrypted.json`. GitHub backup uses the Gist API (private gists), finding existing gists by filename match. Both exclude `bgImage` from the upload to reduce size.

**Right sidebar (Recent Tabs / History)**: The right sidebar has a tab switcher with two panels. "最近打开" (default) uses `chrome.tabs.query({})` to list currently open browser tabs, then uses `chrome.sessions.getRecentlyClosed()` to append recently closed tabs (deduplicated, separated by a divider). "历史记录" uses `chrome.history.search()` API with cursor-based pagination (`historyEndTime`), throttled infinite scroll, and a cap of `MAX_HISTORY_ITEMS` (500) DOM nodes.

## Conventions

- UI language is Chinese (zh-CN). All user-facing strings, alerts, and comments are in Chinese.
- ES6+ syntax throughout (arrow functions, `async/await`, template literals, `const`/`let`).
- camelCase for function and variable names.
- IDs use `Date.now()` for todos, notes, and custom engines.
- Favicons fetched via `https://www.google.com/s2/favicons?sz=64&domain_url=`.
- Background image uploads are limited to 2MB and stored as base64 data URLs in config.
- All user-provided content inserted into `innerHTML` must go through `escapeHtml()` to prevent XSS.
- Modal close buttons all use the `.modal-close` CSS class (not per-modal class names).

## Constraints

- Max 6 tabs, 12 shortcuts per tab, 500 history items (`MAX_TABS`, `MAX_SHORTCUTS_PER_TAB`, `MAX_HISTORY_ITEMS` constants).
- `chrome.storage.local` has a ~10MB limit; large `bgImage` values can approach this.
- `crypto.js` must remain framework-free and DOM-free (used in both page context and service worker).
