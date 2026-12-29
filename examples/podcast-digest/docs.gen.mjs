#!/usr/bin/env node
// The podcast-digest template's example: a 3-tab doc (Highlights + Structured Transcript + People & terms) built from
// ./transcript.md (a fictional episode), made with the docs type's own command line the way an agent following the
// template writes it. The episode's video is ./media/trailer.mp4 and the key frames are taken from it
// (media/render-media.mjs draws and encodes both; all made up for this example). The drawings are
// in ./figures.mjs. OPEN_ARTIFACTS_REPO is a checkout of
// openartifactsai/open-artifacts built with `npm run build -- --only cli` (default: ./platform, as CI checks it out).
// It rewrites ./docs.
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, rmSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { budget, handover, outside, pages, sieves } from './figures.mjs';

const platform = resolve(process.env.OPEN_ARTIFACTS_REPO ?? join(import.meta.dirname, '../../platform'));
const cli = join(platform, 'artifact-types/docs/scripts/cli.mjs');
const destination = join(import.meta.dirname, 'docs');
const scratch = mkdtempSync(join(tmpdir(), 'gallery-podcast-'));
const root = join(scratch, 'digest');
const run = (verb, ...words) =>
  execFileSync(process.execPath, [cli, verb, root, ...words], {
    encoding: 'utf8',
    env: { ...process.env, OPEN_ARTIFACTS_TYPE_SERVER_HOME: join(scratch, 'home'), OPEN_ARTIFACTS_USER: 'Open Artifacts' },
  });

// The video and its key frames go in first; each upload prints `/_blob/<id>` and the markdown names it `blob/<id>`.
const media = join(import.meta.dirname, 'media');
const blob = {};
for (const name of ['trailer.mp4', 'frame-studio.jpg', 'frame-audit.jpg', 'frame-tests.jpg', 'frame-handover.jpg', 'frame-result.jpg'])
  blob[name.replace(/\.\w+$/, '')] = /\/_(blob\/\w+)/.exec(run('upload', join(media, name)))[1];
const video = `![The On-Call Hour, episode 42: trailer](${blob.trailer})`;
// A key frame and its caption; each pair is wrapped into one figure once the tabs are written.
const frame = (name, alt, caption) => `![${alt}](${blob[name]})\n\n${caption}`;
// The opening still, right under the card of both tabs: who is talking, from left to right. It has no figure number.
const people = `<figure>
![Illustration: host and guest at their microphones in the studio](${blob['frame-studio']})
<figcaption>Left to right: Dana Brooks (host) and Priya Raman (guest, Head of SRE). Key frame (0:06); an illustration, as the episode is fictional.</figcaption>
</figure>`;

