# Clay pictures for this deck

The deck comes with twenty-one: eighteen of hands, and three small tools for the phone's screen. An image model makes what
only this subject has: the thing that is held, the things on the screen, a gesture that is missing. Keep the hands that already do
their job; a set where one hand is a little different looks like a mistake.

## Who makes them

The type's instructions (Making a picture) say which tool comes first and how a file is stored. In short: an image tool built into your app,
uploaded with `provenance: {kind: "image", app: true, request: {prompt}}`; else the `media` call; else the starter's pictures.

**Give the tool a hand of the deck as its reference** where it takes one: the picture of `solution` (thumbs up) for a gesture, the one of `plan`
(rocket and palm) for something held. Their addresses are the `src` of those slides. Say "the same hand, glove, arm and light as in the
reference picture" in front of the opening words. Without references, make one hand first, compare it with the deck's at full size, and only go
on when it could be their sister; otherwise make objects only and leave the hands as they are.

## The opening words

Begin every prompt with this block, word for word.

> Glossy 3D render of a soft modelling-clay toy, smooth and rounded, like a well-made vinyl figure. Studio light: one large soft lamp from the
> upper left, a weaker one from the right, warm light bouncing in the folds, a little light glowing through the edges. No texture, no
> fingerprints, no outlines. Colours only from this list: warm yellow #f7bd18, salmon pink #ee9a8c, white, charcoal #2b2b2e. Seen straight
> from the front with a long lens.

When there is a hand in it, go on with:

> A chubby cartoon hand in a plain warm-yellow glove, with exactly three fingers and a thumb, thick round fingertips, and one thick rolled cuff at
> the wrist. A thin, smooth, salmon-pink arm like a bendy tube, with no elbow, leaves the picture at the `<left / right / bottom / top>` edge.

And end with a background, in this order of preference.

1. **The source makes transparent backgrounds** (the `media` status says "transparent background"; pass `background: "transparent"`):
   > Transparent background, no ground, no cast shadow, no frame.
2. **Everything else, including most tools built into an app.** Ask for the colour of the field it stands on:
   > On a completely flat, plain background of exactly `<#ffffff / #ececed / #fbe0dc / #0b0b0c>`. No ground, no cast shadow, no vignette, no frame.

   Never ask for the yellow field #fde84b behind a yellow hand: no program can cut the two apart. Tools miss the colour by a little, and the box then
   shows. Mend it in one of two ways:
   - *You can run commands and `ffmpeg` is installed:* read the average colour of a corner, then make it transparent, with the picture as `in.png`:
     ```
     ffmpeg -v error -i in.png -vf "crop=24:24:0:0,scale=1:1:flags=area" -f rawvideo -pix_fmt rgb24 - | xxd -p
     ffmpeg -v error -y -i in.png -vf "colorkey=0x<that colour>:0.06:0.05,format=rgba" -frames:v 1 out.png
     ```
     White parts on a white field turn transparent too, which shows only when the picture moves to another field: ask for a pink field for
     objects with much white.
   - *You cannot:* read the colour of the picture's corner and give exactly that colour to the panel or the section behind it. Check all four corners:
     when they differ, make the picture again. The picture must then lie wholly inside that field.

A hand that crosses a panel's border (`solution`, `number`, `model`, `cover`) needs a truly transparent picture.

## The slots

`<thing>` is one concrete object from the material. Boxes are in px on the slide; make the picture about 1.3 times as large, in the nearest aspect the tool
offers, then set the box to the picture's own proportions and put its cut side back on the slide's edge.

| Slide | Box | Cut at | The subject's sentence |
| --- | --- | --- | --- |
| `cover` | 920 × 960 | right | "The hand holds up `<thing>`, upright, facing us, the fingers round its left side and the thumb along its right." |
| `cover`, screen | 96 × 96, three | none | "One small `<thing>`, tilted a little to the right, very simple, readable at a small size." |
| `demo`, screen | 200 × 200 | none | The same small thing as on the cover: use that file again. |
| `audience` | 940 × 880 | right | "The hand grips `<thing that draws people in>`, large, turned a little towards us." |
| `model` | 1860 × 1020 | left | "A very long arm runs along the lower third; the hand lies open, palm up, at the right, and `<coin, ticket, voucher>` floats above it." |
| `quote` | 1100 × 1020 | left | "The hand holds up a white megaphone with a charcoal rim that opens to the upper right." |
| `plan` | 920 × 1080 | top | "The arm comes down from the top right, makes one loop, and ends in an open palm; `<thing>` lifts off from it." |
| `problem`, `solution`, `close` | about 1000 × 1000 | right, left, bottom | "The hand `<does this>`; the arm makes one large loop." |
| `contents`, `chart` | 960 × 840, 720 × 460 | left, right | "The hand points `<up and to the right / to the left>` with one finger; the other two are curled under the thumb." |

**A new gesture** is worth making when it says something the fifteen do not: pouring from a jug, turning a key, holding a leaf by its stem, two hands shaking,
pressing a doorbell. One action to a picture, and one or two hands.

## A set

Same opening words, same light, same reference. Keep the size of a hand on its slide: about 270 to 330 px from the cuff's edge to the knuckles where one hand fills the slide,
half of that on `steps`. Put two new pictures side by side with an old one before you go on.

## Look before you place it

Open each picture at full size. Make it again, changing one thing in the prompt, when:

- the hand has four fingers, two thumbs, nails, wrinkles or knuckle lines;
- the arm ends inside the picture, has an elbow, or changes its thickness;
- there are letters, numbers or a logo anywhere (a coin's sign is the one exception; check that it is the right one);
- the light comes from another side, or the yellow has turned to lemon or orange beside the deck's.

Three tries at most for a slot; then use a simpler object, or the starter's picture.

## Never

Real people or real hands. A product, logo or character that belongs to someone. "In the style of" a named artist. The person's own product as you imagine it:
ask for a photo or a screenshot, and let the starter's hand hold the phone it is shown on. Words in the picture: they are text on the slide.
