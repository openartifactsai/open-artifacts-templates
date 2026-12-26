# Pictures for this deck

Three kinds, and they do different work:

- **Glows** fill the slide behind everything. Six are drawn and finished. Don't make new ones unless the person's colours ask for it.
- **Screens** go inside a phone, a laptop or a browser. The best is the person's own screenshot. The next best is a screen built from
  shapes and text on the slide. An image model never draws an interface: it invents words and buttons.
- **Framed pictures** stand on the slide with round corners: the wide one of `panorama`, the two of `bento`, the wallpaper of
  `tilted`. These are the ones worth making for each product.

Everything is framed or full; there are no cut-outs, so you never need a transparent background.

## Who makes them

The type's instructions (Making a picture) say which tool comes first and how a file is stored. In short: the person's own photo or
screenshot wins over everything; then an image tool built into your app, uploaded with `provenance: {kind: "image", app: true,
request: {prompt}}`; else the `media` call; else the pictures drawn for the starter.

Of the drawn ones, the blue sheets (`wave`) suit any product. The buoy, the depth map and the row of glass columns tell a story about tides:
replace them, or leave out the slides that hold them.

Make the `panorama` picture first. When it looks right, pass it as a reference picture for the others where the tool takes references. Where
it does not, begin every prompt with the same opening words, unchanged.

## The opening words

> Studio 3D render, one clear subject, very simple shapes with softly rounded edges. Materials: clear blue glass, wet black stone, satin
> plastic. The scene is lit at dusk: deep cobalt `#1b38c0` on the left turning into sea green `#35dcba` on the right, falling off to near-black
> `#030512` at the edges. One single object or part glows neon yellow `#f3f53c`, and nothing else is yellow. Fine film grain. Calm water or a
> polished dark floor carries a soft reflection. Wide empty areas. No text, no people, no logo, no interface.

Proportions to keep: half deep blue, a quarter sea green, a fifth near-black, and yellow on less than a twentieth of the picture. Violet and pink
belong to the cards; keep them out of the pictures.

## The slots

Boxes are in slide px. Make a picture about 1.2 times as large, in the nearest aspect the tool offers; `object-fit:cover` trims the rest equally
on both sides, so keep what matters in the middle.

| Slide | Box | The sentence to add |
| --- | --- | --- |
| `panorama` | 1632 × 426, use 21:9 or 4:1 | "`<the product's idea as a row of the same shape>`, thirty pieces side by side across the whole width, seen straight from the front at eye level, mirrored in dark water. Exactly one piece glows yellow. Nothing important in the top or bottom fifth." |
| `bento`, upper | 396 × 452, use 4:5 | "`<one real thing from the product's world>`, alone and close, in the middle of the frame, satin yellow with one black band, in front of a smooth evening gradient." This one may be yellow all over: it stands beside a mint card. |
| `bento`, lower | 396 × 316, use 5:4 | Use the wallpaper of `tilted` again: a small echo holds the two slides together. |
| `tilted` | 516 × 1216, use 9:16 | "Phone wallpaper: three or four broad sheets folding over one another, each with one pale, crisp edge that melts into cobalt. Sea green, sky blue, cobalt, navy; no yellow, no object. Keep the top third calm and mid-toned." White words lie on the top third. |
| `browser` | 1060 × 632, use 5:3 | A map, a page or a photo that the product really shows. For a made-up place only: "map seen from above, thin depth lines, near-black land, water from navy to sea green, no labels." Labels and the route are text and svg on the slide. |

`<the product's idea as a row of the same shape>`: turn the thing it measures into one shape at thirty heights, angles or stages. Tides:
columns of glass, high, low and high again. A sleep app: thirty smooth pebbles, larger to smaller. A parcel app: thirty boxes, one of them
open. A budget app: thirty stacks of thin discs. If the row shows data, build it from the data as shapes on the slide instead.

`<one real thing from the product's world>`: a thing a hand could hold or a person could walk up to. A buoy, a bicycle bell, a watering can, a
door handle. Not a rocket, a light bulb, a brain, a robot or a globe of dots.

## A glow in other colours

Only when the person's brand has two colours that are neighbours on the colour wheel. Prompt: "Abstract background, 16:9. Pure black `#000000` fills one
large, smooth ellipse over the middle. Outside it, in the `<two opposite corners>`, soft out-of-focus light goes from `<colour one>` to `<colour two>`.
No shapes, no rays, no stars, no lens flare; fine film grain." Make all six in one go, with the same two colours, and replace all six.

Then check each slide: the lightest spot under 28 px text must stay darker than `#4d4d4d`. If it is lighter, use a glow with less light on that side;
don't put a dark box under the words.

## Look before you place it

Open it at full size, then at the width of your thumb. Make it again, changing one thing in the prompt, when:

- there is no real black in it, or the black is a flat grey: the picture will look pasted on;
- more than one thing is yellow, or the yellow has turned to orange or lime;
- there are letters, numbers, buttons, a hand, or a device that looks like a real maker's;
- it is full of particles, circuit lines, holograms, lens flares or floating icons. Take them out by name and ask for "wide empty areas";
- at thumb size you cannot say what it is.

Three tries at most for a slot; then use `wave`, or a layout without a picture. Write the `alt` from what you see, in one plain sentence; a glow gets
`alt=""`.

## Never

Real people, or anyone's likeness. Logos, devices or characters that belong to someone. "In the style of" a named artist, studio or company. Words in
the picture: words are text on the slide. The person's own product, screens, customers or place as you imagine them: ask for a photo or a
screenshot, and say so when a slide waits for one.