const highlightsMd = `# How one on-call team cut its pages from 30 a week to 8

${video}

> **Episode:** *The On-Call Hour*, Ep. 42 — “Fewer pages, better sleep” (08:09) · <?oa block date?> · Fictional example\\
> **Speakers:** Host Dana Brooks · Guest Priya Raman (Head of SRE, freight-booking software company)\\
> **Tabs:** Highlights (this tab) · Chaptered conversation in <?oa block transcriptTab?> · Glossary in <?oa block glossaryTab?>

${people}

**Most of the alerts that wake on-call engineers at night need nobody to do anything.** Priya Raman’s team found that out the slow way: they exported three months of pages, 412 of them, and labelled each one by hand. Only 83 had needed a person to act within the hour to protect a customer. The rest had fixed themselves, or could have waited until morning.

<?oa block pagesFigure?>

Raman runs site reliability at a freight-booking software company with about 120 engineers. A year ago her team was paged about 30 times a week, and two engineers had told her on-call was the reason they were thinking of leaving. Two quarters after the changes she describes, it is about 8 pages a week, and about one a week at night. For anyone who carries a pager, or manages people who do, **the useful part is how little of it needed new tools: a rule for what may page, alerts on what customers notice, and a 15-minute meeting every Monday.**

<?oa block impactChart?>

## A page must be urgent, actionable and something a customer would notice

The labelling produced a rule with three tests. A page has to be urgent, meaning it cannot wait until morning; actionable, meaning there is something a person can do; and about something a customer would notice. **An alert that fails any of the three no longer pages. It opens a ticket that someone looks at during working hours.**

<?oa block sievesFigure?>

**Most alerts were demoted rather than deleted**, which answered the team’s main worry, that a slow problem such as a filling disk would go unnoticed. The disk alert now opens a ticket at 85 percent and pages at 97. Some alerts were deleted outright because nobody could say what they were for; one was watching a server the company had switched off two years earlier.

## The person who was woken up decides whether the alert stays

Raman called this the change she would recommend to any team, even one that does nothing else. Every Monday the engineer coming off on-call and the one going on meet for 15 minutes. The outgoing engineer reads out every page from their week, and for each one the two decide whether to keep the alert, fix what caused it, or change the alert. The person who was woken up has the final say: if they say a page should not have woken them, it does not page the next week.

Before, she said, an alert belonged to whoever wrote it, often someone who was not on the rotation at all. With the handover, in her words, **“the cost and the decision sit with the same person.”**[^1] In the first two months of handovers the team changed or removed about sixty alerts.

<?oa block handoverFigure?>

## Alerts moved from causes to what customers feel

The team’s old alerts mostly watched causes: CPU, memory, queue length, a lagging database copy. Raman’s point was that **a cause can look bad while no customer notices, and customers can be hurting while no cause alert fires.** The pages now watch three things customers do, checked from outside every minute: searching for a shipment, booking one, and receiving the booking confirmation.

<?oa block outsideFigure?>

Each has a target. For booking, 99.5 percent of attempts should succeed over a rolling 30 days, which leaves a small allowance for failures, what engineers call an error budget. **The team is paged only when that allowance is being used up fast enough to run out within a few hours**; a short failure in the middle of the night shows up in the morning report instead. The monitoring system already supported this. The slow part, about six weeks of meetings, was agreeing the targets with product managers, who started out asking for 100 percent; Raman said that would have meant a page for every failed request.

<?oa block budgetFigure?>

## The change cost them one missed outage

The team missed one incident because of the changes. An alert on a payment provider’s webhook had been demoted, and **when the provider had an outage on a Saturday a few weeks later, the team learned about it from a customer.** They added a symptom alert on payments confirmed in the last 30 minutes, which Raman said would have caught it. She did not say how the team looks for other gaps of the same kind.

## Also in the episode

Asked about AI, Raman said the team uses a model to draft each incident summary from the chat channel and the timeline, which saves about half an hour per incident, but **stopped using one to decide whether an alert should page, because no one could explain its mistakes.** The team already paid a flat weekly amount for on-call plus time off after a night page; she said that had not fixed anything on its own. Her advice to a small team with no reliability engineers was to **export its pages, label them with the three tests and start the Monday handover**, and leave targets and symptom alerts for later.

---

*Source: The On-Call Hour, episode 42 (fictional), host Dana Brooks, guest Priya Raman. The quotation is word for word; everything else is summarised, not quoted.*

[^1]: At 05:46 in the episode.`;

