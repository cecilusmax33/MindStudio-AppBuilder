<p align="center"><img src="https://raw.githubusercontent.com/cecilusmax33/cecilusmax33/main/assets/logos/mindstudio-appbuilder-logo.png" alt="MindStudio-AppBuilder logo" width="220"></p>

# MindStudio · AI App Builder

Build AI apps by prompt. A short-form, client-side app-builder experience from Pixelumit: describe an app in plain words and watch a spec, sections, and a phone-style preview come together — no backend required.

## Features

- **Prompt-to-app builder** — local generation logic (`src/lib/generate.ts`) turns a prompt into an app spec: category detection (portfolio, blog, dashboard, store, and more), sections, accents, and chat-style build messages
- **Workspace UI** — Build, Preview, Templates, and Projects tabs (`src/App.tsx`), with panels for building, templates, and saved projects
- **Live phone preview** — renders the generated app in a device frame (`src/components/Preview.tsx`)
- **Local persistence** — projects are kept in browser storage (`src/lib/storage.ts`); state lives in `src/store.tsx`
- **Single-file build** — `vite-plugin-singlefile` bundles the app into one HTML file for easy sharing

## Tech stack

- [Vite 7](https://vite.dev) + React 19 + TypeScript
- Tailwind CSS 4 (via `@tailwindcss/vite`)

## Getting started

```bash
npm install
npm run dev
```

Open the local URL Vite prints (usually http://localhost:5173).

No environment variables are needed — the app runs entirely in the browser.

## Scripts

```bash
npm run dev      # start the dev server
npm run build    # production build (single-file output in dist/)
npm run preview  # preview the production build
```

## Project structure

```
index.html          # entry page (MindStudio · AI App Builder)
public/images/      # poster.jpg — background texture used by the workspace shell
src/
  App.tsx           # workspace shell and tabs
  components/       # BuildPanel, Preview, ProjectsPanel, TemplatesPanel, sections, icons
  lib/              # content, generate (prompt → app spec), storage
  store.tsx         # app state
  types.ts          # shared types and accents
```

## Visual overview

### Project layout

```mermaid
flowchart TD
    U["User - browser"] --> UI["Vite and React UI"]
    UI --> PROMPT["Prompt input - describe an app"]
    PROMPT --> GEN["Client-side generation engine"]
    GEN --> PREVIEW["Generated app preview"]
    GEN --> STATE["Browser-local state - no backend"]
    POSTER["public/images/poster.jpg - background texture"] -.-> UI
```

### Mindmap

```mermaid
mindmap
  root((MindStudio App Builder))
    Core idea
      Prompt to app
      Fully client-side
      No backend, no env vars
    Experience
      Prompt input
      Generated preview
      Poster background texture
    Stack
      Vite and React
      TypeScript
      Tailwind
```

### Screenshots and artwork

The app's background texture, `public/images/poster.jpg` (1152x2048 JPEG), exists in the local project copy but is not in this repository - binary files are added by direct upload. Capture list for a future gallery: the prompt screen and a generated app preview, added by direct upload to `docs/screenshots/`.


## Notes

- `package-lock.json` is included — keep it committed so installs stay reproducible.
- The background texture `public/images/poster.jpg` is referenced from `src/index.css`. If it is missing, the workspace simply falls back to its dark background.

## Recent changes

### January 1, 2027 — Vite 7.3.8 and esbuild 0.28.2 (Dependabot PR #1)

- **What changed:** Vite `7.3.2` → `7.3.8` (devDependency) and esbuild `0.27.7` → `0.28.2`. This applies the equivalent of Dependabot PR #1 ("Bump the npm_and_yarn group across 1 directory with 2 updates") directly to `main` instead of merging the PR.
- **How esbuild was handled:** esbuild is not a direct dependency — it comes in transitively through Vite. The lockfile now resolves esbuild `0.28.2` via a new `overrides` entry in `package.json` (`"esbuild": "0.28.2"`), the same approach used for the transitive sharp pin in ReelMind. Vite 7.3.6+ allows esbuild 0.28, so the override is compatible.
- **Why:** Security/bugfix update. Vite 7.3.8 fixes virtual-module ID escaping and server path handling (7.3.5–7.3.7); esbuild 0.28.2 fixes tree-shaking of TypeScript import aliases, a CSS minification bug with nested `&`, input-file overwrite protection, top-level-await codegen, and a minification bug with lowered logical assignment operators.
- **Current status:** `package.json` and `package-lock.json` updated and verified with a clean `npm ci`. Dependabot PR #1 was left open and should auto-close once Dependabot sees the new lockfile.
- **What's next:** Nothing pending from this patch. The background texture `public/images/poster.jpg` is still local-only (see "Screenshots and artwork" above) and remains a direct-upload item.
