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
