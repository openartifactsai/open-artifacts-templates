# Pictures for this deck

Two layouts hold pictures, and both show them in circles: `picture`, one circle taller than the slide, and `pair`, two circles that
touch. The flat curves are loud, so the pictures are calm: seen from straight above or from far away, few things in them, one spot of
vermilion.

## Which picture

1. **The person's own photo** always comes first. Crop it so that its subject is in the middle of the circle.
2. **A generated one,** when your app has an image tool or the deck's `media` status lists `image`. The type's instructions (Making a
   picture) say which tool comes first and how the file is stored with its `provenance`. Their product, people, building or town is
   never generated: ask for a photo.
3. **The starter's pictures** (a river bend from above, sunrise on the water, a jetty with two towels) stay only when the deck is about
   water, travel, summer or the outdoors. In any other deck take `picture` and `pair` out, or fill them.

## The opening words

Begin every prompt with this block, word for word. It is what makes two pictures one set.

> Calm editorial photograph with the clarity of a painting. Soft late sunlight from the upper left, long gentle shadows, fine film grain. Few
> objects, large quiet surfaces. Colours: deep green #387066, clear blue #6aa0f6, warm sand #e9cfa0 and off-white #f3f3f3, with one small
> accent in vermilion #ee6338. No text, no logos, no borders.

## The slots

Both slots are square; the circle cuts the corners off. Ask for `1:1`, at least 1.5 times the box.

| Slide | Box | Prompt after the opening words |
| --- | --- | --- |
| `picture` | 1374 × 1374 at `left:920px;top:-147px`; only its left 1000 px show | "`<subject>` seen from directly above, from the height of a tall tree. Its main line is a large curve that enters at the top and leaves at the bottom. The most interesting thing is a little left of the centre. The right third is plain." |
| `pair`, left | 600 × 600 | "`<subject at one time, or in one state>`, seen from far away at eye level. The horizon is in the lower half, the subject in the middle." |
| `pair`, right | 600 × 600 | "`<the same subject at the other time, or in the other state>`, seen from directly above. A diagonal runs from the left edge to the lower right." |

## A set that belongs together

Make the large one first and place it. Where the tool takes reference pictures, pass that one with every later prompt and add: "Same
light, same grain, same palette as the reference." Where it takes none, repeat the opening words unchanged and name the same time of day.

## Never ask for

Words, numbers or signs in the picture. Real people or anyone's likeness; people are small and seen from above or behind. Brands,
products, a living artist's name. A picture that shows as a fact something that did not happen.

## Before you place one

Open it at full size and look at it inside the circle. Make it again, changing one thing, when a hand, a boat or a building is
wrong; when there are letters in it; when its brightest colour is stronger than the slide's curves; or when its subject is cut by the circle.
Three tries at most, then use another layout. Keep the `<img>` box and its `border-radius` as they are, change only `src`, and write a new `alt`.
