# The script, the clips, the times

Motion's `reference/voice.md` has the rules for a spoken line, the recording call and the store. This page adds how an
episode's script is written and how its clips set the film's times.

## Writing it

Write a table in your notes, a row a scene, and finish it before you record:

| scene | the line | on the word | the subject does |
| --- | --- | --- | --- |
| flip | So play the exact opposite. Where one squeezes, the other stretches. | opposite | the copy turns over |
| still | Put them together, and the air barely moves. | together | the two strips meet and lie flat |

- **Say it to one person — natively rewritten, never translated.** Short sentences of unequal length. A verb that does
  something. "You" where it is true. When adapting a foreign-language article, paper or talk, grasp the meaning first
  and write every spoken line fresh in the target language's natural spoken cadence, never calqued from source syntax.
- **One new thing a line.** If a line has "which" and "because" in it, it is two lines.
- **Plain word first, term second,** and the term only if the viewer will meet it again.
- **Numbers the ear can hold:** one a line, rounded as the source allows, with what it is compared to. "About a third"
  is heard; "33.7%" is read.
- **The word the picture waits for** stands late in its sentence, and is said whole in that line.
- **Pauses are gaps between lines,** never dots, never a request to the voice: 0.6 s or more after a question or before
  a reveal.
- **What is shown is not said.** "As you can see here" goes, and so does any line that only describes the picture.
- **`text` is what is read, `say` is what is spoken.** The caption keeps "2.4 GHz"; `say` spells it as it sounds.
  Chinese: go through every line for characters with two readings, by motion's `reference/voice.md` §1, before recording.

Then cut a tenth. Read aloud in your head at the language's pace; a line past 8 seconds becomes two scenes or loses
words. A caption holds 76 characters with spaces; a longer line is cut in the middle by length, not by sense ("…hears
the noise, a" / "chip flips it…"). Chinese is not cut but wraps onto a second row, inside a word if it falls so: 30 characters with
their marks, 18 in a tall film. So write a longer sentence as two lines from the start, two scenes or two lines of one
scene, each with its own clip and half a second between them.

**Kinds of line that never survive:** "It turns out that", "But here's the thing", "Let's dive in", "In other words",
"game-changer", a rhetorical question the next line doesn't answer, a list of three where one would do.

## Recording

- **The voice speaks the film's language.** Look at the source's `voices` and their `languages` (the `media` call with
  no `kind`). When the person's own choice doesn't speak it, name one that does, and say so at the end.
- **First line first.** Record it alone, divide its words or characters by its seconds, and do the budget's sum again
  (`reference/tellings.md`). Cut the script to it now: a line changed after recording is a line recorded twice.
- **Then all the others in one call,** with the same voice.

In film order, `timestamps: "prefer"`, the film's `language`. Where the source takes
`instructions`, one manner for the whole film, as a situation: "a calm, curious guide talking to one person across a
workbench, unhurried". Keep the returned voice's name for later lines.

- **Check the lengths, since you can't listen.** Divide each line's words (or characters) by its seconds. A clip far
  from the others' pace (half or double) was likely cut short, repeated or read digit by digit: record that line again,
  once, with a clearer `say`.
- **A line under `failed`,** or the source stops part-way: go on with the clips you have only if you can finish with
  the same voice. Otherwise the whole film goes out as captions, and the close says why.
- Changing a line later: that line alone, the same voice, then its row in the word table and its scene's length.

## From clips to scenes

One batch, before anything is drawn (a document that is there already, `film/meta` from the create call among them,
needs its `if_match`):

1. an `assets` document a clip, `vo-<its line's id>`;
2. `modules/narration.js`, written out line by line with plain values, as motion's `reference/voice.md` §4 shows. Never build it
   from a list in code: the page moves and re-records only lines it can read;
3. `modules/shared-2-voice.js`, the **word table** (below);
4. `modules/scenes.json` with each scene's true `dur`: the clip's seconds **+ 1.1** (0.3 before the voice, 0.8 after),
   **+ 1 to 2** more where the picture needs silence to land (the reveal, a guess), and 3 to 4 for the silent last
   scene.

```js
// modules/shared-2-voice.js: what the voice says in each scene, how long the clip is, and when it says what
window.W ||= {};
W.voice = {
  flip: { text: 'So play the exact opposite. Where one squeezes, the other stretches.', dur: 3.87,
    words: [['So', 0.11], ['play', 0.32], ['the', 0.55], ['exact', 0.68], ['opposite', 1.05], ['Where', 1.78]] },
  still: { text: 'Put them together, and the air barely moves.', dur: 2.46 },
  still2: { text: 'That is the quiet you hear.', at: 3.2, dur: 1.9 },
};
```

- `words` comes from the recording: each word and the second it starts, in the clip. The recording's own list
  (`[{text, start, end}, …]`) may be pasted as it came. All of the words, or only some: the tools fill in between.
- **No word times from the source?** Motion then lands no picture on a word; here you still do. The best substitute is
  the pauses: where you can read the clip's samples, each silence of 0.1 s or more ends at a word you know (the start of
  the line, the word after a comma or a full stop). Put those few in `words`. With nothing to go by, leave `words` out:
  the tools spread the line over the clip by its letters and its punctuation. On real clips the guess is about 0.2 s
  off, half a second at worst, and later still when a voice opens with a breath of silence, as some do. So give the
  action 0.6 s or more, put the word it waits for right after a comma or a full stop, and keep hard hits and their
  sounds for the start of a line. Where the status has a `transcript` source that gives word times, one call a clip gets
  the true ones.
- **A second line in the same scene** has an id of its own and `at`, the second of the scene it starts: `W.at('still2',
  'quiet')`. In `narration.js` it stands at `T.still + 3.2`.
- `text` is the caption's text, letter for letter. The table and `narration.js` change together.

## Captions with no voice

The same table and the same `narration.js`, with no `audio` and no `words`. `dur` is the line's reading time at the
language's calm pace and at least 1.2 s. When a voice comes later: record all the lines, add `audio`, put the clips'
seconds in both files, set each scene's `dur` again as above. The scenes follow by themselves, because they ask
`W.at` when a word is said.
