# SketchCloset: a fashion design studio in the browser

Design clothes the way fashion designers do: sketch over a body outline, build the look with garment templates and layers, try fabrics and colourways, then pull designs together into a collection board with a palette, mood images and a printable line sheet. Short lessons help absolute beginners get started. No drawing skill needed.

## What you can do
- Sketch over a front, three-quarter or back body outline (croquis) with pencil, eraser and fill, with stylus pressure and a symmetry toggle
- Stamp garment templates (bodices, skirts, trousers, sleeves, necklines, collars) and draw over them
- Work in layers you can hide, reorder, rename and fade
- Fill areas with a flat colour or a cotton, linen, silk, georgette or denim texture
- Make colourways: the same sketch in different palettes, side by side
- Build collection boards with a season, theme, palette, fabric swatches and a mood board, and print a line sheet
- Follow short lessons on silhouettes, necklines, sleeves, colour and fabric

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
  studio/        Studio screen, poses, garment templates, fabric textures, region fill, layers panel
  collections/   Collections page and the collection board (line sheet via the print dialog)
  lessons/       lesson content, Lessons screen, progress hook
  storage/       IndexedDB helpers (designs with layers, collections, progress) and v1 migration
  router.ts      hash-based routing
docs/superpowers/specs/   design documents
```

## Status
v1 (spec.md) is complete. v2, the design studio described in docs/superpowers/specs/2026-12-31-design-studio-design.md, is built: poses, templates, layers, pressure, symmetry, texture fills, colourways, collection boards and line sheets. Designs saved in v1 are migrated automatically.

## Roadmap
Later: fabric swatches, photo upload of paper sketches, 3D preview
