# Pictures for this deck

The starter's pictures are fashion portraits in which the model is a thing: one hero, larger than it should be, posing in low sun before a coloured
wall or a sky with heaped clouds. They tell a story about ice cream. For another subject, change the hero and keep the light.

## Who makes them

1. **The person's own photo wins,** always, for their product, their people, their place and their work. Crop it to the box; don't restyle it.
2. Else make one. The type's instructions (Making a picture) say which tool comes first and how a file is stored. In short: an image tool built into your app,
   uploaded with `provenance: {kind: "image", app: true, request: {prompt}}`; else the `media` call when the deck's status lists `image`.
3. Else keep the starter's picture when its things suit the subject, or take the picture out.

Make the **cover** first. It sets the look: go on when it is right, pass it as a reference to every later picture where the tool takes one, and begin every
prompt with the same opening words either way.

## The opening words

Begin every prompt with this block, word for word.

> Surreal editorial still life, photographed like a fashion portrait: one hero object, larger than life, posing. Realistic materials with fine texture, crisp edges, slightly
> stylised simple shapes. Low warm sunlight from the upper left, soft peach light on the lit side, clear shadow on the other. Colours: coral #f0685c, cream #fff3dc, violet #a08cf2,
> deep teal #2f8f98, burnt orange #f26a21 and pistachio #b6c97e. Very fine film grain. Calm, uncluttered, a little absurd. No people, no hands, no words, letters, numbers or logos.

Then add one of three settings, and use each for what it is for:

- **Clouds** (the parts): "Behind it a deep teal sky with a few heaped cumulus clouds, peach on the lit side and dusty rose in the shade, some of them drifting in front of the foot of the object."
- **Wall** (cover, small pictures, close): "Behind it a plain, seamless `<coral / teal / violet / golden yellow>` wall, lit evenly."
- **Blue noon** (`new`'s tall picture, `quote`): "Behind it a dark, clear blue sky with two small wispy clouds, on `<plain sand / matt orange blocks>`."

## The slots

`<subject>` is one concrete thing from the material, named exactly ("a brass watering can", not "growth"). Make the picture about 1.3 times the box, in the nearest
aspect the tool offers; `object-fit:cover` crops the rest.

| Slide | Box | Ask for | Setting, and what to add |
| --- | --- | --- | --- |
| `cover` | 580 × 760 | 3:4 | Wall, coral. "`<subject>` wearing chunky coral sunglasses, filling most of the frame, cropped by its lower edge." The sunglasses are the deck's joke: keep them, or find one that suits the subject better |
| `part-one` | 960 × 1080 | 1:1 or 4:5 | Clouds. "`<subject>` standing tall, slightly right of the middle. The lower left corner holds only cloud." |
| `part-two` | 960 × 1080 | 1:1 or 4:5 | Clouds. "`<subject>` tilted, floating. The lower right corner holds only cloud." |
| `part-three` | 960 × 910 | 1:1 | Clouds. "A stack of `<subject>`s, piled too high, about to lean. The lower left corner holds only cloud." |
| `new` | 430 × 264, 430 × 478, 540 × 764 | 3:2, 1:1, 2:3 | Wall teal, wall violet, blue noon. One new thing in each, whole, with air around it |
| `quote` | 1040 × 760, its foot 64 px below the slide's edge | 4:3 | Blue noon on sand. "`<the vehicle, building or tool of the story>` seen from the front corner, whole, small enough to leave wide sky above it." |
| `team` | 300 × 280 each, three | 1:1 | Wall, a different colour each. See below |
| `close` | 836 × 836, cut to a circle | 1:1 | Wall, coral. "`<subject>`, comically finished: tipped over, empty or melted. Everything stays inside a circle that touches the frame's edges." |

The round button covers a circle of 130 px at the lower inner corner of each part's picture: that is why its prompt asks for cloud there.

## Portraits

**Real people get their own photos,** cropped to head and shoulders with `object-position`. Never generate a likeness of anyone, and say which photos to send when one is
missing. Only for mascots, or a team that wants to be things, repeat one prompt and change the last sentence:

> `<the opening words>` `<subject>` seen from the front with two small glossy black eyes and a slight smile, upright, centred, the top of it well inside the frame. Behind it a plain `<colour>` wall.
> It wears `<one clear trait: a beret, a moustache, round glasses>`.

## Look before you place it

Open each picture at full size, then on its slide. Make it again, changing one thing in the prompt, when:

- the light comes from the right, or is flat: name "low sunlight from the upper left" once more, at the end;
- the sky is pale or the clouds are grey: name the teal and the peach by their hex values;
- there are two heroes, a hand, a person, or a word on something;
- what matters lies under the button, a pill, the star or the circle's edge;
- the wall has nearly the slide's own pastel, so that the picture sinks into the page: walls are strong, pages are pale.

Three tries at most for a slot; then use a simpler subject or the starter's picture.

## Never

Real people, or anyone's likeness. Brands, products or characters that belong to someone. "In the style of" a named photographer, artist or magazine. The person's own product, shop,
team or finished work as you imagine it: ask for their photo.
