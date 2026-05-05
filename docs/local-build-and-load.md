# Build QuicKey locally and load it in Chrome

This guide is for developing or privately using QuicKey **from this repository** instead of only the Chrome Web Store build.

## Prerequisites

- **Node.js** and **npm** (use an LTS version compatible with webpack 5 in this repo).
- **Google Chrome** (minimum version **115** per `src/manifest.json`).

---

## 1. Install dependencies

From the repository root:

```bash
npm install
```

---

## 2. Choose a build mode

### Option A — Development (recommended while editing code)

Runs webpack in watch mode and writes an **unminified** extension with **source maps** to **`dist/`**. The bundled manifest stays aligned with **`src/manifest.json`**, labeled **QuicKey DEV** so you can tell it apart from the store installation.

```bash
npm run dev
```

Leave this process running while you work. Each save triggers a rebuild; Chrome’s **Reload** button on `chrome://extensions` picks up JS/CSS/asset changes quickly.

### Option B — Production-like build

Creates a **minified** bundle in **`build/out/`**, regenerates **`manifest.json`** with the full release-style name (**QuicKey – The quick tab switcher**), and writes a zip under **`release/<version>/`** (ignored by git).

```bash
npm run build
```

---

## 3. Load the unpacked extension

1. Open Chrome and go to **`chrome://extensions`**.
2. Turn on **Developer mode** (toggle in the top-right on current Chrome builds).
3. Click **Load unpacked**.
4. Select the output folder:

   - **Development**: choose the **`dist`** directory inside this repo (`…/QuicKey/dist`).
   - **Production**: choose **`build/out`**.

Chrome loads the extension. You should see the QuicKey toolbar icon.

---

## 4. Everyday workflow

| Step | Action |
|------|--------|
| After code edits | Ensure `npm run dev` rebuilt without errors (terminal output). |
| Refresh the extension | Go to **`chrome://extensions`** and click **Reload** on QuicKey’s card. |
| Reload only the popup | Closing and reopening the popup often suffices; Reload is still safest after structural changes. |
| Debug popup / options | Right-click inside the popup or options tab → **Inspect**. |
| Debug background | **`chrome://extensions`** → QuicKey → **service worker** (or **Inspect views**) to open DevTools for the MV3 worker. |

---

## 5. Conflict with the store version

If QuicKey from the Chrome Web Store is already installed:

- Prefer **either** the Web Store extension **or** your **unpacked DEV** copy to avoid duplicated commands and ambiguous icons.
- You can temporarily **disable** the store extension on `chrome://extensions` while testing your local folder.

Shortcut conflicts sometimes appear if other extensions capture the same chords; assign keys under **Customize shortcuts**: `chrome://extensions/shortcuts`.

---

## 6. Optional: package for backup

After `npm run build`, distribute or archive the folder **`release/<version>/QuicKey.zip`**, or zip **`build/out`** yourself — that folder is loadable unpacked or side-load policies permitting.

---

## 7. Troubleshooting

**Build failures**

- Ensure you run commands from the **repository root** (where `package.json` lives).
- If install fails or webpack errors after dependency changes, delete **`node_modules`** and run **`npm install`** again.

**Extension fails to load or icons missing**

- Confirm you selected **`dist`** or **`build/out`**, not the repo root or `src/`.
- `manifest.json` references icons under **`img/`**. If webpack reports success but icons are absent, verify **`src/img/`** contains the expected PNG/icon assets matching the manifest.

**No changes after edits**

- Confirm **`npm run dev`** is still running and rebuilt successfully.
- Use **Reload** on `chrome://extensions`; service worker code often requires full extension reload rather than popup refresh alone.
