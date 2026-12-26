# Pictures for the ovals

Two kinds are used. An **object picture** shows one bright thing in the air before a plain wall, and is cut to a tilted oval. A **poster** fills a slide
and leaves room for a line of type. The petals are not pictures to generate: use the ones the deck comes with.

## Who makes them

The person's own photograph comes first, always: a dancer, a player, a product, in one of the ovals. Choose one with movement and a plain background, and crop it so that
the head or the main thing lies in the middle of the oval.

For new ones, the type's instructions (Making a picture) say which tool comes first and how a file is stored. In short: an image tool built into your app,
uploaded with `provenance: {kind: "image", app: true, request: {prompt}}`; else the `media` call; else a petal in the picture's place.

Never write a title, a label or a number into a prompt: words are text on the slide.

## The opening words

Begin every prompt with this block, word for word.

> Studio picture of one real object caught in mid-air, as in a playful advertising photograph. A single hard key light from the upper left throws one crisp, soft-edged
> shadow to the lower right onto a plain matte wall close behind. Clean, slightly toy-like shapes with a satin finish. Few saturated colours: coral #e4806a,
> pink #ef8fb0, lilac #d9a0e0, lemon #f7e94a, blue #3f5fea, cream #fbf5e4. Fine film grain. Nothing else in the picture, no floor line, no text.

With the person's brand colours, put their hex values in place of these; keep one light and one dark among them.

Then one sentence for the wall. Take another colour on each slide:

- pale aqua `#a9d8d6`, for a cream slide;
- strong blue `#4766ee`, for a cream slide;
- soft pink `#f3b8c8`, for a cream or a blue slide;
- cream `#f7ecd2`, for a blue slide, or beside another picture.

## The slots

Make the picture square (or in the nearest aspect to the box) and about 1200 px or more on a side. The oval cuts the upper left and lower right corners deeply, so nothing
that matters may lie there.

| Where | Box | Continue the prompt with |
| --- | --- | --- |
| `skate` | 1200 × 1230, `oval`, over the right edge | "`<subject>`, tilted as if it had just jumped, filling two thirds of the picture, its long side running from the upper left to the lower right." |
| `ball` | 1160 × 1210, `oval`, over the left edge | "`<subject>`, round or compact, a little below the centre, close to the camera." |
| `pictures`, left | 960 × 780, `lean`, over the left edge | "`<subject>`, long and moving, entering at the lower left and leaving at the upper right." |
| `pictures`, right | 960 × 780, `lean` | "`<subject>`, whole, centred, with an even margin, tilted up to the right." |
| `poster` | 1920 × 1080, full | A poster: below. |

`<subject>` is one concrete thing from the material with one or two of its details: "a yellow swimming cap with a white stripe", "a tin robot with one arm up", "a pair of drumsticks
crossing". Not an idea ("teamwork"), and not a scene.

**A poster:** after the opening words,

> The same `<subject>` seen `<five to eleven>` times along one path, as in a photograph with a flashing light: it enters at the upper left, bounces across the picture and
> leaves at the lower right, each time a little lower, its colour changing from coral through pink and lilac to lemon. Wall and floor in one strong blue #4766ee without an
> edge between them. The upper right third is empty.

## One set

- Make the picture for `skate` first; it sets the light. Give it as the reference for the others where the tool takes one: "the same studio, light and finish, another object".
- One finish for all: either photographs or satin toy shapes. A drawing next to them looks lost.
- The coloured walls do the changing. The light never moves.

## Look before you place it

Open each at full size, then in its oval. Make it again, changing one thing in the prompt, when:

- the oval cuts off what makes the thing recognisable;
- there are two shadows, or one that falls to the left;
- the wall has a gradient, a corner or a texture; it should be one flat colour with one shadow;
- parts are missing or doubled: count wheels, legs, strings, fingers of a glove;
- there are letters, a logo or a brand's typical stripes on it.

Three tries at most for a slot; then use a petal or a simpler thing.

## Never

Real people or their likeness, dancers and crowds included: for people, ask for a photograph. The products, mascots or logos of a company other than the person's own, and the person's
own product only from their photograph. "In the style of" a named artist or photographer. A picture that shows something as a fact, such as a finished building, that is not one.