const transcriptMd = `# Transcript: Fewer pages, better sleep (*The On-Call Hour*, Ep. 42)

${video}

> **Episode:** *The On-Call Hour*, Episode 42 — “Fewer pages, better sleep” (08:09) · <?oa block tdate?> · Fictional gallery example\\
> **Speakers:** Dana Brooks (Host) × Priya Raman (Head of SRE, freight-booking software company)\\
> **Chapters:** 00:00 The 412-page audit · 02:01 The three-test paging rule · 03:15 Symptom alerts & error budgets · 05:05 The Monday handover · 06:05 Trade-offs, AI triage & where small teams start\\
> **Reading note:** Full chaptered speaker transcript cleaned for readability. For value-ordered takeaways, see <?oa block digestTab?>; for bios and terms, see <?oa block glossaryTab?>.

${people}

A year ago, on-call at Priya Raman’s company was something people were scared of. She runs site reliability for about 120 engineers at a freight-booking software company, and her team was being paged around 30 times a week. Two engineers told her it was why they were thinking of leaving. Dana Brooks asks how the team got from there to about eight.

It began with a count: of 412 pages in three months, only 83 had needed anyone to act. From that came a rule with three tests, **urgent, actionable and something a customer would notice**, and a weekly 15-minute handover in which **the person who was woken up decides whether the alert stays**. The alerts themselves moved from what machines report to what customers can do, with an allowance for failure that the team agreed with its product managers over six weeks of meetings. It was not free: one demoted alert let an outage through, and a customer reported it first.

The five chapters below follow the conversation in order, from the audit to Raman’s advice for a team of five, with her numbers and Brooks’s follow-up questions kept.

\`\`\`toc
\`\`\`

## 1. Auditing 412 pages to find out why engineers wanted to quit

*Episode timestamps: 00:00 – 02:01*

**Dana Brooks (Host):** Welcome to *The On-Call Hour*. I’m Dana Brooks. My guest today is Priya Raman, who runs the site reliability team at a freight-booking software company of about 120 engineers. A year ago her team was getting paged around thirty times a week; now it’s about eight. Priya, welcome.

**Priya Raman (Head of SRE):** Thanks for having me. And to be fair, eight is a bad week now—most weeks it’s five or six.

**Dana Brooks:** Let’s start with how bad it was. What did on-call look like a year ago?

**Priya Raman:** Honestly, people were scared of it. You’d get paged three or four times a night, often for something that had fixed itself by the time you opened your laptop. **Two people on the team told me in their one-on-ones that on-call was the reason they were thinking about leaving.** That was the moment I said: okay, this is the top priority, above any project.

**Dana Brooks:** So what did you do first?

**Priya Raman:** We did something very boring. We exported every page from the previous three months—412 of them—into a spreadsheet, and the whole team sat down for two afternoons and labelled each one. For every page we asked: *did a human have to do something, within the hour, to protect a customer?*

**Dana Brooks:** And the answer?

**Priya Raman:** About one in five: 83 of the 412. The rest were things like a disk at 85 percent that would have been fine for another week, a CPU spike during the nightly batch job, or a health check that flapped. Nobody had to do anything. They were information, and **we were delivering information at 3 a.m. by waking people up.**

${frame('frame-audit', '412 pages labelled by hand; 83 needed a human', 'Figure 1. Key frame (0:10): the 412-page audit, one dot per page.')}

## 2. Demoting noisy alerts with the three-test rule

*Episode timestamps: 02:01 – 03:15*

**Dana Brooks:** A lot of teams recognise that, yet it’s scary to delete alerts. What if the disk really does fill up?

**Priya Raman:** That was the main argument against. So we made a rule with three parts: a page has to be urgent (it can’t wait until morning), actionable (there is something a human can do), and customer-visible (about something a customer would notice). **If an alert fails any of the three, it doesn’t page—it becomes a ticket someone looks at during working hours.** The disk alert didn’t disappear; it opens a ticket at 85 percent and pages at 97.

${frame('frame-tests', 'A page must pass all three tests: urgent, actionable, customer-visible', 'Figure 2. Key frame (0:14): the three tests every page now has to pass.')}

**Dana Brooks:** So you didn’t delete them, you demoted them.

**Priya Raman:** Most of them, yes. Some we did delete because nobody could explain what they were for—one was watching a server we’d turned off two years earlier.

**Dana Brooks:** Of course it was.

## 3. Moving from internal causes to customer symptoms and error budgets

*Episode timestamps: 03:15 – 05:05*

**Dana Brooks:** You also changed what you alert on, I think. You mentioned symptoms.

**Priya Raman:** Yes, that was the second big change. Most of our old alerts were about causes: CPU, memory, queue length, one database replica lagging. The problem is that **a cause can be bad without any customer noticing, and customers can be hurting without any of your cause alerts firing.**

So we moved the pages to symptoms. The main ones now are: can customers search for a shipment, can they book one, and are the booking confirmations going out? We check each of those from the outside, every minute.

<?oa block outsideFigure?>

**Dana Brooks:** And how do you decide when a symptom is bad enough to page?

**Priya Raman:** We set a target for each one. For booking, it’s that 99.5 percent of attempts succeed over a rolling 30 days. That leaves a small allowance for failure; people call it an error budget. **We page when we’re using up that allowance fast enough that it would be gone in a few hours.** A short blip at 2 a.m. that costs a tiny bit of the allowance doesn’t wake anyone; it shows up in the morning report.

<?oa block budgetFigure?>

**Dana Brooks:** That sounds like it needs a lot of tooling.

**Priya Raman:** Less than you’d think. Our monitoring system already supported it; we just hadn’t used it. The hard part wasn’t the tooling, it was agreeing on the targets with the product managers. They wanted 100 percent, and we had to explain that **100 percent means we’d page on every single failed request.**

**Dana Brooks:** How long did that take?

**Priya Raman:** About six weeks of meetings for the three main flows.

## 4. The 15-minute Monday handover

*Episode timestamps: 05:05 – 06:05*

${frame('frame-handover', 'The Monday handover: 15 minutes, and the person who was woken up decides', 'Figure 5. Key frame (0:18): the 15-minute Monday handover.')}

**Dana Brooks:** The third change you mentioned before recording was the handover.

**Priya Raman:** This is the one I’d recommend to anyone, even if you do nothing else. Every Monday, the person coming off on-call and the person going on spend fifteen minutes together. The outgoing person reads every page from their week out loud, and for each one they decide: keep it, fix the thing that caused it, or change the alert. And **the person who got woken up has the final say. If they say, this alert shouldn’t have woken me, it doesn’t page next week.**

**Dana Brooks:** The person who suffered gets to decide.

**Priya Raman:** Exactly. Before, alerts were owned by whoever wrote them—often someone not even on the rotation. **Now the cost and the decision sit with the same person.** In the first two months of handovers, we changed or removed about sixty alerts.

## 5. Missed outage, pay, AI triage and where small teams start

*Episode timestamps: 06:05 – 08:09*

**Dana Brooks:** Did anything go wrong? Did you miss an incident because an alert was gone?

**Priya Raman:** Once. We demoted an alert on a payment provider’s webhook, and **a few weeks later the provider had an outage on a Saturday and we found out from a customer.** That was bad. We added a symptom alert for “payments confirmed in the last 30 minutes,” and that would have caught it. But I won’t pretend it was free.

**Dana Brooks:** Where are the numbers now?

**Priya Raman:** **Two quarters later: from around 30 pages a week to around 8.** Night-time pages, between 10 p.m. and 7 a.m., went from about six a week to about one. And the two people who were thinking about leaving are still on the team.

${frame('frame-result', 'Pages per week: 30 before, 8 now', 'Figure 6. Key frame (0:22): two quarters later, from 30 pages a week to 8.')}

**Dana Brooks:** Do you pay people for being on call?

**Priya Raman:** Yes, a flat amount per week, plus time off after a night page. But that was in place before all this, and it didn’t fix anything on its own. And we’re all in one time zone, so handing the nights to an office somewhere else was never an option for us.

**Dana Brooks:** Let me ask about AI, because everyone asks. Are you using a model to triage alerts?

**Priya Raman:** We tried two things. We use a model to write the first draft of the incident summary after the fact, from the chat channel and the timeline. That works well; it saves maybe half an hour per incident. **We also tried letting it decide whether an alert should page someone, and we stopped. When it got it wrong, nobody could explain why**, and the whole point of the handover is that someone can explain why.

**Dana Brooks:** Last question. A small team listening, five engineers, no SRE team. Where do they start?

**Priya Raman:** **Export your pages, label them with the three questions, and start the Monday handover.** You don’t need any new tool for that. The symptom alerts and the targets can come later.

**Dana Brooks:** Priya Raman, thank you.

**Priya Raman:** Thank you.

---

*Source: The On-Call Hour, episode 42 (fictional example for the Open Artifacts gallery), host Dana Brooks, guest Priya Raman. Edited for reading: fillers and repeats are gone, the rest of the conversation is here.*`;

