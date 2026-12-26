# Paintings for this deck

Two kinds of picture work here. A **study** is one thing in ink with nothing around it, standing on the slide's own paper. A **landscape** fills the
slide and brings its own paper with it. Use a landscape for the cover, a chapter, one pause in the middle and the close; studies elsewhere.

## Who makes them

The type's instructions (Making a picture) say which tool comes first and how a file is stored. In short: an image tool built into your app,
uploaded with `provenance: {kind: "image", app: true, request: {prompt}}`; else the `media` call; else the starter's paintings. Never ask for words,
seals or signatures in the picture: words are text on the slide.

Make **one** first, the cover's, and place it. Go on only when it looks right. Every later prompt repeats the opening words exactly, and where the
tool takes reference pictures you pass this first one each time.

**Keep these six from the starter:** `paper.webp`, `road.webp` (the timeline's stroke), `route.webp` (the red line; the labels are fixed to it),
`band.webp`, `enso.webp` and `seal.webp`. They are parts of the layouts, not pictures of a subject.

## The opening words

Begin every prompt with this block, word for word.

> Ink wash painting made with a soft brush, black ink and water on handmade paper. Few, confident strokes: wet black where the brush is loaded, dry broken
> bristle marks where it runs out. Three tones only: near-black ink #1d1b19, a middle grey wash, and a very pale grey wash that fades into the bare
> paper with no edge. At most one accent, flat vermilion #d0492f, on one thing. Even light, no cast shadows. No outlines around the washes, no other colours,
> no gradients, no digital glow. Most of the paper is left empty.

Say in the prompt what is red, or write "No red in this picture." When it is not said, the tool adds red everywhere.

## A study: one thing on the slide's paper

End the prompt with one of these, in this order of preference.

1. **The source makes transparent backgrounds** (the `media` status says "transparent background"; pass `background: "transparent"`):
   > The subject alone, whole, centred, with an even margin. Transparent background, no paper, no ground, no frame.
2. **Everything else, including most tools built into an app.** Ask for white, and let the white vanish:
   > The subject alone, whole, centred, with an even margin, on a completely flat, pure white background #ffffff. No paper texture, no ground, no
   > shadow, no vignette, no frame.

   Give that `<img>` the style `mix-blend-mode:multiply`: ink darkens the slide's paper as ink does, and white disappears. This only works when the white is
   really white; a tool's white is often a little off, and then a pale box shows. Mend it in one of two ways:
   - *You can run commands and `ffmpeg` is installed:* read the colour of a corner, then lift the whole picture until that corner is white. With the
     picture as `in.png`:
     ```
     ffmpeg -v error -i in.png -vf "crop=24:24:0:0,scale=1:1:flags=area" -f rawvideo -pix_fmt rgb24 - | xxd -p
     ffmpeg -v error -y -i in.png -vf "format=rgb24,lutrgb=r='min(255,val*255/R)':g='min(255,val*255/G)':b='min(255,val*255/B)'" -frames:v 1 out.png
     ```
     `R`, `G` and `B` are the three pairs that the first line prints, as decimal numbers (`f5f0e5` is 245, 240, 229).
   - *You cannot:* take the slide's `paper.webp` out and give exactly the corner's colour to the section as its `background`; then the picture needs no blend mode.

   Check all four corners: when they differ by more than a few units, make the picture again. **PowerPoint drops blend modes,** and the white box comes
   back there: for a deck that will leave as a .pptx, use a transparent picture, or lift the corner to the paper's colour (`val*244/R`, `val*235/G`,
   `val*218/B`) instead of white.

## A landscape: the whole slide

Ask for 16:9, at least 1920 × 1080. Add to the opening words:

> A wide landscape of `<place>`. The painting sits on warm cream rice paper of exactly #f4ebda, with a barely visible fibre. Everything of interest is in the
> right half and along the bottom; it fades into mist before it reaches the left 45%, which is bare paper with nothing in it.

