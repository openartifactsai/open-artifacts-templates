# Pictures for this deck

Six layouts hold pictures, seen through quarter circles and in one tone: `.photo` turns any picture grey and multiplies it into the slide's field, so
that white becomes the field's colour and black stays dark. What counts is therefore light and shape, not colour.

## Which picture

1. **The person's own photos** always come first, and any colour photo will do. Choose bright ones with one clear shape: a tower, a bridge, a row of
   windows, people against a light wall. A dark photo makes a dark hole; lift it with `filter:grayscale(1) contrast(0.95) brightness(1.25)` on that `<img>`.
2. **A generated one,** when your app has an image tool or the deck's `media` status lists `image`. The type's instructions (Making a
   picture) say which tool comes first and how the file is stored with its `provenance`. Their town, building, people or product is
   never generated: a deck about a real place needs photos of that place, so ask for them.
3. **The starter's pictures** (a cable bridge, a tram in a street, a town from the air, people crossing a hall, an arcade, a paved square) show no real
   place. They may stay in a deck about towns in general, never in one that names a real town.

## The opening words

Begin every prompt with this block, word for word. It is what makes six pictures one set.

> Black-and-white documentary photograph of a town, 35 mm lens, soft daylight with light haze, fine film grain. High key: large areas are nearly white, the
> darkest parts are small. Clear geometric shapes, calm composition, verticals upright. Nothing in the picture tells which town it is. No text, no signs,
> no logos, no borders.

## The slots

| Slide | Box | Ask for | Prompt after the opening words |
| --- | --- | --- | --- |
| `cover` | 720 × 960 at the right edge | `3:4` | "`<One tall structure of the subject, a bridge, a mast, a tower>` seen from below. It stands a little right of the middle; its top is one sixth below the upper edge. Empty bright sky round it, water or open ground below." |
| `contents` | 720 × 960 at the left edge | `3:4` | "A street in perspective with `<a tram, a bus, a bicycle>` coming towards us, in the lower half and a little right of the middle; trees on the left, house fronts on the right, bright sky between them." |
| `chapter`, `close` | 1920 × 720, 1920 × 480 | `21:9` | "`<The whole place>` from the air, at a slant, roofs and trees as far as the haze. One landmark near the middle." |
| `crowd` | 1920 × 640 | `3:1`, or `21:9` | "People crossing a bright hall from the side, blurred by a slow shutter, dark coats against a white wall, no face to be made out. They are spread over the whole width." |
| `pair`, left | 576 × 624 | `1:1`, or `9:10` | "`<A passage, a stairway or a hall>` in deep perspective, light falling in from the right, one small figure far off." |
| `pair`, right | 576 × 624 | `1:1`, or `9:10` | "`<A public place>` from straight above, a paving pattern, round tree crowns, a few people with long shadows." |

Render at 1.5 times the box.

## Fitting picture and arches

- Place the picture first and look where its subject falls. Then change single cells of the mask: a full square over the subject, a quarter over sky.
- Two pictures side by side differ in distance or in height: one along the ground, one from above.
- An arch over a picture is `M0 <h>V<r>A<r> <r> 0 0 1 <w> <r>V<h>z`, with `r` half of the width.

## A set that belongs together

Make the cover first and place it. Where the tool takes reference pictures, pass that one with every later prompt and add: "Same
light, same haze, same grain as the reference." Where it takes none, repeat the opening words unchanged.

## Never ask for

Words, numbers or signs in the picture. Real people or anyone's likeness; people are blurred, far off or seen from behind. A named town, building or
architect, a living artist's name. A picture that shows as a fact something that did not happen: a drawing of a plan is called a drawing in its caption.

## Before you place one

Open it at full size. Make it again, changing one thing, when a window grid, a railing or a leg is wrong; when there are letters in it; when more than a
third of it is dark; or when its subject falls into a cut-away corner. Three tries at most, then use another layout. Keep the `<img>` box
and the drawing after it, change only `src`, and write a new `alt`.