const glossaryMd = `# People & terms

<?oa block chapterMap?>

## Speakers

| Name | Who they are | Role in this episode |
| --- | --- | --- |
| **Dana Brooks** | Host of *The On-Call Hour* | Interviewer; probes practical trade-offs, missed incidents, pay, and AI triage |
| **Priya Raman** | Head of Site Reliability Engineering at a ~120-engineer freight-booking software company | Guest; led the 412-page audit, symptom alerts, and Monday handover changes |

## Terms in plain words

| Term | Plain-language explanation |
| --- | --- |
| **Error budget** | The small share of failures a service is allowed over a rolling window (e.g., 0.5% allowed failure for a 99.5% 30-day target), used to decide when degradation is fast enough to wake a human |
| **Symptom vs. cause alert** | A *cause* alert watches internal health (CPU, disk, queue length); a *symptom* alert watches what customers actually experience (searching, booking, receiving confirmations) |
| **Monday handover** | A 15-minute weekly review where the outgoing on-call engineer reviews every page and holds final veto power over alerts that should not have woken them |
| **Demoting an alert** | Downgrading a noisy wake-up page into a working-hours ticket or morning report rather than deleting visibility altogether |`;

const impactChart = {
  sources: {
    pages: {
      kind: 'data',
      data: [
        { metric: 'Total before', count: 30 },
        { metric: 'Total after', count: 8 },
        { metric: 'Night before', count: 6 },
        { metric: 'Night after', count: 1 },
      ],
    },
  },
  definition: {
    kind: 'chart',
    source: 'pages',
    title: 'Weekly pages fell about three quarters',
    orient: 'horizontal',
    axes: {
      x: [{ type: 'band', column: 'metric' }],
      y: [{ title: 'Pages per week', min: 0, max: 32 }],
    },
    marks: [
      {
        type: 'bar',
        y: 'count',
        labels: [{ kind: 'column', column: 'count', format: { kind: 'number', spec: ',d' } }],
      },
    ],
  },
};

