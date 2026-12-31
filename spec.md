# SketchCloset: Specification (v1)

## Goal
Help a complete beginner learn fashion design and finish a first mini collection of 5 outfits in 4 weeks.

## User
Someone who loves clothes, has no formal design training and has 20–30 minutes a few days a week.

## Screens
1. **Home:** current lesson, progress and recent designs.
2. **Lessons:** a list of lessons, each with a short explanation, visual examples and one exercise.
3. **Studio:** canvas with a croquis underneath and drawing tools.
4. **Gallery:** saved designs grouped into collections.

## Features

### Lessons
| Week | Topic | Exercise |
|---|---|---|
| 1 | Silhouettes | Draw A-line, straight and flared dresses |
| 2 | Necklines, sleeves, length | Make 3 versions of one outfit |
| 3 | Colour | Recolour one design with 3 palettes |
| 4 | Fabric and collections | Build 5 outfits around one theme |

### Studio
- Front-view croquis, which can be shown or hidden
- Pencil, eraser, fill, colour picker, undo and redo
- Separate layers for croquis and clothing
- Save with a name, fabric and notes
- Export as PNG

### Gallery
- View, rename, duplicate and delete designs
- Add designs to a collection

## Data model
```ts
type Design = {
  id: string;
  name: string;
  image: Blob;
  fabric?: "cotton" | "linen" | "silk" | "georgette" | "denim";
  notes?: string;
  lessonId?: string;
  createdAt: number;
};

type Collection = { id: string; name: string; designIds: string[] };
type Progress = { completedLessonIds: string[] };
```

## Requirements
- Works on phone, tablet and laptop, with touch and stylus input
- Designs persist after closing the browser
- No account needed
- Plain, beginner-friendly language

## Out of scope for v1
AI generation, 3D garments, social sharing, pattern making.

## Build order
1. Canvas with croquis, pencil, eraser and undo
2. Saving and gallery
3. Lessons and progress
4. Collections and PNG export

## Done when
A new user can complete lesson 1, save the design, reload the page and still see it.
