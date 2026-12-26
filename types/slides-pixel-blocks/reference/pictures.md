# Pictures for this deck

Two layouts hold pictures, and both cut them to squares of 120 px with `clip-path`: `picture`, tall, at the right, and `wide`, a band across
the slide. The blocks are flat and bright, so a picture is either dark and full of small lit things, or made of large pixels itself.

## Which picture

1. **The person's own photo or screenshot** always comes first. A photo with a regular structure (a façade, shelves, a crowd in rows, a circuit
   board) looks best behind the steps. A screenshot goes into `wide`.
2. **A generated one,** when your app has an image tool or the deck's `media` status lists `image`. The type's instructions (Making a
   picture) say which tool comes first and how the file is stored with its `provenance`. Their product, people, building or town is
   never generated: ask for a photo.
3. **The starter's pictures** (windows at night with arcade machines behind them, the title screen of a made-up sailing game) stay only when the
   deck is about games, computers of the eighties or a museum of them. In any other deck take `picture` and `wide` out, or fill them.

## The opening words

There are two blocks. Take one for the whole deck and begin every prompt with it, word for word.

For photographs:

> Night photograph, straight on, no perspective: everything is parallel to the edges of the frame. A regular grid of equal cells fills the
> whole picture. Warm lamplight in amber #f8bd51 and orange #f38d4b, a few cells in cold aqua #7bfbfb, the rest near-black #232323. Fine film
> grain. No text, no logos, no borders.

For pixel art:

> Pixel art in the manner of a computer game of 1984, drawn with large square pixels, 225 of them across a wide picture. Only these colours:
> near-black #1e1b21, plum #3a2842, orange #f38d4b, amber #f8bd51, aqua #6fecee, deep teal #1b5c68, off-white #f5f4ef. Shades are made by dithering
> in a checkered pattern. No smooth edges, no text, no logos, no borders.

## The slots

| Slide | Box | Ask for | Prompt after the opening words |
| --- | --- | --- | --- |
| `picture` | 960 × 840 | `8:7`, or `1:1` and let it crop | "`<Eight by seven equal windows, drawers, shelves or screens>`, and in each one a small scene about `<subject>`. Some are dark. One or two small figures seen from behind." |
| `wide` | 1800 × 480 | `15:4`, or the widest the tool makes | "`<A place that belongs to the subject>` in one long view, the horizon two thirds down. The brightest thing is right of the middle; the left third is quiet." |

The cells of a `picture` line up with the steps when there are eight across and seven down, 120 px each. If the tool cannot count that far, ask for
a picture without a grid and let the steps cut it.

## The outline

`clip-path:polygon(…)` on the `<img>`, in px from the picture's own corner, every number a multiple of 120. Take away whole squares at the corners,
two to four in each, and at most one inside the lower edge. To let a loose square stand off, the outline goes out along a line and comes
back on the same line. Look at what each missing square hides: never a face, never the thing the slide is about.

## A set that belongs together

Make the large one first and place it. Where the tool takes reference pictures, pass that one with every later prompt and add: "Same
light, same grain, same palette as the reference." Where it takes none, repeat the opening words unchanged.

## Never ask for

Words, numbers or signs in the picture. Real people or anyone's likeness. Characters, machines or screens of a game that exists, a
company's name, a living artist's name. A picture that shows as a fact something that did not happen.

## Before you place one

Open it at full size. Make it again, changing one thing, when there are letters in it; when the grid bends or its cells differ in size; when
pixels of one picture have two sizes; or when it is brighter than the blocks around it. Three tries at most, then use another layout. Keep the `<img>` box,
change only `src` (and the outline if you must), and write a new `alt`.