// The episode's chapters on one line, each as long as it runs (8:09 in all), for the People & terms tab.
const CHAPTERS = [
  ['00:00', 0, 'The 412-page', 'audit', '#0f9f8a'],
  ['02:01', 121, 'The three-test', 'paging rule', '#e8961e'],
  ['03:15', 195, 'Symptom alerts', '& error budgets', '#e05d5d'],
  ['05:05', 305, 'The Monday', 'handover', '#7c5cdb'],
  ['06:05', 365, 'Trade-offs, AI', '& small teams', '#2f74d0'],
];
const LENGTH_S = 489;
const mapSvg = (() => {
  const x0 = 28, span = 704, scale = span / LENGTH_S;
  const parts = CHAPTERS.map(([at, s, l1, l2, col], i) => {
    const x = x0 + s * scale;
    const w = ((CHAPTERS[i + 1]?.[1] ?? LENGTH_S) - s) * scale;
    const lx = x0 + i * 142;
    return `  <g data-anchor="ch${i + 1}">
    <rect x="${(x + 1).toFixed(1)}" y="84" width="${(w - 2).toFixed(1)}" height="34" rx="6" fill="${col}"/>
    <text x="${(x + w / 2).toFixed(1)}" y="106" font-size="14" font-weight="700" fill="#ffffff" text-anchor="middle" data-text-id="ch${i + 1}-n">${i + 1}</text>
    <circle cx="${lx + 7}" cy="160" r="7" fill="${col}"/>
    <text x="${lx + 20}" y="165" font-size="14" font-weight="700" fill="#f4f1ea" data-text-id="ch${i + 1}-at">${at}</text>
    <text x="${lx}" y="190" font-size="13.5" fill="#c9cde6">
      <tspan x="${lx}" dy="0" data-text-id="ch${i + 1}-l1">${l1}</tspan>
      <tspan x="${lx}" dy="18" data-text-id="ch${i + 1}-l2">${l2.replace('&', '&amp;')}</tspan>
    </text>
  </g>`;
  });
  const ticks = [0, 120, 240, 360, 480].map((t) => `  <text x="${(x0 + t * scale).toFixed(1)}" y="138" font-size="13" fill="#a4aace" text-anchor="${t ? 'middle' : 'start'}" data-text-id="tick-${t}">${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}</text>`);
  return `<svg viewBox="0 0 760 236" aria-label="The episode's five chapters on a timeline of 8 minutes 9 seconds">
  <rect x="0" y="0" width="760" height="236" rx="14" fill="#141a3d"/>
  <text x="28" y="44" font-size="16" font-weight="700" fill="#ffffff" data-text-id="map-title">Episode map</text>
  <text x="732" y="44" font-size="13" fill="#ffcf7a" text-anchor="end" data-text-id="map-length">8 min 9 s · 5 chapters · 2 speakers</text>
  <rect x="28" y="84" width="704" height="34" rx="6" fill="#262d5c"/>
${parts.join('\n')}
${ticks.join('\n')}
</svg>`;
})();

