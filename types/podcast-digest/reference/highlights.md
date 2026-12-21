# Highlights digest craft

Use this guide when writing the **Highlights Digest** tab (in `digest` mode or as Tab 1 of `both` mode).

## The reader

Unless the person says otherwise, write for a curious, educated reader who follows the episode's field from the
outside: they read the news and use mainstream products, but have not studied the field's internal jargon. Do not
over-explain what they already know, and do not let unexplained insider terms stop them.

If the person names a specific audience (`"for our engineers"`, `"给投资人看"`), adapt which takeaways come first,
which terms need explaining and how deeply mechanics are unpacked. If the person has active personal writing-style rules
or style skills (punctuation, sentence rhythm, tone), let those guide prose style while keeping this template's
attribution, structure and verification intact.

## Picking the highlights

Ask: if the reader could remember only **two to four things** from this episode, which would they be?

- **Strong highlights:** a judgment that runs against common assumptions, first-hand operational detail only someone in
  the room could know, concrete cases/numbers/trade-offs, or a practice the reader can apply.
- **Not highlights** (however long the speakers spent on them): pleasantries, generic truisms, vague hype, or talking
  points already repeated everywhere.
- **Order by reader value, not chronology.** Merge remarks about the same theme scattered across the episode. (The
  companion `Transcript` tab preserves the episode's chronological flow.)
- **Two or three is normal; four is the most.** If every chapter feels equally important, zoom out and identify the
  real spine of the conversation.

## The opening

Two or three tight paragraphs directly beneath the opening metadata card (no heading), about 150–200 English words
(~300–450 Chinese characters; `brief`: ~100 words / ~200 Chinese characters):

- Lead with the **most valuable takeaway** and why it touches the reader's work or thinking. A reader who stops after
  the opening still leaves with the core.
- Enter via a concrete scene, a surprising number, a counter-intuitive judgment, or a tension the reader cares about.
- Connect the core points causally (`because`, `so`, `yet`) rather than listing them like a table of contents.
- Introduce the guest by the specific experience that earns them credibility here (one clause, not a résumé).
- Avoid clichés: never open with `"In this episode..."`, `"本期播客邀请了..."`, empty teasing, or hype.
- **Specificity test:** Swap out the guest's name — if the opening could describe any episode in the genre, rewrite it.

## The sections

One `##` section per highlight, most valuable first:

- **Headings state conclusions**, not vague topics (`"Why abandoning a finished AI browser unlocked Cursor's
  breakthrough"` or `"放弃已完工的 AI 浏览器，才是赢得时间窗口的关键"`, never `"On pivoting"` or `"关于转型"`).
- **Rich narrative paragraphs** (not bullet dumps): state the speaker's conclusion, the evidence/story/numbers behind
  it, and its practical implication. Use a Markdown table or native visual only when structured comparison or data
  genuinely clarifies.
- **Neutral attribution:** Keep speakers distinct (`said`, `argues`, `in her view` / `认为`, `回忆`, `指出`); avoid
  editorializing verbs (`admitted`, `confessed`, `brilliantly argued`).
- **Note gaps neutrally:** When a reader will immediately ask `"how exactly?"` and the conversation did not answer it,
  say so in one neutral sentence (`"He did not specify how they measure..."`). Never fill in gaps from guesswork.
- **Plain language for jargon:** Drop unneeded insider terms; paraphrase minor ones; explain essential terms once,
  when they first appear, in words a reader can picture. (In `deep` / multi-tab docs, collect them in `People & terms`.)
- **Weave visuals purposefully:** Place 1–3 high-impact visuals across the digest (e.g., an establishing video
  screenshot, a native Docs data chart for concrete numbers, an editable SVG diagram for a mental model, or an
  overview AI infographic when enabled) — never decorate every heading mechanically.

## The ending

Stop cleanly when the last highlight lands — no `"In summary"`, no moralizing wrap-up, no `"Hope this helps"`.

- Add **`## Also in the episode`** (`## 节目里还聊到`, 3–4 tight sentences) only if genuinely useful points did not
  warrant a full highlight section.
- End with `---`, the italicized source line, and timed footnotes `[^1]` for direct quotations.

## Length tiers (`depth`)

| `depth` | English words (Chinese chars ≈ 2×) | Holds |
| --- | --- | --- |
| `brief` | 300–600 words (600–1,200 字) | Opening + 2 highlights; concise visuals (0–1); closing sentences only if vital |
| `standard` | 600–1,500 words (1,200–3,000 字) | Opening + 2–3 highlights + 1–3 purposeful visuals + closing sentences |
| `deep` | 1,500–3,000 words (3,000–6,000 字) | Opening + 3–4 deep highlights with full cases/numbers + 2–4 purposeful visuals + closing sentences + **`People & terms` tab** |

Length tracks actual substance, not runtime: a thin episode gets a concise digest regardless of depth (mention this in
one line at handover).

## Avoid

- Retelling the episode chronologically in the Highlights tab (that belongs in the `Transcript` tab).
- Slipping your own opinions, advice, first-person voice, or evaluative adverbs (`remarkably`, `ironically`, `绝妙的是`).
- Opening with a biography or empty praise (`renowned expert`, `顶级大咖`).
- Bullet-list walls in body prose or generic headings (`Part 1`, `Key takeaways`).
- Inventing numbers, titles, or facts absent from the transcript and verified background.

## Final checklist (before handover)

- Does the opening alone deliver the 2–4 things worth keeping and why they matter?
- Do the `##` headings alone tell the episode's conclusions, most valuable first?
- Is every claim accurately attributed to the right speaker, with zero ungrounded opinions?
- Is the **entire** tab (title, metadata, prose, charts, SVG labels, captions, source line, footnotes) in the user's
  preferred `language`?
- Are all quotations short, exact, attributed and timed in footnotes, is the source line present, and does Docs `check`
  pass with zero errors and zero empty/orphaned footnote warnings?
- Have all uploaded screenshots and generated images been visually inspected for quality and relevance?
