# Pictures for this deck

Six pictures in four layouts, all square-cornered and edge to edge in a cell of the frame. They look like stills from one quiet film: a low
sun or one lamp, long shadows, a lot of plain surface, film grain, and in each one a single small thing in the deck's orange.

## Which picture

1. **The person's own photo** always comes first. Crop it to the cell; if it is much colder or more colourful than the rest, give the `<img>`
   `filter:sepia(0.25) saturate(0.8) contrast(1.05)`, the same on every photo.
2. **A generated one,** when your app has an image tool or the deck's `media` status lists `image`. The type's instructions (Making a
   picture) say which tool comes first and how the file is stored with its `provenance`. Their product, people, building or town is
   never generated: ask for a photo.
3. **The starter's pictures** (a radio mast at dusk, a pier, a studio window, a headland, a boat from above, a stairwell) stay only when the
   deck is about the sea, a coast or a radio station. In any other deck replace them all, or leave the four layouts out.

## The opening words

Begin every prompt with this block, word for word. It is what makes six pictures one film.

> Still from a quiet documentary film, 35 mm, natural colour, visible fine grain. One light only, low and warm, amber #e9c49a to orange; shadows
> are soft brown-black, never blue. Muted colours: khaki grey #d7d2bd, dull teal #4d6a69, brown #51453a. Exactly one small object in signal orange
> #f06932. Large plain surfaces, little detail, calm. No text, no logos, no borders.

## The slots

| Slide | Box | Ask for | Prompt after the opening words |
| --- | --- | --- | --- |
| `about` | 840 × 984 | `6:7`, or `4:5` | "`<The one thing the deck is about, a building, machine or tree>` from below against a wide evening sky. It stands right of the middle and reaches three quarters up. The upper left is empty sky." |
| `picture` | 1824 × 800 | `16:7`, or `21:9` | "`<A place>` in one long view, the horizon at half the height. A strong line (`<a pier, a road, a wall>`) leads in from the lower left and ends near the middle. The light source is right of the middle. One small figure, seen from behind, wears the orange." |
| `scenes`, first | 608 × 432 | `4:3` | "`<The tool or the desk where the work is done>`, close, in front of a window that is out of focus." |
| `scenes`, second | 608 × 432 | `4:3` | "`<The outside of the place>`, seen from a hill, small in a wide landscape; a path leads to it." |
| `scenes`, third | 608 × 432 | `4:3` | "`<The people it serves, shown by an object they use>`, from straight above, on one plain surface." |
| `story` | 840 × 984 | `6:7`, or `4:5` | "Inside `<the building>`: `<stairs, a corridor, a workshop>` in deep shadow, crossed by long bars of light from a window that is not in the picture. No people." |

Render at 1.5 times the box, at least at its size.

## A set that belongs together

Make `picture` first and place it. Where the tool takes reference pictures, pass that one with every later prompt and add: "Same
film, same light, same grain, same palette as the reference." Where it takes none, repeat the opening words unchanged and name the same hour.

The three in `scenes` differ in distance: one close, one far, one from above. Three views from the same height look like a mistake.

## Never ask for

Words, numbers or signs in the picture. Real people or anyone's likeness; people are small and seen from behind. Brands, products, a living
artist's or director's name. A picture that shows as a fact something that did not happen: a deck about a real event uses real photos.

## Before you place one

Open it at full size. Make it again, changing one thing, when a hand, a railing or a stair is wrong; when there are letters in it; when there
is a second strong colour; or when it is so dark that the thin frame disappears at its edge. Three tries at most, then use another layout.
Keep the `<img>` box as it is, change only `src`, and write a new `alt`.
