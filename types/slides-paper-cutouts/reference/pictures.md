# Cut-paper pictures for this deck

Three kinds are used. An **object** is one thing glued together from a few papers, with nothing around it. A **scene** fills a
large box with layered paper to its edges. A **scrap** is a plain shape; the starter has fifty of them, so none needs to be made.

## Who makes them

The type's instructions (Making a picture) say which tool comes first and how a file is stored. In short: an image tool built into your
app, uploaded with `provenance: {kind: "image", app: true, request: {prompt}}`; else the `media` call; else the starter's pieces.

A picture the person gave comes before any of this. Never write a title, a label or a number into a prompt: words are text on the slide.

Make **one object** first, the main one, and place it on the cover beside the starter's scraps. Its paper must pass for the same
paper. Only then make the others: the same opening words each time, and this first picture as the reference where the tool takes one.

## The opening words

Begin every prompt with this block, word for word.

> Handmade collage of cut construction paper, photographed from directly above. Each part is one flat piece of matte paper, cut with scissors
> in short straight facets, so that curves look slightly angular; visible paper fibre, crisp edges with a thin light rim. Pieces are glued in
> two to five layers, each with a short soft shadow that falls to the lower right; light from the upper left. Only these paper colours:
> cobalt #2b69b8, tomato #e0573f, chartreuse #cdd36d, powder blue #a5d3ce, pink #efbbd2, warm white #f7f4ea, and black #1c1c20 for the smallest
> parts. Few, large, simple shapes. No outlines, no printing, no gradients, no drawn details, no text.

With the person's brand colours, change the hex values here and in `project/deck.css` together.

## The background of an object

End an object's prompt with one of these.

1. **The source makes transparent backgrounds** (the `media` status says so; pass `background: "transparent"`):
   > The object alone, whole, centred, with an even margin. Transparent background. No ground, no cast shadow around it, no frame.
2. **Everything else, including most tools built into an app.** Ask for the slide's own sheet:
   > The object alone, whole, centred, with an even margin, on a completely flat, plain background of exactly `<sheet>`. No ground, no cast
   > shadow around it, no vignette, no paper texture in the background, no frame.

   The sheets: white `#fdfaf1`, cobalt `#2d6cbc`, tomato `#e35b43`, chartreuse `#d2d774`, powder `#aed9d4`, pink `#f3c3d8`. Leave the sheet's colour
   out of the object, then clear the background:
   - *You can run commands and `ffmpeg` is installed:* read a corner's colour, then make that colour transparent. With the picture as `in.png`:
     ```
     ffmpeg -v error -i in.png -vf "crop=24:24:0:0,scale=1:1:flags=area" -f rawvideo -pix_fmt rgb24 - | xxd -p
     ffmpeg -v error -y -i in.png -vf "colorkey=0x<that colour>:0.08:0.04,format=rgba" -frames:v 1 out.png
     ```
   - *You cannot:* the grain of the sheet would stop at the picture's box. Put the object on a panel instead: a `<div>` painted in exactly the
     corner's colour, as large as the picture, straight-edged like a card stuck on the page. Check all four corners; when they differ, make the
     picture again.

A cleared object has no shadow on the sheet. Stand it on a scrap (a pebble, a half moon, a star), as `cast` does, or put
`data-contact-shadow="30"` on its `<img>` for a soft one underneath.

## The slots

`<subject>` is one concrete thing from the material. Sizes are the boxes on the slide in px. Make the picture about 1.5 times as large, in the
nearest aspect the tool offers, then set the box to the picture's own proportions.

| Slide | Sheet | Box | The subject's sentence |
| --- | --- | --- | --- |
| `cover` | white | 700 × 930, right | "One tall `<subject>`, whole, full of character, leaning a little as if it were walking." |
| `cast` | on a scrap | 300 × 440, 430 × 415, 340 × 390 | "`<person's thing or animal>`, whole, seen straight from the side." People appear as the thing that belongs to them. |
| `quote` | `#f3c3d8` | 470 × 450 | "`<who is speaking, as an animal or an object>`, from the side, facing left." |
| `chart` | white | 560 × 340 | "`<what won>`, wide and low, from the side." |
| `table` | `#aed9d4` | 330 × 330 | "`<one small object>`, readable at a small size." |
| `picture` | none | 1040 × 1080 | A scene: below. |

**A scene**, no transparency needed. After the opening words:

> A scene that fills the whole picture to its edges: `<place>` at `<time of day>`, built from three or four overlapping sheets of torn paper with rough
> white torn edges, a large round sun or moon, and `<subject>` standing on the front sheet, large, a little right of the middle. The outermost
> 80 pixels on the right hold only sky and ground.

Place it at `left:0;top:0;width:1040px;height:1080px;object-fit:cover`, under `half-white`, the torn sheet that covers its right edge.

## One set

- The same block, the same number of layers, the same black for eyes, feet and handles.
- A character that comes back is made from its first picture ("the same goat as in the reference, now jumping"), not from new words.
- Mix them with the starter's scraps on every slide: the scraps hold the set together.

## Look before you place it

Open each picture at full size. Make it again, changing one thing in the prompt, when:

- there are letters, numbers or a signature in it, or something is cut off at the edge;
- it is a drawing *of* paper: outlines, printed patterns, glossy light, folded origami, a hundred tiny pieces;
- its shadows fall another way than to the lower right;
- its colours are neon or brownish beside the scraps;
- it could belong to any deck. Name something only this subject has.

Three tries at most for a slot; then use a simpler subject or pieces from the starter.

## Never

Real people, or anyone's likeness. Logos, products, book covers or characters that belong to someone. "In the style of" a named artist or
illustrator. The person's own product, school or team as you imagine it: ask for their photo. A picture that shows something as a fact that did not
happen that way.
