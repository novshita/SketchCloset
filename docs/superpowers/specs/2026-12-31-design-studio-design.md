# SketchCloset v2: a design studio, not only a sketchbook

Date: 2026-12-31. Status: approved by the owner in conversation.

## Intent

v1 (spec.md) is a learning sketchbook: one body outline, pencil, eraser, flat fill, save, gallery, four lessons. The owner wants SketchCloset to be a tool a fashion designer would actually design in, so that someone can go from an idea to a presentable collection. The lessons stay as a side door for beginners; the Studio becomes the centre of the app.

## Goals

- Studio is the home screen and the main place a user spends time.
- Sketch over several croquis poses, with garment templates and a symmetry toggle to make drawing clothes easy for non-artists.
- Real layers that can be hidden, reordered, renamed and have their opacity changed.
- Stylus pressure changes stroke width.
- Fill with a fabric texture, not only a flat colour.
- Colourways: the same sketch in two or three palettes, shown side by side.
- Collections open as a board: designs, mood images, fabric swatches, a shared palette, a theme and season. The board can be exported as a line sheet PDF.
- Everything still runs in the browser with no account, no server. v1 designs still open after upgrade.

## Non-goals

AI generation, 3D garments, pattern making, measurements or spec sheets, cloud sync, social sharing, vector editing of shapes after they are placed.

## Anti-goals

- A tool that needs a tutorial to start. First screen must still be "pick a pose, draw".
- A performance cliff on a phone: layers are a handful of canvases, not dozens.
- Losing a user's v1 designs on upgrade.

## Constraints

- Existing stack: React, TypeScript, Vite, HTML Canvas, IndexedDB via idb. No new runtime dependencies unless unavoidable.
- Canvas logical size stays 600 x 900.
- Works with mouse, touch and stylus (Pointer Events).
- The owner commits and pushes themselves; the builder never runs git commit or push.
- The filesystem is case-insensitive: never create two files whose names differ only in case.

## Approaches considered

1. **Extend the raster Studio** (chosen). Each layer is its own canvas stacked in the stage. Templates are SVG outlines stamped onto the active layer as pixels. Textures are procedural canvas patterns painted through a flood-fill mask. Builds directly on the v1 code and keeps the freehand feel. Trade-off: once stamped, a template is pixels and cannot be moved or resized, only erased and re-stamped.
2. **Rewrite as a vector editor** (SVG objects, movable and resizable templates). Closer to a professional CAD-style flats tool, but a much bigger build, and freehand sketching on vectors feels worse for beginners.
3. **Adopt a canvas library** (Fabric.js or Konva) for objects plus freehand. Gets move and resize cheaply but adds a large dependency, a second rendering model, and a migration of the v1 drawing code.

Approach 1 was picked because it reaches every goal with the smallest change to working code, and the only thing it gives up (moving a placed template) is explicitly out of scope.

## The design

### Navigation

Three entries: Studio (home, path "/"), Collections ("/collections", replaces Gallery), Lessons ("/lessons"). The old Home screen goes away; its "current lesson and progress" box moves to the top of the Lessons page. The old "/gallery" and "/studio" hashes keep working by redirecting.

### Studio

Left to right on a wide screen, stacked on a phone: a tool rail, the stage, and a side panel.

Stage: the croquis (SVG, bottom), then one canvas per layer in order, each 600 x 900, scaled to fit. The active layer receives input.

Poses: front, three-quarter and back. Each pose is an SVG outline drawn around the same centre line and the same shoulder, waist and hip heights, so templates land in roughly the right place on every pose. The pose can be hidden. Changing pose does not touch the layers.

Tools: pencil, eraser, fill, colour picker, size, undo, redo, symmetry toggle, export PNG, save.
- Pencil width = size x pressure x 2, where pressure comes from the pointer event; mouse and touch report 0.5, which gives the plain size. Eraser is 4 x size, no pressure.
- Symmetry: when on, every pencil or eraser stroke is also drawn mirrored around x = 300. Fill and templates are not mirrored (templates are already symmetric).
- Fill: tap a region. With "flat" selected, fills the colour. With a fabric selected, paints that fabric's texture tinted with the current colour through the region. Implementation: flood fill on a copy of the layer to get the region mask, then draw the pattern clipped by the mask.
- Fabrics: cotton (plain weave), linen (slubbed weave), silk (soft diagonal sheen), georgette (fine dotted sheer), denim (twill). Each is a procedurally drawn 32 x 32 pattern tile, tinted with the chosen colour. No image assets.
- Templates: a palette of garment outlines grouped as bodices, skirts, trousers, sleeves, necklines and collars. Tapping one stamps its outline (stroke only, no fill) onto the active layer at its native position as one undo step. Templates are SVG path strings in body coordinates. Minimum set: 3 bodices (fitted, loose, wrap), 4 skirts (A-line, straight, flared, pleated), 2 trousers (straight, wide), 3 sleeves (cap, short, long), 3 necklines (round, V, square), 2 collars (shirt, mandarin).
- Undo and redo: one global stack of (layerId, ImageData) snapshots, cap 30, taken before any stroke, fill, stamp or layer clear.

