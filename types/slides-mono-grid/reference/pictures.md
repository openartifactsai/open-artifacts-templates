# Pictures for this deck

Every picture is a black-and-white photograph of built things in hard light: plaster, concrete, steel, stone, and the shadows they
throw. It fills whole modules of the grid, square cornered, with nothing written on it. No cut-outs, no transparent backgrounds.

## Who makes them

1. **The person's own photos, always first.** Crop to the slot, then `filter:grayscale(1) contrast(1.1)` on the `<img>` when they are
   in colour. Their building, product, place or people is never generated: when the photo is missing, ask for it.
2. **An image tool built into your app,** uploaded with `provenance: {kind: "image", app: true, request: {prompt}}`; else the `media`
   call. The type's instructions (Making a picture) say which comes first and how a file is stored.
3. **The pictures the deck comes with,** when neither exists. The starter's are pale on purpose, so that they read as places to
   fill; they still make a finished deck when all of them stay.

Make **one** first, for `pair` or `tall`, and place it. Go on only when it looks right: every later prompt repeats the
opening words exactly, and where the tool takes reference pictures you pass this one each time.

## The opening words

Begin every prompt with this block, word for word.

> Black-and-white architectural photograph on fine-grained film. Hard low sun from one side; long, crisp shadows; deep blacks #0a0a0a,
> clean near-white plaster #e8e8e8, few middle greys. Plain matt surfaces with a faint texture. One strong geometric idea, very few
> elements, exact verticals, a lot of empty surface. No people, no cars, no plants in front, no colour at all.

For another subject than architecture (a product, a laboratory, a kitchen) change only "architectural photograph" to
"still-life photograph" or "documentary photograph of a place" and keep the rest: the light and the emptiness make the set.

## The slots

`<subject>` is one concrete thing from the material. Boxes are in px on the slide; make the picture about 1.5 times as large, in the
nearest aspect the tool offers. It is cropped to its box, so keep what matters away from the edges.

| Slide | Box | Ask for | The subject's sentence |
| --- | --- | --- | --- |
| `pair` left | 896 × 513 | 16:9 | "`<subject>` in steep perspective, running from the left foreground to a far point on the right, against a black sky." |
| `pair` right | 896 × 513 | 16:9 | "A close, flat view of `<a surface or detail of the subject>` cut by one diagonal shadow. More than half of the picture is dark." |
| `tall` | 896 × 840 | 1:1 | "`<subject>` seen straight along its axis from low down, everything meeting at a point a little under the middle, fading into white mist. The upper half is empty and almost white." |
| `wide` | 1824 × 513 | 21:9 or the widest | "The front of `<subject>` seen exactly from the front, from far away, as a long even row. Shadows fall to the right. Nothing in the picture is cut off at top or bottom." |
| `figures` | 1360 × 840 | 3:2 | "Inside `<subject>`, looking towards a small bright opening. Dark near the camera, light far away, repeated ribs or frames between." |
| `specs` | 664 × 840 | 3:4 | "Inside or under `<the structure of the subject>`, light sky, many thin members, their shadows laid across the floor." |
| `gallery` small, two | 432 × 404 | 1:1 | "`<a detail>` seen from straight above" and "`<a round thing>` seen from straight below, its rings around a black opening." |
| `gallery` tall | 432 × 840 | 9:16 | "Looking down `<a stair, a shaft, a street>`, a dark centre a little below the middle, light on one side." |
| `gallery` wide | 896 × 404 | 21:9 or 16:9 | "`<subject>` from high up at an angle, one large curved or stepped form, half in light, half in shadow." |
| `team` | 316 × 290, up to eight | 1:1 | "A small still life of two or three plain white plaster solids, stacked like a head on a plinth, in front of a plain grey wall. Seen straight from the front, whole, centred." A different pair of solids for each. |

**The cover's wall** (`cover`, 1020 × 1080) is a tilted board of the deck's own pictures on black. Keep it as it comes, or replace it with one upright
picture, 1:1 or 4:5: "`<subject>`, tall and close to the camera at the right, against a pure black background that fills the left third." Put it at
`left:900px;top:0`, and check that the title does not touch the light part.

**The strip of `columns`** (1360 × 295) is a plan, a map or a timeline: draw it as inline `<svg>` in `#141414`, `#949494` and white from the
real thing. Don't ask an image model for a map: it makes one up.

## Keeping a set together

- The sun comes from the left in all of them, or from the right in all of them. Say which in the opening words once you know.
- Neighbouring pictures differ in distance: one far, one near.
- A tool that leaves a tint: `filter:grayscale(1)`. A picture that is greyer than the others: add `contrast(1.15)`, or make it again with "deep blacks" repeated at the end.

## Look before you place it

Open each picture at full size. Make it again, changing one thing in the prompt, when:

- there are letters, numbers, signs or a signature in it;
- lines that should be straight or parallel are not, stairs lead nowhere, arches differ in width;
- it is evenly grey, softly lit, or busy at the edges;
- it could belong to any deck. Name something only this subject has.

Three tries at most for a slot; then use a simpler subject or a picture from the starter.

## Never

Real people, or anyone's likeness. A famous building by name, logos, or "in the style of" a named photographer or architect. A
picture of the person's own building, product or site as you imagine it, or one that passes a proposal off as something already built: write "impression" in the caption when a
picture shows what does not exist yet.
