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
```bash
npm install
npm run dev      # start the app at http://localhost:5173
npm test         # unit tests
npm run build    # production build in dist/
```

## Project structure
```
src/
  lessons/     lesson content, Lessons screen, progress hook
  studio/      canvas, body outline (croquis), drawing tools, flood fill
  gallery/     saved designs and collections
  storage/     IndexedDB helpers (designs, collections, progress)
  Home.tsx     current lesson, progress and recent designs
  router.ts    hash-based routing
```

## Status
v1 of the spec is complete: studio, saving and gallery, lessons with progress, collections and PNG export.

## Roadmap
Later: fabric swatches, photo upload of paper sketches, 3D preview
