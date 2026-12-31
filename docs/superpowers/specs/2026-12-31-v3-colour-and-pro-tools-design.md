# SketchCloset v3: colour theory and professional tools

Date: 2026-12-31. Status: approved by the owner in conversation ("yes go ahead colour first").

## Intent

Five reference images from the owner: a lineup sketch app (figures side by side, layer thumbnails, shape tools, image import), Illustrator technical flats with print swatches, a tablet sketch app with a categorised details library and several pens, and two colour-theory posters (wheel, harmonies, 60/30/10, warm and cool, seasonal palettes, lesson with objectives, activity, quiz, checklist). The Studio should feel like a professional tool and the lessons should teach real design thinking, applied with the same tools in the same place.

## Order (owner's choice: colour first)

1. Colour tools in the Studio and on the collection board: a colour wheel popover with harmonies (monochromatic, analogous, complementary, split complementary, triadic), warm or cool reading of the current colour, seasonal preset palettes, and palette roles (dominant, secondary, accent) with the 60/30/10 guidance.
2. Lesson 3 (Colour) rebuilt in the poster format: objectives, sections with live swatches, colour meanings, a practical activity that opens the Studio with a harmony preloaded, a short quiz with instant feedback, and a checklist that is remembered.
3. Details library and brushes: templates become a categorised library with picture buttons; new groups for pockets, buttons, bows, straps, belts, hems and seams. Brushes: pencil, pen, marker, charcoal.
4. Print swatches: upload an image to a collection and use it as a repeating fill in the Studio.
5. Flats and lineup: a "flats" pose with no body and flat garment templates; a collection lineup sheet with every design side by side, printable.
6. Shape tools (line, rectangle, ellipse), importing a photo as a reference layer, and hair and shoes on the figures.

## Approaches considered

- Extend the existing raster Studio and data model with optional fields (chosen): no migration, smallest change, consistent with v2.
- Introduce a vector object layer for details and shapes so they can be moved later: bigger build, rejected again for the same reasons as v2.

## Decisions

- Palette roles are stored as an optional map from hex colour to role on Design and Collection. Prints are an optional list on Collection. Checklist ticks are an optional map on Progress. Database version stays 2.
- Harmony maths lives in one pure module with a unit test. Hue is in degrees; swatches are hex.
- The wheel is an SVG of twelve hue wedges plus lightness and saturation sliders. It is a popover used by both the Studio palette and the board palette.
- Brushes differ by width multiplier, opacity, cap and grain; charcoal draws a few jittered thin lines per segment.
- Print fills ignore the current colour and repeat the uploaded image at a fixed tile width.
- The flats pose is an empty figure; flat templates are drawn in the same coordinate space so they also sit on a body.
- Shape tools preview on a transparent overlay canvas and commit on pointer up.
- The owner commits and pushes; the builder never runs git commit or push.

## Done when

A user can open Lesson 3, read it, take the quiz, press the activity button and land in the Studio with a complementary palette whose swatches carry roles; pick a brush and a pocket from the details library; upload a print to a collection and fill a skirt with it; switch to the flats pose and stamp a shirt flat; draw a rectangle; import a photo as a reference layer; and print the collection lineup. Everything survives a reload.
