# Pictures for this deck

The deck is charts and flat colour; pictures come once or twice, as a rest for the eyes. They are photographs in one colour family,
orange to deep red, so that they sit next to the vermilion and brick as if they had been printed in the same ink. They fill
their boxes to the edge, square cornered. No cut-outs, no transparent backgrounds.

## Who makes them

1. **The person's own photos, always first:** the team, the shop, the field, the product. Crop to the box. A photo with a lot of blue or
   green fights the page: choose another, or crop to its warm part; don't tint a photo of people. Their people, product or place is
   never generated: when the photo is missing, ask for it.
2. **An image tool built into your app,** uploaded with `provenance: {kind: "image", app: true, request: {prompt}}`; else the `media`
   call. The type's instructions (Making a picture) say which comes first and how a file is stored.
3. **The pictures the deck comes with,** when neither exists: sunflowers, apples in rows, a doorway in an orange wall. They fit most
   warm subjects. Where they would mislead (a hospital, a software team), drop `gallery` and keep `questions`.

Make **one** first, the full page of `questions`, and place it. Go on only when it looks right: every later prompt repeats the
opening words exactly, and where the tool takes reference pictures you pass this one each time.

## The opening words

Begin every prompt with this block, word for word.

> Photograph in one warm colour family: vermilion #e25520, amber #e5822d, brick #98220f, and near-black maroon #1d0a05 in the shadows.
> Low late-afternoon sun from the upper left, crisp shadows, matt surfaces with a fine texture. One subject or one repeated shape, very
> few elements, a simple bold composition with large plain areas. No blue, no green, no grey, no white background, no people.

## The slots

`<subject>` is one concrete thing from the material, best something people there hold in their hands. Boxes are in px on the slide;
make the picture about 1.5 times as large, in the nearest aspect the tool offers.

| Slide | Box | Ask for | The subject's sentence |
| --- | --- | --- | --- |
| `questions` | 1920 × 1080 | 16:9 | "One dark open doorway in a very large plain orange plaster wall, seen from across an empty yard. The doorway stands right of the middle. A straight diagonal shadow covers the left half of the wall in deep red; that half is completely empty." |
| `gallery` top | 486 × 516 | 1:1 | "`<subject>` very close, larger than the frame, its centre cut by the left edge, its lines running out to the right and the top." |
| `gallery` left | 490 × 374 | 4:3 | "`<subject>` whole or cut in half by the lower edge, straight from the front, against a plain amber wall that fills the upper half." |
| `gallery` tall | 300 × 564 | 9:16 | "Many of `<the same small thing>` laid out in even diagonal rows on an orange floor, seen from above at an angle, long shadows, the rows running out of the frame on all sides." |

**White words stand on the left half of `questions`,** so that half must be dark and plain: brick or deeper, no texture that
competes. If it is lighter than `#c8421a`, take another picture; don't lay a dark veil over it. When you change this picture, set the
background of `section.wall` in `project/deck.css` to its darkest large colour.

**One more picture, if a slide needs it:** put it in the place of the orange disc of `idea` with `border-radius:50%`, or in the brick
card of `next`. Never behind a chart, a table or a card of figures.

## Keeping a set together

- The three pictures of `gallery` touch the brick title tile. Check that none of them is as dark as the tile all over, and that two that
  touch are not of the same brightness.
- One very close, one whole, one of many: keep that order of distances, whatever the subject is.
- A picture that comes out too yellow or pink: repeat "vermilion #e25520 and brick #98220f, not yellow, not pink" at the end of the prompt.

## Look before you place it

Open each picture at full size. Make it again, changing one thing in the prompt, when:

- there are letters, numbers, labels or a signature in it;
- a green stem, a blue sky or a grey floor crept in;
- the repeated things melt into each other, or the rows bend;
- the plain half is not plain.

Three tries at most for a slot; then use a simpler subject or the picture the deck comes with.

## Never

Real people, or anyone's likeness. Logos, brand packaging, "in the style of" a named photographer. A chart, a number or a screen with
figures: an image model makes them up. A picture of the person's own product, team or site as you imagine it.
