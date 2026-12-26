# Soft tubes for this deck

The deck comes with twenty-two pictures: nineteen tubes, three small busts. An image model adds what they cannot be: a shape that says
something about the subject, or the whole set in the person's own colours. When neither is needed, keep the starter's; they are one family.

## Who makes them

The type's instructions (Making a picture) say which tool comes first and how a file is stored. In short: an image tool built into your app,
uploaded with `provenance: {kind: "image", app: true, request: {prompt}}`; else the `media` call; else the starter's pictures.

**Give the tool a tube of the deck as its reference** where it takes one: the picture of `idea` for a full shape, the one of `contents` for a
run of tube. Their addresses are the `src` of those slides. Say "the same material, light and softness as in the reference picture" in
front of the opening words. Make one picture first, put it on its slide, and go on only when it could be the starter's sister.

## The opening words

Begin every prompt with this block, word for word.

> Abstract 3D render of one thick, perfectly smooth tube with rounded ends, the same thickness along its whole length. Satin, slightly milky
> material, like soft silicone; no gloss, no glass, no metal, no texture, no grain. The colour changes slowly along the tube, from soft pink
> #f9cdd8 through lilac #c9a9f0 and periwinkle #9a8cf5 to sky blue #93b4fb and pale ice #cfe6ff; edges that turn away are a little paler.
> One very large soft lamp from the upper left, open shade with a touch of violet, no hard shadow. Long lens, no blur.

Put the person's own colours in place of the five, in the same lightness, and keep them the same in every prompt. Then the shape and the crop (The slots),
and then the background, in this order of preference.

1. **The source makes transparent backgrounds** (the `media` status says "transparent background"; pass `background: "transparent"`):
   > Transparent background, no ground, no cast shadow, no frame.
2. **Everything else, including most tools built into an app.** Ask for the field's colour:
   > On a completely flat, plain background of exactly `<#ffffff / #f3effc / #1d1038>`. No gradient, no ground, no cast shadow, no vignette.

   Tools miss the colour by a little, and the picture's box then shows. Pastel tubes are too close to a pale field to be cut out by colour: don't
   try a colour key. Read the colour of the picture's corners instead and paint the section exactly that colour. With `ffmpeg`, for `in.png`:
   ```
   ffmpeg -v error -i in.png -vf "crop=24:24:0:0,scale=1:1:flags=area" -f rawvideo -pix_fmt rgb24 - | xxd -p
   ```
   Do the same at the other corners; when they differ by more than two or three steps, make the picture again. This works on slides of one plain colour
   (`contents`, `idea`, `steps`, `chart`, `table`, `team`, `quote`), not on a gradient.
3. **On a gradient slide** (`cover`, `question`, `study`, `number`, `plan`, `close`) without a transparent source: make the whole background, tube and
   gradient in one, 16:9, and set it from edge to edge like `section`'s:
   > The background is a smooth, even gradient from pale pink #f9dbe5 at the left to periwinkle #aea8fb at the right. The `<left half / upper half>` stays completely empty.

## The slots

Boxes are in px on the slide; make the picture about 1.3 times as large, in the nearest aspect the tool offers. Then set the box to the picture's own proportions and
put the side where the tube is cut back on the slide's edge.

| Slide | Box | Cut at | The shape's sentence |
| --- | --- | --- | --- |
| `cover` | 1080 × 1080 | nowhere | "The tube is tied into one simple closed knot, seen whole, with air on every side." |
| `contents`, `table` | about 650 × 1080 | top, bottom | "The tube is an open spring that runs from the top edge to the bottom edge." |
| `idea` | 1000 × 1080 | left | "The tube winds into a snail, very large, its heart to the right of the middle; the left third is cut by the edge." |
| `question` | 1920 × 620 | left, right, bottom | "The tube rises and falls in two wide, uneven waves from the left edge to the right edge." |
| `study` | 920 × 1080 | left, top, bottom | "Three very wide turns of the tube come in from the left; the right edge stays free." |
| `number` | 760 × 660, two | a corner | "The tube curls out of the lower left corner and ends in the middle of the picture." For the other, turn the same picture by 180°. |
| `chart`, `figures` | about 600 × 500 | a corner | "A slim tube makes one small loop out of the upper right corner; the lower left half is empty." |
| `quote` | 920 × 1080 | bottom, right | "The tube makes one large loop in the dark, lit from the left." Use deeper colours: #c58ad8, #8a6cf0, #6a5cf0, #7ea2fa. |
| `team` | 900 × 1080 | left, top, bottom | "The tube zigzags down the picture in fat, close folds." |
| `close` | 920 × 1080 | nowhere | "The tube is closed into a tilted figure of eight, seen whole." |
| `section` | 1920 × 1080 | everywhere | "Extreme close-up: two or three huge tubes cross and fill the picture from edge to edge; the lower left is calm and pale." |

`steps` and `plan` carry words at fixed places on their chain and wave: keep the starter's pictures there, in other colours if need be.

**A shape for the subject** is worth making when one line can say it: a tube that ties two loose ends for a merger, a heartbeat for a clinic, one letter of the
name in a single stroke, a mountain line for a trek, a cup's outline, two tubes that lean on each other. One tube, or two, never a scene. Take the shape
out of the material, and don't explain it on the slide.

## Other colours

The starter's own tubes can be turned to the two other palettes without an image model. With `ffmpeg`, for each picture of the slides you keep:

```
ffmpeg -v error -y -i in.webp -vf "format=yuva444p,hue=h=-55,format=rgba" -frames:v 1 out.png     # Sea: green, teal, pale blue
ffmpeg -v error -y -i in.webp -vf "format=yuva444p,hue=h=60,format=rgba" -frames:v 1 out.png      # Orchid: peach, pink, magenta
```

Upload the results, put their addresses in the slides, and change the variables in `deck.css` to the same column of SKILL.md's table. Turn all of them or none.
Any other hue gives muddy or loud tubes: for a brand's colour, make the set with the image model.

## Look before you place it

Open each picture at full size. Make it again, changing one thing in the prompt, when:

- the tube changes its thickness, melts into itself, or has a seam, a ring or a dent;
- it shines like glass, balloon foil or plastic, or shows sharp white reflections;
- the colours come in bands or stripes instead of slow changes, or a new one has crept in;
- it ends at the box's side in the middle of the slide;
- there are letters, bubbles, sparkles or a floor.

Three tries at most for a slot; then use a simpler shape, or the starter's picture.

## Never

A picture of the person's product, place or people: those come from them, as a photo or a screenshot, with no tube over it. Somebody's logo as a tube,
unless it is the person's own and they asked. "In the style of" a named artist. Words in the picture: they are text on the slide.
