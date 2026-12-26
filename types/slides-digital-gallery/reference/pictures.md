# Pictures for this deck

The pages are almost empty, so each picture has to be worth the whole wall. Think of three families:

- **Objects.** One rendered thing in an empty studio: a ruffled ring, a knot of rope, a sphere with spheres on it, a glass vase, pebbles.
- **Surfaces.** A material that fills the frame from edge to edge: silk, pleats, ribs, water. They carry the wide bands.
- **Places.** A quiet, impossible room or landscape: a stair in clouds, a pavilion with a pool, hills under a moon.

A deck needs about four objects, three surfaces and two places. Everything is framed or fills its box; there are no cut-outs, so you never
need a transparent background. The haze and the glass panes are part of the layout and are finished: don't make new ones.

## Who makes them

**The person's own works come first,** always. This deck exists to show them. A generated picture stands beside them only as atmosphere, and says so in
its label; it never stands in for a work, a room, a maker or a visitor.

For the rest, the type's instructions (Making a picture) say which tool comes first and how a file is stored. In short: an image tool built into your app,
uploaded with `provenance: {kind: "image", app: true, request: {prompt}}`; else the `media` call; else the pictures drawn for the starter, which
are finished and may stay.

Make **one object first**, for `gallery`. When it looks right, pass it as a reference picture for the others where the tool takes references. Where it does not,
begin every prompt of a family with the same opening words, unchanged.

## The opening words

**An object:**

> Studio 3D render of `<object>`, alone, seen straight from the front, filling two thirds of the frame. Smooth sculpted form, satin or porcelain
> surface, very fine detail along its ribs or edges. One large soft lamp from the upper left, a weaker coloured lamp from the right, long soft shadows, no
> hard highlights. The floor curves up into the wall without a line; the backdrop is one plain colour. Pastel, calm, precise. No text, no people, no logo.

**A surface:**

> Close view of `<material>` filling the whole frame from edge to edge, in broad, slow folds that run diagonally and never cross. Raking light from one
> side shows every fold; the shadows stay coloured, never grey or black. No seam, no pattern, no object, no horizon. Fine, even, quiet.

**A place:**

> 3D render of `<place>`, simple white or pale plaster architecture, empty and still, at dusk. Pink and peach light from low on one side, lilac shadows. A
> few large, plain shapes; one smooth sphere as the only guest. Eye level, level horizon, much empty sky. Dreamlike and exact. No people, no plants, no
> furniture, no text.

## The colours

Name them in the prompt with their hex values. Give each picture **one** set, and never put two pictures of the same set next to each other.

| Set | Colours | Drawn examples |
| --- | --- | --- |
| Coral on violet | coral `#f0785a`, plum `#c22e78`, peach `#ffb27a`, cream `#ffe9d8`, before violet `#5b48aa` | `shell`, `fold` |
| Porcelain | white `#f4f3f4`, shadows `#b7c4d6`, before blue-grey `#b4c0c9` | `cluster`, `pleats` |
| Sugar | lilac `#b7a4f2`, peach `#f7c6b2`, white `#f6eef4`, before dusty rose `#d3b3bf` | `knot`, `stones` |
| Rose | rose glass `#f0609a`, before pink `#eec0cc` | `vase`, `moonrise` |
| Sky | sky `#a9cbf8`, lit `#dcebff`, shadows `#7fa6e6` | `silk` |
| Two lamps | white ribs, lit coral `#ff8468` from one side and blue `#5fa4ff` from the other | `ribs` |
| Dusk | peach `#ffc9a6`, rose `#d9a0ae`, lilac `#8c7ac8`, a pale yellow sun `#ffe9c0` | `stairs`, `pool`, `dusk` |
| Deep water | green-black `#0b1a1a`, gold light `#ffcf86` | `water` |

*Coral on violet* and *Deep water* are the two loud sets. Use each once or twice in a deck: they are what people remember, because everything else is pale.

## The slots

Boxes are in slide px. Make a picture about 1.2 times as large, in the nearest aspect the tool offers; `object-fit:cover` trims the rest equally on both sides, so
keep the subject in the middle. Add the sentence to the family's opening words.

