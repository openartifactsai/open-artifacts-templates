# Pictures for a blurred garden

Two kinds are used. A **blur** is a field of colour with nothing to recognise in it: the ground of a slide or the inside of a panel. A **bloom** is one
thing, out of focus and a little moved, for the framed layouts. The one-line flowers are drawings, not pictures: keep them or draw new ones as SVG.

## Who makes them

The person's own photograph comes first, always. A sharp one may stay sharp inside a frame of `gallery` or `picture`. To make a blur of one of theirs, for a
ground in the colours of their real place, no image model is needed:

```
ffmpeg -v error -y -i photo.jpg -vf "scale=1600:900:force_original_aspect_ratio=increase,crop=1600:900,gblur=sigma=3:sigmaV=160,eq=saturation=1.15,noise=alls=7:allf=t" -frames:v 1 blur.png
```

For new ones, the type's instructions (Making a picture) say which tool comes first and how a file is stored. In short: an image tool built into your app,
uploaded with `provenance: {kind: "image", app: true, request: {prompt}}`; else the `media` call; else the pictures the deck comes with, which are enough.

Never write a title, a label or a number into a prompt: words are text on the slide.

## The opening words

Begin every prompt with this block, word for word.

> Intentional camera movement photograph of a garden in evening light, a long exposure dragged straight down, so that everything dissolves into soft
> vertical streaks of colour. Painterly, like pastel; fine film grain; no sharp edge anywhere. Colours: deep green #1f5b52 and #3f8a49, clear blue #3f79c6,
> navy #1d3557, rust #c8472c, a little orange #e08d45. Matte, natural light, no glow, no lens flare, no text.

With the person's brand colours, put three to five of their hex values here in place of these, from dark to light, and one warm accent.

## The slots

Make a picture about as large as the box or up to 1.5 times, in the nearest aspect the tool offers, and place it with `object-fit:cover`.

| Where | Box | Continue the prompt with |
| --- | --- | --- |
| `cover`, `close`, and the panels of `hours` and `ask` | 1920 × 1080 | "Broad bands: green at the left, rust and orange coming down from the top centre, open blue at the right. The upper left third is dark and calm." |
| `agenda`, `chapter`, `chart` | 1920 × 1080 | "Almost only dark greens with one band of violet. Dark throughout, so that white text can be read on it." |
| `route`, right half of `compare` | 1920 × 1080 | "Night: navy and violet with one dark green band, a trace of orange in the lower right corner. Dark throughout." |
| `quote` | 1920 × 1080 | "Almost only rust and brick red, dark; orange and blue at the right edge." |
| `number`, left half of `compare` | 1920 × 1080 | "Dragged sideways instead of down, nearly one even blue, darker at the foot, a red smear at the upper right edge." |
| `intro`, `table` | 1400 × 1100 | "Blue above and at the left, rust rising from the lower right." |
| `points` | 1920 × 400 | "Mid greens, one violet band, rust at the right end." |
| `gallery` | 520 × 600 | A bloom: below. |
| `picture` | 1220 × 1080 | A bloom, seen large: below. |

**A bloom:** after the opening words,

> In front of it one `<subject>`, seen from the front, large and centred, filling two thirds of the picture, out of focus, its colours pale against the
> dark ground and pulled downwards a little by the same movement. Its outline can still be guessed. Nothing else in the picture.

`<subject>` is one real thing of the material, named exactly: "a white moonflower", "a glass perfume stopper", "a fig cut in half". Several frames on one slide: the same
light, the same size of the thing in the picture, a different ground colour in each.

## One set

- Make the cover's blur first. When it is right, give it as the reference for the others where the tool takes one: "the same garden, light and grain".
- The streaks run down in all of them but the one behind `number`.
- Not more than six different blurs in a deck; the same one, cut to another panel, looks like the same garden.

## Look before you place it

Open each at full size. Make it again, changing one thing in the prompt, when:

- something can be recognised in a blur: a path, a face, a bench, a flower with an edge;
- it looks like a computer's gradient: perfectly smooth, neon, or with glowing light trails;
- the part under the words is light or busy. Look at the spot itself: cream words need a ground about as dark as `#3a72be` or darker;
- a bloom has a hard outline, water drops, or a second flower;
- there are letters or a signature in it.

Three tries at most for a slot; then keep the picture the deck comes with.

## Never

Real people or their likeness; brands, bottles and packages of a named company, except from the person's own photograph; "in the style of" a named artist or
photographer. Do not show a made picture as the person's real garden, product or guests: a bloom is a mood, and its caption must not claim otherwise.
