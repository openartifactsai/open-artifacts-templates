# Eight looks

A look is a medium, its light, its colors, its hand, its way of moving and its sound, kept for the whole film. When this
template's `look` names one, use it. On `auto`, choose by the table, then say in one line which and why. Either way the
look is settled here: skip the medium draw in motion's `reference/direction.md`, and keep the rest of its page (large
subject, few things drawn completely, no plain ground over half a frame).

| `look` | Best for | Not for |
| --- | --- | --- |
| `paper` | Waves, layers, weather, sound, the everyday; a warm general audience | Fine mechanical detail |
| `clay` | Bodies, food, machines with a few big parts, children | Grave news, dense data |
| `chalk` | Mathematics, physics, proofs, anything built up step by step | A product, a brand |
| `blueprint` | Engineering, buildings, devices, how it is put together | Feelings, people |
| `print` | Ideas, society, history, a strong contrast of two things | Many categories, real colors |
| `newsroom` | Money, trends, elections, research, whatever rests on numbers | A subject with no numbers |
| `night` | Space, light, networks, electricity, the invisible | Text-heavy scenes, small children |
| `field` | Animals, plants, geography, medicine told calmly, history of places | Software, fast comic pieces |

**Colors.** The first four of each are the film's palette in motion's order (ground, main, second, accent); `second` is
the color of words and passes on the ground. `main` and `accent` are for shapes, and for words only from 60 px up. The
others are extra variables in `base.css`. Shift the hues toward the subject when it has a color of its own (a leaf, a
river), keeping light and dark as they are. A person's own colors replace them.

**Type.** The family goes in `fonts.sans` with its stand-in; headlines 800 or the family's heaviest. Chinese, Japanese
and Korean films leave `fonts` out.

## paper: cut paper

- **Made of** sheets, strips and discs of colored paper, one above another in a shallow box, lit from the upper left.
  Every piece casts a soft shadow whose size says how high it lies, and has a thin light edge on top.
- **Colors** `#CDE4EC #F0532D #14213D #0E9C8C`, paper `#FFF4DC`, gold `#FFC145`, a dark box `#1C2C52` for insides.
- **Type** Gabarito, or `plus-jakarta-sans`. **Moves** by sliding, folding, turning over; nothing fades that could be
  lifted off.
- **Sound** felt piano, sub bass, a page, cloth, one thump.

## clay: soft models

- **Made of** thick rounded forms with a matte surface, small dents and fingerprints of the tool, never of a hand; one
  warm key light, a cool fill, long soft shadows on a seamless floor.
- **Colors** `#F1D3BD #C9502F #3A2430 #1F6E76`, yolk `#F2B84B`, chalk white `#FBEFE4`.
- **Type** Rubik, or `manrope`. **Moves** by squash, roll and settle; weight shows in how long it takes to stop.
- **Sound** muted electric guitar, upright bass, a soft pop, a puff.

## chalk: slate and chalk

- **Made of** strokes with a dry, broken edge on a wiped slate with old smears; filled areas are hatched, not flat.
  Lines draw on in the order a teacher would draw them, with no hand and no stick of chalk in sight.
- **Colors** `#22332E #FFD166 #F5F2E8 #FF9478`, mint `#8ED1C2`, wiped slate `#2C423B`.
- **Type** `shantell-sans` as `display`, Cabin or `manrope` for labels. **Moves** by drawing on and wiping off; what is
  proved stays, dimmed.
- **Sound** felt piano, brushes, a tick for each step.

## blueprint: the drafting table

- **Made of** even fine lines on deep blue, a faint grid, cut-away views with hatching, dimension arrows; only the part
  being explained is filled.
- **Colors** `#123A63 #8FC7F2 #EAF3FA #FFB03A`, deep `#0C2947`, fault `#F2655C`.
- **Type** Sora, or `space-grotesk`; figures in `dm-mono`. **Moves** by assembling along dotted guides, turning in
  steps, sections sliding open.
- **Sound** muted synth pulse, clicks, a latch.

## print: two inks

- **Made of** two flat inks and the third color they make where they overlap, coarse dots for tone, a hair out of
  register, on rough stock. Two ideas are two inks; where they meet is the point.
- **Colors** `#F4EEDC #E2632B #173B57 #13807C`, overlap `#0F4A4C`, pale tone `#E9D9B4`.
- **Type** Epilogue, or `inter-display`. **Moves** by plates sliding over each other, wipes with a straight edge, hard
  cuts.
- **Sound** drums with room, electric bass, a press's thud at the turn.

## newsroom: charts that explain

- **Made of** one large chart or map at a time, drawn with care: few rules, direct labels, the one line that matters
  in color and the rest grey; photographs of nothing, small precise drawings of the things counted.
- **Colors** `#F7F8F5 #2D6A8F #1C1F24 #C23B50`, quiet grey `#C9CDD2`, sand `#E9B44C`.
- **Type** Libre Franklin, or `instrument-sans`. **Moves** by lines growing, the view traveling along an axis,
  everything but one thing stepping back.
- **Sound** piano, low strings, a soft tick per point; silence at the guess.

## night: light in the dark

- **Made of** points, threads and fields of light on a deep ground; glow only from what carries the idea, faint dust for
  depth, no neon outlines around boxes.
- **Colors** `#0B1230 #6EA8FF #EAF0FF #FFB454`, green `#7DE2C8`, dusk `#25305E`.
- **Type** Commissioner, or `manrope`. **Moves** by traveling pulses, slow parallax, focus passing from one light to the
  next.
- **Sound** long pad, sub, a chime for the answer, room to breathe.

## field: the field guide

- **Made of** ink outline and transparent washes that pool at the edges, on cream-green paper; plates with several views
  of one thing at the same scale, a scale bar, leader lines.
- **Colors** `#EDF0E2 #4F7E42 #26352B #C25E1C`, water `#8DB7C4`, straw `#E6C65C`.
- **Type** Spectral, or `fraunces`. **Moves** by washes spreading, a view turning like a specimen, seasons passing over
  one place.
- **Sound** guitar low and slow, birds or a stream as the bed, no drums.

## Writing the kit

Each look needs a small kit of its own, written for this film (motion's `reference/paint.md`, "The kit"): the look's one
way of laying a shape down, used by everything drawn. Write that function first (`W.paper`, `W.lump`, `W.stroke`, …):
shape, fill, edge, light, shadow in one call. When a drawing looks as if it came from another film, it went around that
function.
