# Review: one question per pass

Read this when every block is written. Each pass asks one question of the whole doc. Go in this order: a drawing is not
worth polishing before its number is right, and wording is not worth polishing before the facts stand. Fix what a pass
finds before starting the next one.

## Pass 1. Is it whole? (the machine answers)

1. **`check`**: no error and no warning, empty and orphaned footnotes included. No `pending` block is left.
2. **`coverage`** on the Transcript tab, against the source text:

   `Artifact {action: "call", url, name: "coverage", args: {tab: "<tab name or id>", source:
   "<root>/_agent/episode/source.txt", skip: ["31:58-34:30"]}}`

   It answers `kept`, `said` and their `ratio` for the whole and per chapter, and flags chapters:

   | `flag` | Do |
   | --- | --- |
   | `thin` | Read those minutes of the source again beside the chapter. List what is missing (a question, an objection, an example, a number, a step of the argument) and write it back in place. Never pad: words that say nothing raise the ratio and lower the transcript. |
   | `thinner` | The same, for a chapter much shorter than its neighbours. It may be rightly short (small talk, repetition): then leave it. |
   | `fuller` | Longer than what was said. Look for something added in a speaker's name. |
   | `open` | It is still to be written. |

   The number finds a chapter that cannot hold what was said. It does not say that a chapter is good. When the source
   had no times, only the whole is measured: compare chapter by chapter yourself.
3. **People and slides**: the opening still is right under the card, in the Highlights and in the Transcript, whenever
   the video shows the people. Every substantive slide of the inventory is in the Transcript tab.
4. **Numbers and links**: figures count up in reading order in each tab, each chapter's time and jump link agree.

5. **Properties** (`read` without a `call`): the episode's title and address are there with every other detail the source
   gives, `summary` and `tags` too, and `cover` is a picture of the first tab. Skip this where an
   older Open Artifacts refused them.

An Open Artifacts from before `coverage` answers `unknown_action`. Then compare by hand: the length of each chapter
against the length of the same minutes in the source. In a fair edit, English into Chinese comes to about 1.1 to 1.6
characters a word, and the same language keeps at least 60% of the words.

## Pass 2. Is it drawn right? (look at every picture)

Look at each figure on its own: the widget's own picture (`read` with `engine: "widget"`, `payload: {"kind":
"screenshot"}`) or the uploaded frame, then the open page, whose fonts may differ.

- Text: nothing clipped, nothing touching a line, an edge or another label. The bottom line of text has air under it.
- With all its text deleted, does it still show what is compared, where it breaks or which way it goes?
- No two drawings with one geometry in the doc. A drawing placed in both tabs is one drawing.
- A frame: eyes open, no fade, no half-built slide, no sponsor.
- The opening still: everyone who speaks is in it, large enough to know again, and the caption has the right name on
  the right side.
- Its caption says what the picture does not, in the doc's language, with its time.

## Pass 3. Is it true? (beside the source)

Go through the Highlights and every figure with `source.txt` open at the times they rest on. Do not check them against
your own transcript: a mistake there would pass.

- Every number, date, count and name. Every quotation, word for word, or marked as translated.
- Who said it. In a panel, who disagreed.
- How sure they were: "ought to" is not "already does", and a hope is not a result.
- A figure and the paragraph beside it say the same thing. If not, the source decides.
- What came from a search stays in the narration or in `People & terms`, never in a speaker's mouth.

## Pass 4. Does it read well? (without the source)

Now put the source away and read what the reader gets: each tab as Markdown (`read` with `kind: "markdown"`), from its
first line to its last. If you can hand this to a helper that has not seen the source, do: it stumbles where a reader
would. Give it the person's writing rules and these questions, and have it list places with a suggested wording, not
edit.

- **Does any sentence still sound translated?** The source's word order, a noun pile, a coined compound, an idiom taken
  literally, a job title rendered word by word. Say the thought aloud and write it that way.
- **Whose words are they?** Each speaker sounds like a person speaking, not like a report.
- **The person's own writing rules**, in every word: headings, captions, speaker labels, card lines, footnotes and
  drawings included. Search for the marks and words they do not want.
- **One name, one spelling, one term** in all tabs and drawings, as in `notes.md`.
- **The openings agree with what follows**: each says what its tab holds, and none promises something that is not there.
- Three or more parallel items are a list. No paragraph is a wall.
- A term is explained where it first appears, once.

Fix the places one by one. Afterwards compare the changed sentences with the source again: no fact, number, name or
degree of certainty moved.

## Pass 5. Can it be skimmed? (headings and bold only)

Last of the reading passes, because rewording a sentence often loses its bold. `export` each tab (`format: "markdown"`,
`tab`, `out: "<root>/_agent/episode/<tab>.md"`) and list nothing but its headings and its bold,
labels with a colon left out:

`grep -oE '^#+ .*|\*\*[^*]+\*\*(:|：)?' <tab>.md | grep -vE '\*\*(:|：)$|(:|：)\*\*$'`

Read that list from top to bottom as a reader who will not open the rest:

- **Does it say what the episode says?** Under each heading the bold gives what its passage comes to. A heading with
  nothing under it, or a long stretch without bold: go back to the passage and mark its point. Leave it bare only when it
  is small talk.
- **Does each line stand alone?** Widen a lone term, name, number or half sentence to the whole thought. Read in a row, a
  "he" goes to whoever the line before was about: when that is somebody else, start the bold at the name or mark another
  sentence.
- **Is it what was said?** The hedge and the "not" are inside.
- **Is it still selective?** `SKILL.md` says how many, and `highlights.md` for a section of the Highlights. Of two lines
  with one point, keep the better; the sentence a heading was taken from may stay. A story needs only the line it leads
  to. Keep the ones you would read out to a friend.

Mark and unmark with `format` ops, many in one `update`; the words stay as they are:
`{"op": "format", "target": {"kind": "find", "text": "<the exact words>"}, "add": [{"type": "bold"}]}` (`remove` takes it
off). The words of a `find` stand once in the tab: take more of them when they do not.

## Pass 6. The machine again

`check` once more, and `coverage` when the transcript changed. Look at every figure you redrew.

## What to look at again after a change

| Changed | Look again at |
| --- | --- |
| A name, term or speaker | Every tab, drawing, caption and footnote that has it |
| A passage of the transcript | The highlight and the drawing that rest on it, and the passage's own bold |
| A highlight | The Highlights opening, then the Transcript's opening, then the titles |
| The chapters | The jump links, the contents, times in captions and footnotes |
| The title, the cover or opening still, a guest's name, what the episode comes to | The doc's properties (`doc-shape.md`) |
| A figure added or taken out | The numbers after it, in each tab, and the text that names them |
