# Pictures for this deck

The starter's pictures are toy still lifes: a few chunky things on a table, strongly lit, in the deck's own four colours. They tell a story about
bakeries. For another subject, change the things and keep the light.

## Who makes them

1. **The person's own photo wins,** always, for their product, their people, their place and their work. Crop it to the box; don't restyle it.
2. Else make one. The type's instructions (Making a picture) say which tool comes first and how a file is stored. In short: an image tool built into your app,
   uploaded with `provenance: {kind: "image", app: true, request: {prompt}}`; else the `media` call when the deck's status lists `image`.
3. Else keep the starter's picture when its things suit the subject, or leave the slide out.

Make the **cover** first. It sets the look: go on when it is right, pass it as a reference to every later picture where the tool takes one, and begin every
prompt with the same opening words either way.

## The opening words

Begin every prompt with this block, word for word.

> Playful 3D still life of a few chunky, simplified toy-like objects with soft rounded edges. Smooth matte plastic, glossy ceramic and brushed tin. Strong saturated
> colours: violet #5c33db, hot orange #eb541f, acid lime #c0e73b, a little pink #ff6fa0 and warm cream #f0e8da, no other hues except what the object must have.
> One large warm key light from the upper left, clear soft-edged shadows, gentle reflections, shallow depth of field. Photographed at eye level or a little above with a normal
> lens. Fine, barely visible grain. Clean and slightly funny, never cluttered. No words, letters, numbers or logos anywhere.

## The slots

`<subject>` is one concrete thing from the material, named exactly ("a brass doorbell", not "hospitality"). Make the picture about 1.5 times the box, in the nearest
aspect the tool offers; `object-fit:cover` crops the rest.

| Slide | Box | Ask for | Add to the opening words |
| --- | --- | --- | --- |
| `cover` | 1920 × 1080 | 16:9 | "A desk at night: on the left an orange desk lamp that is switched on, in the middle `<the subject's main thing, or an old computer showing a simple lime pixel drawing of it>`, on the right `<two or three smaller things>`. Dark walnut table, heavy violet curtain behind. The things stand in the upper two thirds; the lower left is only empty table." |
| `about` | 1720 × 874 | 2:1 or 16:9 | "Bright studio, plain warm off-white wall and table. Low on the left `<the tool of the trade>`, on the right, higher, `<the subject>` on a round violet plinth beside a lime pot. The upper left and the lower right corner are empty." |
| `why` | 1720 × 660 | 21:9 or 16:9 | "Three things in a row on a dark walnut table before a violet curtain: `<a tall one>`, `<a round orange one>`, `<a colourful one>`. Wide shot, the things small enough to be whole. The upper right and the lower left corner are empty." |
| `impact` | 390 × 420 | 1:1 | "One `<subject>` alone, close up, seen from above, on a nearly black table, lit from the left by a low warm light." |
| `proof` | 404 × 432 | 1:1 | "One surprising `<animal or thing the story is about>`, whole, before dark green leaves, lit like a stage." |
| `close` | 1200 × 1080, bleeds off the right | 1:1 | "One very large `<subject>`, floating, tilted towards the viewer." Then the cut-out ending below, on orange. |
| `team` | 530 × 596 each, three | 4:5 | see below |

Where the frame, the title or a sticker covers the picture, nothing that matters may stand: that is why each prompt names its empty corners.

## Portraits

The three toy figures are stand-ins. **A real person gets their own photo,** never a generated likeness: set it as
`<img class="photo" style="top:350px;width:530px;height:516px;…">` in place of the drawing. When a photo is missing, keep the drawn figure and say which
photos to send.

For invented people, mascots or roles, three prompts that differ only in the last sentence:

> `<the opening words>` A friendly toy figure from the chest up, facing the viewer, with a simple egg-shaped head, small glossy black eyes, a round nose and a slight smile.
> `<one clear trait: a tall hat, round glasses, a hood>`. The whole head and hat are inside the picture.

End each with the cut-out words. A transparent one stands on a card (`<div class="card pin on-violet" style="top:350px;width:530px;height:516px">`) with its head
rising over the card's top; an opaque one, made on the card's exact colour, goes in at 530 × 516 with a radius of 48 px and stays inside.

## The background of a cut-out

`close` and `team` need the object with nothing around it. End the prompt with one of these.

1. **The source makes transparent backgrounds** (the `media` status says so; pass `background: "transparent"`):
   > The object alone, whole, centred, with an even margin. Transparent background, no ground, no cast shadow.
2. **Everything else.** Ask for the field's own colour: `#eb541f` on `close`, the card's colour on `team`:
   > The object alone, whole, centred, with an even margin, on a completely flat, plain background of exactly `<field>`. No ground, no cast shadow, no vignette.

   Tools miss the exact colour by a little, and the edge of the box then shows. When you can run commands and `ffmpeg` is installed, read the average
   colour of a corner, then make it transparent:
   ```
   ffmpeg -v error -i in.png -vf "crop=24:24:0:0,scale=1:1:flags=area" -f rawvideo -pix_fmt rgb24 - | xxd -p
   ffmpeg -v error -y -i in.png -vf "colorkey=0x<that colour>:0.08:0.04,format=rgba" -frames:v 1 out.png
   ```
   Otherwise give that corner's colour to the slide's or the card's `background`. Check all four corners: when they differ, make the picture again.
   An object in the field's own colour disappears with it: on orange, ask for a violet, lime or pink one.

## Look before you place it

Open each picture at full size, then on its slide. Make it again, changing one thing in the prompt, when:

- there are letters, numbers or a logo in it, or a screen full of nonsense;
- a thing that matters lies under the title, the frame or a sticker;
- it has a fifth strong colour, or the violet has turned blue: name the hex value again;
- it looks like a photo of real things, or like flat vector art, beside the others;
- it could belong to any agency. Name something only this subject has.

Three tries at most for a slot; then use a simpler subject or the starter's picture.

## Never

Real people, or anyone's likeness. Brands, products or characters that belong to someone. "In the style of" a named artist or studio. The person's own product, shop,
team or finished work as you imagine it: ask for their photo.
