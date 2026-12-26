# Pictures for this deck

There are two kinds. A **gradient** is light with no object in it: folds, blooms, a glow along an edge. A **form** is one
simple solid, lit by two coloured lamps in front of a plain coloured backdrop. The deck needs about three gradients for each
form. Everything is framed or fills its panel: there are no cut-outs, so you never need a transparent background.

## Who makes them

The type's instructions (Making a picture) say which tool comes first and how a file is stored. In short: the person's own photo
wins over everything; then an image tool built into your app, uploaded with `provenance: {kind: "image", app: true, request:
{prompt}}`; else the `media` call; else the ten pictures drawn for the starter, which are finished and may stay.

Make **one gradient first**, the cover's, and place it. When it looks right, pass it as a reference picture for every later one where
the tool takes references. Where it does not, begin every prompt with the same opening words, unchanged, and keep the same two or three
colours in every picture of a section.

## The opening words

**A gradient** begins with:

> Abstract photograph of coloured light on a soft surface, no recognisable object. Two or three broad folds sweep across the frame; each
> fold has one crisp edge that dissolves into a long, smooth fall of colour. Deep, saturated colour out of near-black shadow. Fine analogue film
> grain over the whole picture, like pushed 35 mm film. Slightly out of focus, no texture, no lines, no sparkle, no lens flare.

Then its colours, by name and by hex value, with how much of the picture each takes:

| Set | Colours |
| --- | --- |
| Dusk | half cobalt `#2126d6`, a third peach `#f6a06b`, a crease of pale lilac `#c6c3e8`, umber `#5b4450` in the shadow |
| Bloom | half magenta `#f062ac`, blue `#2350b4` closing in from both sides, violet `#7446c4` where they meet, near-black navy in one corner |
| Ember | a black `#120a10` sheet in the middle, its left edge glowing blue `#2440dc`, rust `#a53c26` and clay `#e58f64` folds on the right, cream `#e9eec6` behind |
| Tide | violet `#6a3fd6` and navy `#120f44` in waves, pink `#f07ab8` haze, one soft yellow `#ffcf6e` sun |
| Silk | black `#04040a` cloth, blue `#1c2cff` light from above, orange `#ff6420` light from below, violet between |

**A form** begins with:

> Studio photograph of one simple, smooth, matte solid, made of plain geometric shapes stacked or set into each other. It stands alone,
> seen straight from the front, slightly below its centre. Two coloured lamps and no white light: a large soft lamp from the left, a
> narrow rim light from behind on the right; the rest falls into deep shadow. The backdrop is one smooth gradient. Fine film grain.
> Calm and monumental, like a sculpture. No face, no body, no text.

Then the pair of lights and the backdrop: *cobalt `#0f5cff` and orange `#ff5a1e` before amber `#f7b27a` fading up to violet `#8f7fc0`*; *red `#ff3a1c`
on black lacquer before red-orange `#d8381b`*; *cool white on pale cloth before mint `#b9e0d6`*; *orange `#ff5414` from above and blue `#1a52ff`
from the left before evening blue `#2f7fc0`*.

A person's place is taken by a form, never by an invented face. "A sphere resting on a ridged dome" says "somebody" well enough.

## The slots

Boxes are in slide px. Make a picture about 1.2 times as large, in the nearest aspect the tool offers; `object-fit:cover` trims the rest, equally
on both sides, so keep what matters in the middle. Everything after "Leave" is where the deck puts words: end the prompt with it.

| Slide | Box | Kind | The sentence to add |
| --- | --- | --- | --- |
| `cover` | 1824 × 412, use 21:9 | gradient | "`<colours>`. One fold rises from the lower middle to the upper right, warm on the left, cool on the right. The middle third of the height must work alone as a strip." |
| `contents` | 300 × 920 | gradient | The cover's picture again, moved with `data-crop="1 30% 50%"`. |
| `intro` | 640 × 832, use 3:4 | form | "`<subject as a form>`, in the upper two thirds. Leave the lower third dark and plain." |
| `section` | 1824 × 920, use 2:1 or 16:9 | gradient | "`<colours>`. The brightest part is above the centre. Leave the centre and the lower half in even middle tones, no pale spots." |
| `numeral` | 872 × 920, use 1:1 | gradient | "`<colours>`. High contrast, one dark mass left of the centre, folds running down to the right." |
| `chapter` | 1824 × 920, use 2:1 or 16:9 | form | "`<subject as a form>`, enormous, rising from the bottom edge and cut off by it, with one small sphere far to the left. Leave the top corners plain, and the bottom third darker." |
| `audience` | 592 × 732 each, use 4:5 | form, three | "`<group as a form>`." One pair of lights for each, very different backdrops, same height, same camera. Leave the bottom quarter plain. |
| `sheet` | 872 × 920, use 1:1 | gradient | "`<colours>`. All the interest is along the edges: a dark sheet will cover the middle." |
| `references` | 429 × 380 each | either, four | What each reference is, seen close: "rain on a window with port lights behind it, out of focus." Photos of the real thing are better here. |
| `moodboard` | 892 × 448, 224 × 920, 660 × 448 | one form, two gradients | Reuse three from the deck, or "the thin bright edge of a planet, `<colours>`, vertical" for the narrow one. |
| `close` | 1824 × 470, use 21:9 | gradient | "`<colours>`. Several long waves from left to right, nothing in the middle to look at." |

`<subject as a form>`: translate, don't illustrate. A night train: a ridged globe at dusk. A bakery: a stack of soft discs, warm light from
below. A bank: a polished ring standing on a cube. Name shapes, surface, light; say nothing about the business.

## Look before you place it

Open it at full size, then at the width of your thumb. Make it again, changing one thing in the prompt, when:

- it shows letters, a face, a hand, a horizon with mountains, or a thing someone could name in a gradient;
- it is evenly bright: a third of the picture should be nearly black or deep in colour (the forms' backdrops excepted);
- the colour steps in bands. Ask again for "fine film grain"; don't add noise yourself on top;
- it looks like a screen saver: neon outlines, glass bubbles, particles, chrome, rainbow. Cut it down to two colours;
- white words on it fall under 3:1 for the large ones or 4.5:1 for the small. Check the lightest spot under each word with the
  slide's `.shade` in place, and make the picture darker there rather than the shade heavier than 0.6.

Three tries at most for a slot; then use one of the drawn pictures. Write the `alt` from what you see, in one plain sentence.

## Never

Real people, or anyone's likeness. Logos, products or characters that belong to someone. "In the style of" a named artist or studio. Words,
numbers or a wordmark in the picture: words are text on the slide. The person's own product, place or team as you imagine it: ask for
their photo, and put it in `intro`, `audience` or `numeral` with the deck's grain left off.
