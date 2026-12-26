# Pictures for this deck

Every picture is blue air, blue water or white things in clear light: calm, clean, a little empty. They fill their box, square
cornered, or a full circle on `close`. No cut-outs, no transparent backgrounds. The people are drawn, flat and friendly, not photographed.

## Who makes them

1. **The person's own photos, always first:** the site, the building, the product. Prefer those with sky, water, glass or white walls.
   A brown or green photo can be calmed with `filter:saturate(.7) brightness(1.05)`; don't tint it blue. Their place, product and
   people are never generated: when the photo is missing, ask for it.
2. **An image tool built into your app,** uploaded with `provenance: {kind: "image", app: true, request: {prompt}}`; else the `media`
   call. The type's instructions (Making a picture) say which comes first and how a file is stored.
3. **The pictures the deck comes with,** when neither exists: a swimming pool, a diving tower, a canopy by the water, a round pool. They
   are fit for buildings, water, sport, summer and health. For another subject use `statement` in the place of `panorama`, `section`
   in the place of `idea`, and a plain white disc in the place of the round picture.

Make **one** first, for `idea` or `today`, and place it. Go on only when it looks right: every later prompt repeats the opening
words exactly, and where the tool takes reference pictures you pass this one each time.

## The opening words

Begin every prompt with this block, word for word.

> Clean architectural photograph in high midday light. Palette of bright azure #3592f8, pale blue #c3e1fe and pure white, with a little deep
> navy #0b1a30 in the shadows. Smooth white surfaces, soft blue shadows, clear sky without clouds. One simple rounded shape, very few
> elements, a lot of plain blue. No people, no text, no green, no brown, no warm tint.

For another subject than a building (a device, a bottle, a laboratory) change only "architectural photograph" to "product photograph
on white" or "photograph of a bright room" and keep the rest: the light and the palette make the set.

## The slots

`<subject>` is one concrete thing from the material. Boxes are in px on the slide; make the picture about 1.5 times as large, in the
nearest aspect the tool offers. It is cropped to its box, so keep what matters away from the edges.

| Slide | Box | Ask for | The subject's sentence |
| --- | --- | --- | --- |
| `today` | 680 × 1080 | 9:16 or 2:3 | "`<the place or material of the subject>` from above at a steep angle, long lines running from the bottom right to the top left, a white rounded edge at the bottom." The glass card covers the lower right corner. |
| `idea` | 520 × 690 | 3:4 | "`<subject>` from low down, tall and white, standing at the left and reaching to the right, against a plain sky that turns from bright azure to pale blue." |
| `panorama` | 1920 × 1080 | 16:9 | "`<subject>` as one long low white shape across the middle, right of centre, with calm water or a pale floor in front of it. The upper third is plain azure sky; the lower left is empty." The glass card stands in the lower left. |
| `close` | 720 × 720, a circle | 1:1 | "`<a round thing of the subject>` from straight above, exactly in the centre, with a pale plain rim around it." Nothing important in the corners, nor at the upper left and lower right, where small discs cover it. |

The head of `today`, `idea` and `panorama` is dark and 26 px: the top 130 px of `panorama` must be plain and no darker than `#3592f8`.

## Portraits

Use the person's own photos in `team` when they have one of everybody: the same crop, the same distance, on a plain background. When one
is missing, use drawings for all. The seven in the deck are stand-ins: choose the ones that don't claim anything wrong about a real person,
or write initials (Inter 600, 72 px) on discs of blue, pale and ink. To have new ones drawn, one prompt each:

> Flat vector portrait of a friendly invented character, head and shoulders, seen from the front, centred, simple geometric shapes without
> outlines, small dots for eyes, a thin smile. Clothes and hair only in white, azure #3592f8, pale blue #c3e1fe and navy #0b1a30; natural skin tone.
> Plain `<azure | pale blue | navy>` background. One thing of their work: `<goggles, glasses, a pencil behind the ear>`.

Put a drawn face beside a real name only when the person knows it and agrees. Beside a quotation, a drawing or nothing.

## Look before you place it

Open each picture at full size. Make it again, changing one thing in the prompt, when:

- there are letters, signs or a signature in it, or people in the distance;
- the blue is turquoise, violet or grey beside the slide's own blue: repeat "bright azure #3592f8, not turquoise, not navy" at the end;
- railings, columns or tiles bend, double or lead nowhere;
- it looks like an advertisement for a hotel. Take things away until one shape is left.

Three tries at most for a slot; then use a simpler subject, or a picture the deck comes with if it fits.

## Never

Real people, or anyone's likeness. Logos, brand names, a famous building, "in the style of" a named architect or photographer. A picture that
passes a proposal off as something already built: write "an impression, not a photograph" in the card, as `panorama` does.