Layers panel: list, top of list is drawn on top. Each row: visibility toggle, name (tap to rename), opacity slider, active marker. Buttons: add layer, delete layer (confirm), move up, move down. A new design starts with "Lines" (active) and "Colour". Max 8 layers.

Design panel: name, fabric (main fabric, as in v1), notes, palette. The palette is the list of colours used in fills on this design, collected automatically, plus any the user adds with the colour picker and a "+" button. Swatches can be removed. Tapping a swatch makes it the current colour.

Colourways: a button "New colourway" duplicates the design (all layers) as a sibling linked to the original. The design panel shows the colourway strip: the original and its siblings as thumbnails with names; tapping one opens it. Renaming a colourway is renaming that design. Deleting the original keeps the siblings and promotes the oldest to be the parent.

Save: writes every layer as a PNG blob, a composited thumbnail (visible layers over a white background, no croquis), and the metadata. Autosave is not required; the Save button and a "unsaved changes" dot are enough.

Export PNG: white background, the pose if visible, then visible layers with their opacity, as one PNG download named after the design.

### Collections

Collections page: cards for each collection (cover is the first design thumbnail, name, season, count) and a "New collection" button, plus a "Not in a collection" grid of loose designs with the v1 card actions (open, rename, duplicate, delete, add to collection).

Collection board ("/collections?id=..."): 
- Header: name, theme, season (free text, for example "Spring/Summer 2027"), all editable in place.
- Palette: swatches shared by the collection; add with a colour picker, remove, reorder not needed. Opening a design from the board offers its collection palette in the Studio palette strip.
- Mood board: a grid of reference images the user uploads from their device (file input, image types only, each resized to a max of 1200 px on the long edge before storing as a Blob), with remove. Max 20.
- Fabric swatches: a list of (fabric, colour) chips rendered with the same procedural textures as the Studio fill, with add and remove.
- Designs: the collection's designs, colourways grouped under their parent, with open and remove-from-collection.
- Line sheet: a "Print line sheet" button opens the browser print dialog on a print stylesheet that shows name, season, palette, fabric chips, then every design thumbnail with its name and fabric, four per row, in the order they sit in the collection. Saving as PDF is done by the browser's print dialog. No PDF library.

### Lessons

Unchanged content. The page gains the progress box from the old Home at the top. "Start exercise" still opens the Studio with the lesson id, and saving still completes the lesson. Lesson 4's exercise text should say "collection board" instead of "collection in the Gallery".

### Data model (IndexedDB, database version 2)

```ts
type Layer = { id: string; name: string; visible: boolean; opacity: number; image: Blob }
type Design = {
  id: string; name: string; poseId: 'front' | 'threeQuarter' | 'back'
  layers: Layer[]                 // bottom to top
  thumbnail: Blob
  palette: string[]
  fabric?: Fabric; notes?: string
  colourwayOf?: string            // id of the parent design
  lessonId?: string
  createdAt: number; updatedAt: number
}
type Collection = {
  id: string; name: string; theme?: string; season?: string
  palette: string[]
  moodImages: { id: string; image: Blob }[]
  fabrics: { fabric: Fabric; colour: string }[]
  designIds: string[]
}
type Progress = { completedLessonIds: string[] }
```

Migration from version 1: each old design becomes a design with poseId "front", one layer "Lines" holding the old image, thumbnail = the old image, palette [], updatedAt = createdAt. Old collections gain empty palette, moodImages and fabrics.

### Out of scope for this build, noted for later

Moving or resizing a placed template, custom poses, importing a photo of a paper sketch as a layer, per-layer blend modes, autosave.

## Left to the builder

Exact SVG paths for the poses and templates (they must be clean single-stroke outlines, not artwork). The procedural texture drawings. Panel layout details and responsive breakpoints. Whether layer canvases use willReadFrequently. Test choices, with at least: a unit test for the texture fill mask, a migration test for a version 1 design, and a browser flow that draws on two layers, saves, reloads and reopens with both layers intact.

## Done when

A new user can open the app, pick the three-quarter pose, stamp a bodice and a skirt, draw over them with symmetry on, fill the skirt with tinted denim, add a colourway with a different fill, put both in a collection with a mood image and a season, print a line sheet, reload the browser and find all of it still there. A v1 design saved before the upgrade still opens with its drawing on the Lines layer.