| Slide | Box | Family | Add |
| --- | --- | --- | --- |
| `statement` | 1920 × 392, use 21:9 or wider | surface | "`<material>` as a dark, silky sea or cloth, light only in the right third. It must work as a strip: nothing important in the top or bottom quarter." |
| `work` | 1920 × 360, use 21:9 or wider | object, very close | "Extreme close-up of `<object>`, cut off by the frame on every side, its ribs sweeping from left to right." Show the same object as in `gallery`. |
| `welcome` | 1160 × 330, use 21:9; two of 232 × 232 | object; any | "`<object>` in the exact middle, small, wide empty floor on both sides." For the squares, reuse. |
| `question`, left | 560 × 1008, use 9:16 | object | "Tall and slender, the lower half heavier than the upper. Leave the upper right plain." A white card covers that corner. |
| `question`, right | 520 × 1008, use 9:16 | place | "A pale moon or sun a little above the middle, layered land below, darker towards the bottom. Leave the lower left plain." |
| `rooms` | two of 640 × 560, use 5:4 | place, two | Same time of day in both, one looking up, one looking out. |
| `gallery`, large | 690 × 640, use 1:1 | object | The best picture of the deck. |
| `gallery`, others | 694 × 310, use 2:1; two of 337 × 310, use 1:1 | surface; one of each | Three different sets, none of them the large one's. |
| `quote` | a circle of 760, use 1:1 | object | "Round or nearly round, exactly centred, a plain backdrop on all sides." The corners are cut off. |
| `makers` | three of 464 × 300, use 3:2 | object | One work each, the person's own if there is one. |
| `day` | 680 × 1008, use 2:3 | place | "Completely out of focus, only large soft areas of colour, light in tone. The lower third even and plain." Dark words lie on it. |
| `shares` | 1280 × 464, use 21:9; 640 × 544, use 5:4 | surface, two | One cool, one warm, folds running in the same direction. |
| `prices` | 1920 × 500, use 21:9 | surface | Reuse the warm one of `shares`. A white veil covers it; keep the veil. |
| `list` | circles of 100 | any | Reuse the picture of each work. |

## What to write for `<object>`

Take one property of the work or the topic (it folds, it gathers, it never ends, it balances) and give it a body made of one material. A few that hold up well:

- *a ribbon with eleven coloured stripes, turned one and a half times and closed into a thick ring, finely ribbed*
- *a rope of three thick strands, lilac, peach and white, tied into an endless knot, resting on the floor*
- *a white sphere with some fifty smaller spheres of many sizes gathered on its surface*
- *a tall fluted vase of clear rose glass, with a clear glass ball beside it*

One noun, one material, one odd fact. Two odd facts make it kitsch.

## Look before you place it

Open it at full size, then at the width of your thumb, then on the slide. Make it again, changing one thing in the prompt, when:

- anything has gone soft or wrong at the edges: ribs that merge, strands that end nowhere, a reflection that shows something else;
- the light comes from the right in one picture and from the left in the next one on the same slide;
- shadows are grey or black. Ask for "lilac shadows" or "shadows in a deeper tone of the same colour";
- it glitters: chrome, rainbow gloss, bokeh, floating dust, drops, sparkles. This deck is matt, with one satin highlight;
- there is a horizon line behind an object: ask again for "the floor curves up into the wall without a line";
- the subject touches the edge of its box after cropping, or sits off the middle in the circle of `quote`;
- it looks like the drawn picture beside it. Change the family, not only the colour.

Three tries at most for a slot; then use a drawn picture. Write the `alt` from what you see, in one plain sentence.

Dark words on `day`, on `prices` and on the white cards must keep 4.5:1. Check the darkest spot under them; if it fails, make the picture lighter there.

## A person's own photo or work

- Never recolour, extend, retouch or "improve" a work of art, and never feed it to an image model as a reference without asking.
- Photos of a room or an opening go into `rooms`, `day` or `question`. Straighten and crop them, nothing else.
- A screenshot or a low-resolution file goes into a smaller box, sharp, rather than into a large one, soft.

## Never

Real people, or anyone's likeness, invented visitors and artists included. Works, products, buildings or characters that belong to someone. "In the style of" a named
artist, studio or museum. Letters or a signature in the picture. A generated work presented as one that hangs in the show.
