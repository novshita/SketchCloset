# SketchCloset: a fashion design studio in the browser

Design clothes the way fashion designers do: sketch over a body outline, build the look with garment templates and layers, try fabrics and colourways, then pull designs together into a collection board with a palette, mood images and a printable line sheet. Short lessons help absolute beginners get started. No drawing skill needed.

## What you can do
- Sketch over nine-head fashion croquis (front, hip-shot pose, walking, three-quarter, back) with construction guides, or on a flats sheet with no body, using pencil, pen, marker, charcoal, eraser, line, rectangle and ellipse tools, with stylus pressure and a symmetry toggle
- Stamp garments and details from a picture library: flats, bodices, skirts, trousers, sleeves, necklines, collars, pockets, buttons, bows, straps, belts, hems and seams
- Work in layers you can hide, reorder, rename and fade, and import a photo of a paper sketch as a reference layer
- Fill areas with a flat colour, a cotton, linen, silk, georgette or denim texture, or a print uploaded to the collection
- Build palettes with the colour wheel: monochromatic, analogous, complementary, split and triadic harmonies, seasonal presets, and dominant, secondary and accent roles (60/30/10)
- Make colourways: the same sketch in different palettes, side by side
- Build collection boards with a season, theme, palette, fabric swatches, prints and a mood board; print a line sheet or a lineup
- Follow short lessons on silhouettes, necklines, sleeves, colour theory and fabric, with activities, quizzes and checklists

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
  studio/        Studio screen, fashion-figure poses, landmark remap, templates library, brushes, fabric textures, region fill, layers panel
  colour/        colour harmonies, colour wheel popover, palette editor with roles
  collections/   Collections page, the collection board and the lineup sheet (printed via the print dialog)
  lessons/       lesson content, Lessons screen, progress hook
  storage/       IndexedDB helpers (designs with layers, collections, progress) and v1 migration
  router.ts      hash-based routing
docs/superpowers/specs/   design documents
```

## Status
v1 (spec.md) is complete. v2 (docs/superpowers/specs/2026-12-31-design-studio-design.md) added poses, templates, layers, pressure, symmetry, texture fills, colourways, collection boards and line sheets. v3 (docs/superpowers/specs/2026-12-31-v3-colour-and-pro-tools-design.md) added colour theory tools and the rebuilt colour lesson, the details library and brushes, print swatches, flats and lineups, shape tools and reference layers. Designs saved in v1 are migrated automatically.

## Roadmap
Later: fabric swatches, photo upload of paper sketches, 3D preview
