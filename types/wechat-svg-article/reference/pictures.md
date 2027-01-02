# Pictures

Use one when the real look is the point (the product, the work, the place) or when a drawing would need hundreds of
shapes. A diagram, a figure or a process is better drawn.

## Files

- PNG or JPEG in the page's folder (`images/…`), named by relative path; what `media` made keeps its `/_blob/<id>`
  address. Never an outside address.
- A frame that fills most of the width: about 560 px wide, 1080 for a single large picture. JPEG at quality 75 to 85.
- Nothing is converted or made smaller when sending: another format, or a file over 1 MB, stops the send. Check what an
  image tool gave you, and turn it into a JPEG of the size above. At most 1 MB a file. Aim at 20 to 60 KB a frame and 4
  MB for the whole article: readers are on mobile data.
- Fill a transparent or uneven background with the screen's exact ground colour before saving, so no edge shows.

## Pictures that move

`frames(files, {x, y, w, h, at, step, mode, hold})` lays the pictures over one another and shows them in turn.

- `'once'` plays and stops on the last: something opens, fills, grows. Six to twelve frames, `step` 0.15 to 0.5.
- `'loop'` starts again after `hold` seconds: something that keeps working. Eight to sixteen frames, `step` 0.12 to 0.2,
  the last leading back into the first.
- All frames of one set have the same size, crop, light and viewpoint. One cut differently makes the thing jump.
- To let readers choose, put a closed state in `tap`'s cover and the sequence under it.

## Making them

- **Your own image tool first**, saved into the folder; else the page's `media` call; else none (see Choices in
  `SKILL.md`).
- Write one description of subject, view, light and palette with its hex colours, and use it word for word in every
  prompt. Ask for no text in the picture: words are drawn by the kit.
- For a sequence, make the first picture, then each next one from it as a reference, changing one thing. When the set
  does not hold together after one retry, use a single picture and move the drawing around it.
- Look at each at full size. A picture that shows a real product or place wrongly is a false statement: leave it out.
- Generated pictures are said to be generated, at handover, and in the article's small print when a reader could take
  one for a photograph.

Pictures do not survive **Copy for WeChat**: they arrive only through Send. Say that at handover.
