# Review and handover

One question in each pass. After a change, repeat the passes it touches.

## 1. Is it whole?

Every point of the storyboard is there, the opening asks what the end answers, no placeholder is left, and the seconds
shown above the preview are between 50 and 80 (a journey up to 90).

## 2. Is it drawn right?

Look at Stills. `#screen-3` is screen 3 as it ends, just before the next one opens; `#screen-3-1` is the first moment in
its `stills`:

```json
Artifact {"action": "call", "url": "<url>", "name": "snapshot",
          "args": {"width": 640, "height": 1400, "wait_ms": 800, "clicks": ["#show-stills", "#screen-1", "#screen-2", "#screen-3"]}}
```

`clicks` takes ten at most; do the rest in a second call, which starts again with `#show-stills`. In the answer only two
fields matter: `images` (the files: the page before the clicks, then one for each click) and `problems`, which has the
page's errors and what its red box found, each with its `#screen-…`. Skip `outline`, `clickable` and `note`. The first
picture has the toolbar: how long the article is, and in how many steps it opens, about one every 1 to 2 seconds. Look
at every picture at full size:

- no text is cut, touches a line or lies on other text, and the smallest is easy to read;
- nothing is hidden behind what should be behind it, and a moved thing passes through nothing;
- each screen has one large subject, and its words are near what they name;
- a grey area in a still is what the page has not opened yet: nothing belongs there.

Add `stills: [seconds]` to a screen whose middle matters (before a tap, half-way through a process) and look at that
too. `problems` finds text on text only, and only in the stills: where a shape grows or moves near words, look at a
still in the middle of it yourself. Then take one picture of the page as it opens, with `after_ms: 4000`:
`motion.changed` is true, and what shows first is worth staying for. Where the page "stands still" or something comes in
above what is open already, change the times in that screen (`kit.md`, "How the page grows"). Fix all that `problems`
lists.

## 3. Will WeChat keep it?

`Artifact {"action": "call", "url": "<url>", "name": "article"}` answers
`{article: {bytes, characters, pictures, counts, problems}}`. The list should be empty: fix each `error` and each
`warning`. `counts` is only for comparing: `svg: 2` is the drawing and the empty one that pulls the page open, the
others are motions; after a send the draft is read back, and what it lost is reported. `no_cover` stays until the cover
is made (next section). `empty` means the article was not made: read the red box in the preview. An answer `no_browser`
means that this computer has no Chrome, Chromium or Edge: then neither this, nor `snapshot`, nor sending works. Say so,
and check by hand as for an older release.

When it answers `unknown_action`, do what step 6 of the template's Flow says. The preview's own list finds most of the
same things.

## 4. The cover

Draw it with the kit (`cover` in `kit.md`), or make it with your image tool when a picture shows the subject better
(about 900 × 383, no words in it). The drawn one is under **Cover** in the preview; in a window of its own size it fills
the page:

```json
Artifact {"action": "call", "url": "<url>", "name": "snapshot",
          "args": {"width": 900, "height": 383, "wait_ms": 800, "clicks": ["#show-cover"]}}
```

The pictures are in `images`, PNG files under `<root>/_agent/snapshots/`: the first is the page before the press, the
second is the cover. Look at it: the title reads at a third of its size, and nothing in the window is cut in a way that
looks like a mistake. Copy the file to `images/cover.png` in the folder, write `data-cover="images/cover.png"` on the
marked element, and run `article` again. In a wide window the preview then shows it beside the article, with the title
and the digest: what goes to WeChat with it. Once the title or the palette changes, make it again.

## 5. Is it true?

Go through the screens, not the storyboard: each number, name, date, comparison and "the first" against the facts list.
Drawings state things too: proportions, order, directions, how many.

## 6. Does it read well?

Without the source beside you, read all the words aloud in order. Cut what the picture already says. What sounds
translated or like an advertisement is written again.

## Handing over

Say, in a few lines and in the person's language:

- the link, and that the preview plays as on a phone. It also follows the page down as it opens (the last button
  of the playback bar turns that off); in WeChat the reader scrolls by hand, so promise nothing else;
- **every factual claim of the article, as a list with its source, for them to confirm**;
- what you assumed or left out, and whether pictures were made, and how;
- how it gets into WeChat: **Send to** on the Export page (or ask you to send it); or **Copy for WeChat**, then paste
  into the body in the editor, where pictures are lost and the cover is added by hand.

Send only when the person asks for it. `read` the artifact: its `send_targets` are their accounts (none: they add one in
Settings → Send targets first). `call` `send` with `{}` to see the fields and what was sent before, then with
`{"to": "<to>"}`. Title, summary and cover come from the marked element; leave the author and the other fields out
unless the person gave them. Sending writes a **draft**, never a publication: tell them to open the draft's preview on
their phone, since only there WeChat's own playback shows, and that publishing is theirs to do. If the answer has
`notes`, such as `Left out: SVG animate element (2).`, tell them which, and take out what caused it before sending
again.
