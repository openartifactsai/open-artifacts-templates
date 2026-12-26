# Pictures for the scrapbook

Three kinds of picture are stuck into this book: **photographs** in an instant-photo frame, **cut-outs** (pressed plants and small keepsakes with a white
paper edge), and now and then a **paper object** (a stamp, a ticket, a label). The grounds, torn papers, tapes and clips are drawn already and fit any subject: leave them.

## Whose picture it is

1. **The person's own photograph, always, when there is one.** It goes into the frame as it is. Crop it with the frame (`object-fit: cover`), don't repaint it, don't
   "improve" it. If they ask for one look across mixed photos, `filter: saturate(0.85) sepia(0.12) contrast(0.95)` on all of them is enough.
2. **An image tool built into your app,** uploaded with `provenance: {kind: "image", app: true, request: {prompt}}`; else the `media` call.
3. **The drawing the starter has.** When nothing better exists it stays, if it fits the page; if it does not, take the page out.

Their family, their friends, their house, their shop and their product are never made up. A page about those without a photo gets a plant, a ticket or words.

Make **one** photograph first, the cover's, and place it. Go on when the person has seen it: every later prompt begins with the same words, and where the tool takes
reference pictures you pass this one each time.

## The opening words

**A photograph.** Begin with this, word for word:

> A quiet amateur photograph on faded instant film. Soft daylight from the left, low contrast, lifted greenish-brown shadows, creamy highlights, slightly
> desaturated colours: kraft brown #c2a588, cream #efe6d6, faded blue #8fa9b8, dried rose #b98078, moss green. Gentle grain, a slight darkening at the corners, a normal
> lens at eye level, calm water-clear composition with one subject. No people, no text, no frame, no border, no light leaks.

**A cut-out.** Begin with this, word for word:

> A scrapbook sticker, photographed straight from above in flat even light: the object printed on matte white paper and cut out by hand with a smooth, even white
> margin of about 3% of the picture's height all the way round. Muted, slightly faded colours, fine natural detail, no gloss.

**A paper object** (a stamp, a ticket, a label). Begin with this, word for word:

> A single old paper object, photographed straight from above in flat even light. One-colour fine-line engraving on aged cream paper, ink slightly uneven,
> edges worn. No letters, no numbers, no coat of arms, no portrait, no emblem.

## The background of a cut-out

End the prompt of a cut-out or a paper object with one of these.

1. **The source makes transparent backgrounds** (the `media` status says "transparent background"; pass `background: "transparent"`):
   > The object alone, whole, centred, with an even margin. Transparent background, no ground, no cast shadow.
2. **Everything else, including most tools built into an app.** Ask for a colour that is nowhere in this book:
   > The object alone, whole, centred, with an even margin, on a completely flat, plain background of exactly #ff00ff magenta. No ground, no cast shadow, no
   > vignette, no reflection of the background on the object.

   Don't ask for cream, kraft or blue here: petals and papers have these colours too, and would be cut away with the background. Then, in a shell with `ffmpeg`, read
   the colour of a corner and make it transparent:
   ```
   ffmpeg -v error -i in.png -vf "crop=24:24:0:0,scale=1:1:flags=area" -f rawvideo -pix_fmt rgb24 - | xxd -p
   ffmpeg -v error -y -i in.png -vf "colorkey=0x<that colour>:0.3:0.15,format=rgba" -frames:v 1 out.png
   ```
   A pink hair-line left at the edge: raise 0.3 to 0.35. Holes in the object: lower it to 0.2.
3. **You cannot run commands:** make no cut-outs. Keep the plants that are there, and make photographs, which need no cutting.

**Its shadow.** The drawn plants carry their own soft shadow, to the right and down. Give a new cut-out the same one, or it floats:

```
ffmpeg -v error -y -i out.png -filter_complex "[0]pad=iw+60:ih+60:30:30:black@0,split[a][b];[b]colorchannelmixer=rr=0:gg=0:bb=0:aa=0.4,gblur=sigma=8[s];[s][a]overlay=-5:-8" -frames:v 1 sticker.png
```

These numbers are for a picture about 1500 px high. Upload `sticker.png` and set the box to its own proportions.

## The places

`<subject>` is one concrete thing from the material. Sizes are the picture's box on the slide in px: make it about 1.5 times as large, in the nearest aspect the tool offers.

| Slide | Box | The subject's sentence |
| --- | --- | --- |
| `cover`, left | 400 × 500 | "`<the thing the story is about>`, seen from above at an angle, whole, on one plain dark surface." |
| `cover`, right | 350 × 350 | "`<a second thing, small and homely>`, on a wooden table, plain wall behind, space above it." |
| `cover`, `close` and others: a plant | 460 × 760, 400 × 700 | Cut-out: "one pressed and dried `<plant that grows there>`, whole, with stem and leaves, flattened, upright." |
| `morning` | 1150 × 730 | "`<the place>` at `<time of day>`, wide, with a path, a jetty or a road leading in from the lower right. The lower right corner is plain." A note lies on that corner. |
| `pair` | 590 × 600, two | "`<the thing>` from the outside" and "the same `<thing>` from the inside": the second made with the first as its reference. |
| `herbarium` | up to 390 × 570, five | Cut-outs: "one pressed and dried `<plant>`" or "one `<shell, key, feather>`", all upright, the stem's end at the bottom centre, where the tape goes. |
| `strip` | 328 × 222, five | "`<the same view>` at moment `<n>` of five: `<what is different>`. Same camera, same frame, nothing else changes." Each made with the first as its reference. |
| `recipe` | 520 × 570 | "`<the finished thing>` on a plate or a cloth, from above at an angle, one piece taken, whole in the frame." |
| `before-after` | 790 × 560, two | "`<a table, a garden, a room>` from above at an angle, ready" and "the same, afterwards: `<what is gone, moved, spilled>`. Same camera." |
| `six` | 340 × 340 (top), 460 × 370 (bottom) | "`<one small object>`, close, one plain surface, blurred behind." Six different things, no two of one colour. |
| `close` | 520 × 520 | "`<the cover's place>`, empty, in evening light, with a calm sky." |
| `stamps` | 430 × 532, four | Paper object: "a postage stamp with perforated edges, printed in `<blue, rose, olive or brown>` ink only: `<subject>` in the lower half. The upper 45% inside the frame is empty paper." The figure is text on the slide. |

Say the light once for a whole set (`six`: "late afternoon, from the left") and keep it. In a set, change the subject only, never the opening words.

## Look before you place it

Open each picture at full size. Make it again, changing one thing in the prompt, when:

- there are letters, numbers, a signature, a date in the corner, or a frame inside the frame;
- it is sharper, more colourful or more contrasted than its neighbours, or lit from the other side;
- something is wrong with a handle, a wheel, a stem that ends nowhere, or a thing is cut off at the edge;
- in a series, something moved that should have stayed;
- a cut-out has a coloured hair-line, a hole, or a white margin that is thick on one side and thin on the other: lay it on `#5d7689` to see;
- it could be from anybody's holiday. Name something only this story has.

Three tries at most for one place; then a simpler subject, or the drawing from the starter.

## Never

People, faces or hands, real or invented, as if they were the person's own. Real places, events, maps or documents that did not look like that. Handwriting, dates, postmarks
or signatures inside a picture: all words are text on the slide. Real stamps, banknotes, tickets, brands or characters. "In the style of" a named artist or photographer. Coffee stains,
burnt edges and glitter on everything: one tea ring in the book is enough.