// Two of them stand in the Transcript too, beside the words they come from: one drawing, two places, each with the
// caption and number of its tab.
const IN_TRANSCRIPT = {
  outsideFigure: 'Figure 3. What the alerts watched before, and what is checked now (03:15–03:52). The gauge readings are indicative.',
  budgetFigure: 'Figure 4. The allowance Raman describes at 03:56. The bar at the top is to scale; the curve only shows the idea.',
};

// The Highlights tab's drawings: block and widget name, the function that draws it, what it shows, its caption.
const DRAWINGS = [
  ['pagesFigure', pages, 'All 412 pages as a counted grid', 'Figure 1. Three months of pages, one square each. Needed means someone had to act within the hour to protect a customer (01:05–02:01).'],
  ['sievesFigure', sieves, 'The three tests as sieves in a pipe', 'Figure 3. The dots are indicative: the episode does not say how many alerts each test stopped. Some alerts were deleted instead (02:08–02:55).'],
  ['handoverFigure', handover, 'The one-way alert beside the weekly handover loop', 'Figure 4. Each page from the past week gets one of three decisions at the handover (05:10–06:05).'],
  ['outsideFigure', outside, 'Cause alerts inside the system, symptom checks outside it', 'Figure 5. What the alerts watched then and now. The gauge readings are indicative (03:15–03:52).'],
  ['budgetFigure', budget, 'The error budget to scale, and how fast it drains', 'Figure 6. The bar at the top is to scale; the curve below only shows the idea (03:56–04:30).'],
];