Then match its paper to the deck's, or the slides change colour as they turn: read an empty corner as above and set it to the paper with
`val*244/R`, `val*235/G`, `val*218/B`. Put the picture in the section's first `<img class="sheet">`, in place of the starter's.

## The slots

`<subject>` is one concrete thing from the material. Boxes are in px on the slide; make the picture 1.3 to 1.5 times as large, in the nearest aspect the tool
offers, then set the box to the picture's own proportions.

| Slide | Kind and box | What stays empty | The subject's sentence |
| --- | --- | --- | --- |
| `cover` | Landscape, 1920 × 1080 | Left of x 800 | "`<the place or the largest thing in the subject>` rising out of mist on the right, a flat vermilion sun half behind it, `<one small thing>` alone in the space below." |
| `contents` | Study, 900 × 860, touching the top right corner | Its lower left | "One `<branch, rope, cable or tool>` entering from the top right corner and hanging down to the left. No red in this picture." |
| `chapter` | Landscape | Left of x 900 | "One very large flat vermilion sun, low on the right, its foot lost in mist behind two pale ridges of `<place>`. Nothing else but a few birds." |
| `statement` | Study, 1100 × 420 | All around | "One small `<thing that travels or waits>` seen from the side, with three thin dry strokes under it for water or ground. No red in this picture." |
| `picture` | Landscape | Right of x 1200, and the strip under y 980 | "`<the thing the slide explains>`, whole, on the left two thirds, `<its surroundings>` in pale wash behind it. No red in this picture." |
| `scroll` | Upright, 590 × 830, on its own cream paper | The top quarter | "Tall hanging-scroll composition: `<the place, near things at the foot, far things above>`, with mist between them. No red in this picture." |
| `landscape` | Landscape, the grandest | Above y 300, and the strip under y 980 | "A panorama of `<place>` at `<hour or season>`, in three depths, valley mist across the middle. No red in this picture." |
| `studies` | Study, 460 × 495, three | An even margin | "`<one small thing>`, very simple, painted in under twenty strokes." One of the three may have the red. |
| `chart` | Study, 720 × 640, standing on the bottom edge | Its top left | "`<something tall and light: reeds, grass, a mast>` growing from the bottom edge, leaning left. No red in this picture." |
| `quote` | Study, 760 × 1080, the full height | Its left third | "`<something tall>` running from the bottom edge to the top edge on the right, `<leaves or detail>` reaching to the left. No red in this picture." |
| `close` | Landscape | Left of x 800, and the strip under y 980 | "The cover's `<place>` at sunset, quieter and lower: the sun half gone, `<the small thing from the cover>` going home." Pass the cover as the reference. |

The empty parts are where the words are: say them in the prompt ("the left 45% is bare paper"), and check them on the slide. When paint reaches the words,
make the picture again; don't put a veil or a panel under the text.

## One hand

- Same opening words, same reference picture, same tool for the whole deck.
- Compare the darkest black and the palest grey of a new picture with its neighbours'. Generated ink is often too grey or too detailed: add "fewer strokes, more
  bare paper, one passage of solid wet black" and try again.
- Near a starter painting a generated one can look like a stranger. Replace all the pictures of a run of slides, or none of them.

## Look before you place it

Open each picture at full size. Make it again, changing one thing in the prompt, when:

- there are letters, characters, a signature or a red stamp in it;
- it looks like a photograph with a filter, a pencil drawing or a watercolour in many colours;
- something is cut off that should be whole, or a wheel, wing, hand or handle is wrong;
- it could belong to any deck. Name something only this subject has.

Three tries at most for a slot; then use a simpler subject or a painting from the starter.

## Never

Real people, or anyone's likeness. The person's own product, shop, team or place as you imagine it: ask for their photo, and place it as it is, in the
`scroll` or `picture` box; a photo they gave always wins over a painting. Logos or characters that belong to someone. "In the style of" a named artist. Samurai, geisha,
dragons or temple gates as decoration, or a map of a real country. A picture that shows something as a fact, such as a result, a route or an event, that was not
that way.
