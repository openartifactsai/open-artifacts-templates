# Drawings for this deck

Two kinds of picture work here. A **cut-out** is one object with nothing around it, standing in a field of colour. A
**scene** fills the slide and leaves room for the words. Cut-outs are the deck's habit; use a scene for the cover or a section,
at most twice.

## Who makes them

The type's instructions (Making a picture) say which tool comes first and how a file is stored. In short: an image tool
built into your app, uploaded with `provenance: {kind: "image", app: true, request: {prompt}}`; else the `media` call; else
the starter's drawings. Never write a picture's words, prices or labels into the prompt: words are text on the slide.

Make **one** first, the cover's or the main character's, and place it. Go on only when it looks right: every later prompt
repeats its opening words exactly, and where the tool takes reference pictures you pass this one each time.

## The opening words

Begin every prompt with the block of the style that was chosen, word for word.

**Ink line** (the default; it matches the drawings that stay in the deck)

> Flat vector-style illustration in one consistent set. Thick, even black outlines (#141414) with rounded ends, solid flat fills, no
> gradients, no shading, no texture. Mostly white fills, with a few areas in brick #a8452c, ochre #dc9440, lilac #b99cf7, butter
> #fbe17a, pink #f6c9cf or leaf green #5d7a4a. Simple, slightly plump shapes, friendly and calm, seen straight from the side.

**Paper cut-out**

> Illustration made of layered cut paper, photographed from directly above in soft even daylight. Crisp scissor-cut edges, matte paper
> with a faint grain, very short soft shadows between layers. Large simple shapes in white, brick #a8452c, ochre #dc9440, lilac
> #b99cf7, butter #fbe17a and black. No outlines, no printed patterns.

**Clay models**

> Small handmade clay model, photographed in a studio with one large soft light from the upper left. Matte modelling clay with faint
> fingerprints, rounded chunky forms, few details. Colours: white, brick #a8452c, ochre #dc9440, lilac #b99cf7, butter #fbe17a, with small
> black parts. Seen from the front, slightly above.

**Riso print**

> Two-layer risograph print. Grainy flat inks in violet #7a57e8 and brick #a8452c that overlap to a darker tone, visible halftone dots,
> slight misregistration, bold simple silhouettes with no outlines.

## The background of a cut-out

End every cut-out's prompt with one of these, in this order of preference.

1. **The source makes transparent backgrounds** (the `media` status says "transparent background"; pass `background:
   "transparent"`):
   > The object alone, whole, centred, with an even margin. Transparent background, no ground, no cast shadow, no frame.
2. **Everything else, including most tools built into an app.** Ask for the field's own colour:
   > The object alone, whole, centred, with an even margin, on a completely flat, plain background of exactly `<field>`. No ground, no
   > cast shadow, no vignette, no frame.

   Tools miss the exact colour by a little, and the edge of the box then shows. Mend it in one of two ways:
   - *You can run commands and `ffmpeg` is installed:* read the average colour of a corner, then make that colour transparent. In a
     shell, with the picture as `in.png`:
     ```
     ffmpeg -v error -i in.png -vf "crop=24:24:0:0,scale=1:1:flags=area" -f rawvideo -pix_fmt rgb24 - | xxd -p
     ffmpeg -v error -y -i in.png -vf "colorkey=0x<that colour>:0.08:0.04,format=rgba" -frames:v 1 out.png
     ```
     Parts of the object in the same colour turn transparent too, and the field shows through them in the right colour. That is why
     you ask for the field's own colour, and why a picture made for one field cannot move to another. Another image program that clears
     a flat colour does as well.
   - *You cannot:* read the colour of the picture's corner and give exactly that colour to the slide's field (a `background` on the
     section or on the panel behind the picture). Check all four corners: when they differ, make the picture again.

A slide where the object crosses two colours (`cover`, `close`) needs a truly transparent picture. Without one, use a scene there.

## The slots

`<subject>` is one concrete thing from the material. Sizes are the boxes on the slide in px; make the picture about 1.5 times as
large, in the nearest aspect the tool offers, then set the box to the picture's own proportions and keep its foot on the ground.

| Slide | Field | Box | The subject's sentence |
| --- | --- | --- | --- |
| `cover` | violet over the lilac strip | 1200 × 818 | "A wide row of `<three to five things from the subject>` standing side by side on one thin ground line, with `<the character>` in front." |
| `statement` | `#fdeb9b` | 690 × 780 | "`<the character or object>`, whole figure, facing the viewer, looking a little to the right." |
| `section` | `#e4d4fb` | 740 × 950 | "One tall, rich `<object>`, full of detail at the top, narrow at its foot." |
| `points` | `#ffffff` | 350 × 300, three | "`<one small object>`, very simple, readable at a small size." |
| `picture` | `#f9dcdc` | 820 × 580 | "`<the thing the slide explains>`, in use, seen from the side." |
| `steps` | `#f6fbc0` | 382 × 403, four | "`<the subject>` at stage `<n>` of four: `<what is different>`. Same size, same ground line, same angle as the other stages." |
| `chart`, `table` | `#e4d4fb`, `#f6fbc0` | 430 × 710, 430 × 547 | "One tall, narrow `<object>`." |
| `number` | `#a8452c` | 910 × 805 | "`<something that grows, stacks or flows>`, coming in from the bottom right corner and reaching up to the left." Avoid brick in it. |
| `quote` | `#fdeb9b` | 560 × 420 | "`<the speaker as an invented figure, or an animal>`, from the side, looking to the left." |
| `compare` | `#ffffff`, `#e4d4fb` | 380 × 470, two | "`<the object>`, empty" and "the same `<object>`, full": the second made with the first as its reference. |
| `plan` | `#fdeb9b` | 600 × 467 | "`<a tool or vehicle ready to be used>`, from the side." |

**A scene** (16:9, no transparency needed). Add to the opening words:

> A wide scene of `<place>` in `<time of day>`. Everything of interest is in the right half and along the bottom. The left 45% is one calm,
> flat area of violet #7a57e8 with nothing in it, for a title in white.

Place it first in the section at `left:0;top:0;width:1920px;height:1080px;object-fit:cover`, and take out the drawing, the strip and
the loops it replaces. Text on it needs 4.5:1 against the lightest spot behind it: when it falls short, make the picture
again with a calmer left side; don't put a dark veil over it.

## Look before you place it

Open each picture at full size. Make it again, changing one thing in the prompt, when:

- there are letters, numbers or a signature in it;
- a hand, paw, wheel or handle is wrong, or something is cut off at the edge;
- its line is thinner or its colours are stronger than its neighbours';
- it could belong to any deck. Name something only this subject has.

Three tries at most for a slot; then use a simpler subject or a drawing from the starter.

## Never

Real people, or anyone's likeness. Logos, products or characters that belong to someone. "In the style of" a named artist. The person's
own product, shop or team as you imagine it: ask for their photo. A picture that shows something as a fact, such as a result, a
place or an event, that did not happen that way.
