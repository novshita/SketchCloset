# SketchCloset: a fashion design learning sketchbook

A web app for absolute beginners to learn fashion design by doing one small exercise at a time. No drawing skill needed.

## What you can do
- Follow short lessons on silhouettes, necklines, sleeves, colour and fabric
- Sketch clothes over a ready-made body outline (croquis)
- Try colour palettes on your sketches
- Save designs into collections

## Tech stack
- React, TypeScript and Vite
- HTML Canvas for drawing
- IndexedDB for saving designs in the browser (no login, no server)

## Getting started
These commands work once the project has been built from `spec.md`.

```bash
npm install
npm run dev
```

## Project structure (planned)
```
src/
  lessons/     lesson content
  studio/      canvas and drawing tools
  gallery/     saved designs and collections
  storage/     IndexedDB helpers
```

## Roadmap
1. Sketch studio
2. Lessons and exercises
3. Gallery and collections
4. Later: fabric swatches, photo upload of paper sketches, 3D preview