const birth = {
  name: 'How one on-call team cut its pages from 30 a week to 8',
  doc: {
    markdown: highlightsMd,
    blocks: {
      date: { type: 'date', value: '2026-12-15' },
      transcriptTab: { type: 'mention', ref: 'file/$lid:transcript' },
      glossaryTab: { type: 'mention', ref: 'file/$lid:glossary' },
      impactChart: {
        type: 'embed',
        ref: 'node/$lid:wImpact',
        caption: 'Figure 2. Pages in a week before the changes and two quarters after them. Raman gave all four as approximate (06:40–06:58).',
      },
      ...Object.fromEntries(
        DRAWINGS.map(([key, , , caption]) => [key, { type: 'embed', ref: `node/$lid:${key}`, caption }]),
      ),
    },
  },
  batch: [
    {
      $lid: 'wImpact',
      verb: 'create',
      object: 'node',
      engine: 'widget',
      payload: {
        parent: { object: 'file', id: '$lid:f' },
        description: 'Weekly and night-time pages before vs after',
        visual: impactChart,
      },
    },
    ...DRAWINGS.map(([key, draw, description]) => ({
      $lid: key,
      verb: 'create',
      object: 'node',
      engine: 'widget',
      payload: { parent: { object: 'file', id: '$lid:f' }, description, visual: { svg: draw() } },
    })),
    { $lid: 'transcript', verb: 'create', object: 'file', payload: { name: 'Transcript' } },
    {
      verb: 'create',
      object: 'node',
      payload: {
        parent: { object: 'file', id: '$lid:transcript' },
        markdown: transcriptMd,
        blocks: {
          tdate: { type: 'date', value: '2026-12-15' },
          digestTab: { type: 'mention', ref: 'file/$lid:f' },
          glossaryTab: { type: 'mention', ref: 'file/$lid:glossary' },
          ...Object.fromEntries(
            Object.entries(IN_TRANSCRIPT).map(([key, caption]) => [key, { type: 'embed', ref: `node/$lid:${key}`, caption }]),
          ),
        },
      },
    },
    { $lid: 'glossary', verb: 'create', object: 'file', payload: { name: 'People & terms' } },
    {
      $lid: 'wMap',
      verb: 'create',
      object: 'node',
      engine: 'widget',
      payload: {
        parent: { object: 'file', id: '$lid:glossary' },
        description: 'The episode’s chapters on a timeline',
        visual: { svg: mapSvg },
      },
    },
    {
      verb: 'create',
      object: 'node',
      payload: {
        parent: { object: 'file', id: '$lid:glossary' },
        markdown: glossaryMd,
        blocks: {
          chapterMap: {
            type: 'embed',
            ref: 'node/$lid:wMap',
            caption: 'Figure 1. Where each of the five chapters starts and how long it runs.',
          },
        },
      },
    },
    {
      verb: 'update',
      ref: { object: 'project', id: '$lid:p' },
      payload: {
        kind: 'patch',
        patch: [
          { op: 'set', path: ['tabs', '$lid:f', 'name'], value: 'Highlights' },
          { op: 'set', path: ['display', 'tabsLocation'], value: 'left' },
        ],
      },
    },
  ],
};

// Each key frame and the caption under it become one figure, as the template's reference/visuals-and-media.md says.
function wrapFigures(tab) {
  const outline = run('read', tab);
  const blocks = [...outline.matchAll(/<(\w+) id='([^']+)'[^>]*>(.*)/g)].map(([, tag, id, rest]) => ({ tag, id, rest }));
  const ops = [];
  blocks.forEach((block, i) => {
    const next = blocks[i + 1];
    if (block.tag === 'paragraph' && block.rest.startsWith('<media') && /^Figure \d+\. Key frame/.test(next?.rest ?? ''))
      ops.push({ op: 'wrap', target: { kind: 'blocks', ids: [block.id, next.id] }, in: { type: 'figure' } });
  });
  if (ops.length) run('update', JSON.stringify({ tab, ops }));
  return ops.length;
}

try {
  const made = JSON.parse(run('create', JSON.stringify(birth)));
  const tabs = JSON.parse(run('read')).files.map((file) => file.id);
  console.log('figures:', tabs.map(wrapFigures).join(' + '), 'in', made.created.name);
  process.stdout.write(run('check'));
  rmSync(destination, { recursive: true, force: true });
  cpSync(join(root, 'doc'), join(destination, 'doc'), { recursive: true, filter: (name) => basename(name) !== 'history' });
  if (existsSync(join(root, '_blobs'))) cpSync(join(root, '_blobs'), join(destination, '_blobs'), { recursive: true });
} finally {
  rmSync(scratch, { recursive: true, force: true });
}
