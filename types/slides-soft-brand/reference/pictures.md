# Pictures for this deck

The starter's pictures are calm still lifes: soap shaped like pebbles, on plaster and pale stone, in the light of one window on the left. For another brand, change
the things and keep the stillness.

## Who makes them

1. **The person's own photo wins,** always, for their product, their people, their place and their work. Crop it to the box; don't restyle it. In a brand guide this matters more than
   anywhere: a picture that is not theirs must be called a mood picture, on the slide or in your message.
2. Else make one. The type's instructions (Making a picture) say which tool comes first and how a file is stored. In short: an image tool built into your app,
   uploaded with `provenance: {kind: "image", app: true, request: {prompt}}`; else the `media` call when the deck's status lists `image`.
3. Else keep the starter's picture when its things suit the subject, or leave the slide out.

Make the **cover** first. It sets the look: go on when it is right, pass it as a reference to every later picture where the tool takes one, and begin every
prompt with the same opening words either way.

## The opening words

Begin every prompt with this block, word for word.

> Quiet still life photograph in morning light. One window on the left, low warm sun, long soft-edged shadows, and the blurred shadow of a leafy branch on the wall. Smooth plaster, pale
> travertine, linen, matt ceramic; rounded, simple shapes with nothing sharp. Muted colours only: warm off-white #fbf8f3, sand #e6d6c0, olive grey #b9b79c, apricot #e8b985 and dusty
> rose #d9bcae, and at most one small thing in brushed brass. Eye level or a little above, calm composition with a lot of empty wall, shallow depth of field, very fine grain. No people, no
> hands, no flowers in vases, no words, letters or logos.

## The slots

`<subject>` is one concrete thing from the material, named exactly ("a stoneware teapot", not "wellness"). Make the picture about 1.3 times the box, in the nearest
aspect the tool offers; `object-fit:cover` crops the rest.

| Slide | Box | Ask for | Add to the opening words |
| --- | --- | --- | --- |
| `cover` | 850 × 850, cut to a pebble | 1:1 | "`<three of the subject>`, balanced on a round travertine plinth in the middle, a dusty rose plaster arch behind them on the left. The corners hold only wall and floor." |
| `story` | 1920 × 1080, words on its left | 16:9 | "On the right third `<subject>` on a low stone block, a rose plaster column behind it. The left two thirds are bare, evenly lit wall with only the faint branch shadow on it." |
| `pictures` | 536 × 474 each, three | 1:1 or 5:4 | "`<subject>`, alone, in the middle, `<on raked sand, seen from above / hanging in a plaster arch / on three folded cloths>`." One setting each |
| `light` | 1180 × 1180, cut to a pebble, a tenth of it off the slide | 1:1 | "`<subject>` lying in a wide, shallow rose bowl of clear water, seen from above at an angle, rings spreading round it, branch shadows on the water. It fills most of the frame." |
| `range` | 880 × 1080 | 4:5 | "`<three plain packs, unprinted, in olive, rose and apricot>`, two stacked and one standing, on a low stone. Empty wall in the upper third." |

**Cut to a pebble** means an ordinary square picture with the `clip-path` already on the slide, so it needs no transparent background and no cut-out. The outline takes away the
corners and about a tenth of each side: hence "in the middle" and "the corners hold only wall".

## Packs, marks and people

- **Packs come out blank.** Ask for "plain, unprinted", never for the brand's name on them: tools misspell it, and a pack that does not exist is a claim. When the person has
  a pack, use its photo. When a blank one should carry the mark, lay their mark over it on the slide.
- **No portraits.** If the deck needs people, use their own photos in a pebble, with the face in the middle of the square.

## Look before you place it

Open each picture at full size, then on its slide. Make it again, changing one thing in the prompt, when:

- it is brighter or more colourful than the page: name the muted colours again and add "no saturated colour";
- the light comes from the right or from everywhere: repeat "one window on the left, long shadows to the right";
- the branch's shadow, or a shadow's edge, runs right behind the words of `story`: ask for a paler one, higher up;
- something is written on something, or a thing has grown a handle, a lid or a second shadow that makes no sense;
- it could sell any candle. Name the subject's own material, shape or place.

Look at the set side by side as well: the walls should look like walls of one house. Three tries at most for a slot; then use a simpler subject or the starter's picture.

## Never

Real people, or anyone's likeness. Brands, products or characters that belong to someone. "In the style of" a named photographer, artist or shop. The person's own product, pack,
shop or team as you imagine it: ask for their photo.
