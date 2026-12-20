# Layouts

Eight built-in layouts. Pick one by the **shape of the content**, not its topic: a cloud deployment whose point is how
a request travels is a `pipeline`, not a `nested`. Each layout below says what it is for, what it is not for, its
limits, and its skeleton. The exact numbers for each base (board units, canvas pixels, page grid cells) are in
`reference/whiteboard.md`, `reference/design.md` and `reference/page.md`; the design canvas shows all eight on its
`Layouts` page, and `reference/page.md` gives each as markup for the page starter.

Over a layout's limits, split the diagram: an overview plus one diagram per part (a whiteboard page, an artboard or a
page section each), linked by name.

## Choosing

| The content is… | Layout |
| --- | --- |
| tiers a request passes down through (clients → edge → services → data) | `layered` |
| stages in order, each feeding the next | `pipeline` |
| one thing everything else talks to | `hub` |
| where things run: accounts, regions, networks, clusters | `nested` |
| producers and consumers that only meet through a bus | `event` |
| devices and links of a network | `network` |
| who calls whom, in time order | `sequence` |
| two or more versions of the same system | `compare` |

`kind` input → first choice: `cloud` → `nested`; `microservices` → `layered`, or `event` when a broker is central;
`data` → `pipeline`; `ai` → `hub` (an agent and its tools) or `pipeline` (retrieval and generation);
`network` → `network`; `kubernetes` → `nested`; `flow` → `sequence`, or `pipeline` when no reply matters.

## Common grid

Work on a grid and place everything by arithmetic, never by eye: cards in a row share a centre line, cards in a column
share a centre line, and every arrow runs straight between facing edges or bends at most twice, through gaps, never
across a card. Gaps between cards are at least half a card's width where an arrow runs, and wider where the arrow has
a label. The title goes top-left with a one-line subtitle saying what the diagram shows; the legend and the step list
go outside every boundary (bottom or right).

## 1. `layered`

- **For**: N-tier web apps, platform overviews, "what talks to what" for a product.
- **Not for**: strict order of steps (use `pipeline`), deployments (use `nested`).
- **Limits**: 3–6 bands, at most 6 cards a band.
- **Skeleton**: full-width horizontal bands from top to bottom: `Clients`, `Edge`, `Services`, `Data`, then
  `External` (or put external systems in a narrow column on the right). The band's name sits in a rail on the left.
  Cards in a band are evenly spaced on its centre line. Arrows go down between bands; one band never skips the next
  unless that is the point.

## 2. `pipeline`

- **For**: data pipelines, CI/CD, ML training and serving, a request's path through a system, ETL.
- **Not for**: systems where things call back and forth (use `sequence` or `layered`).
- **Limits**: 3–7 stages (3–5 on a whiteboard, where a longer row gets too wide); past that, wrap to a second row
  that starts again from the left, and number the steps.
- **Skeleton**: columns from left to right, one per stage, the stage's name above its column; a stage may hold up to
  three cards stacked. Each hop between stages is one arrow with its number and what moves. Stores and side services
  hang below the stage that uses them.

## 3. `hub`

- **For**: an API gateway and its services, an event bus and its subscribers, an LLM agent and its tools and stores,
  a system-context diagram (the system in the middle, its users and neighbours around).
- **Not for**: chains of more than two hops.
- **Limits**: at most 8 spokes; more, group them into categories first.
- **Skeleton**: the hub in the middle, larger than the rest; spokes on the eight points of a 3 × 3 grid around it
  (top row, middle left and right, bottom row). Callers above or on the left, what the hub calls below or on the
  right. Every spoke is one arrow to the hub, labelled.

## 4. `nested`

- **For**: cloud deployments (account ⊃ region ⊃ VPC ⊃ availability zone ⊃ subnet), Kubernetes (cluster ⊃ namespace ⊃
  workloads), on-premises racks and sites.
- **Not for**: explaining the logic of a request (draw it as a `pipeline` on top of the deployment instead).
- **Limits**: at most 4 levels of boundary visible at once, not counting availability-zone columns (account ⊃
  region ⊃ VPC ⊃ subnet, with the zones as columns, is fine); at most 6 cards inside the innermost boundary.
- **Skeleton**: the outermost boundary fills the diagram. Global edge services (DNS, CDN, WAF) and users sit outside
  the VPC, on the left or top. Two availability zones are two equal columns; subnets are rows across them (public on
  top, private application in the middle, private data at the bottom), so a replica sits level with its primary.
  Each boundary's name sits at its top-left with its icon. Leave room between a boundary's edge and what it holds.

## 5. `event`

- **For**: microservices joined by Kafka, SNS/SQS, Pub/Sub, EventBridge; event sourcing; CQRS.
- **Not for**: request/response systems (use `layered`).
- **Limits**: at most 5 producers and 6 consumers; at most 6 topics.
- **Skeleton**: producers in a row on top, a full-width bus band across the middle with its topics as pills on it,
  consumers in a row below, each with its own store under it. Arrows into the bus and out of it are dashed (they are
  asynchronous) and labelled with the topic.

## 6. `network`

- **For**: office, campus and data-centre networks, DMZs, VPN links, home labs.
- **Not for**: application architecture (services and their calls).
- **Limits**: at most 5 tiers deep and 8 devices a tier; group identical endpoints ("24 × desks").
- **Skeleton**: a tree from top to bottom: Internet / ISP → edge router → firewall → core switch → distribution →
  access switches → endpoints. The DMZ is a shaded zone branching off the firewall to the side; remote sites connect
  by a dashed VPN line with a lock. Zones (DMZ, server, user, guest VLANs) are shaded panels. Every link is labelled
  with what matters: interface, speed, VLAN or subnet (`10.0.20.0/24`). Thick lines for uplinks and trunks.

## 7. `sequence`

- **For**: OAuth and other sign-in flows, checkout and payment, anything where the order of calls and replies is the
  point.
- **Not for**: an overview of a whole system.
- **Limits**: at most 6 participants and 14 messages; split longer flows into phases.
- **Skeleton**: participants as cards across the top, left to right in the order they first act, each with a dashed
  lifeline straight down. Messages are horizontal arrows from lifeline to lifeline, top to bottom in time order, each
  numbered and labelled; replies are dashed. A note or a shaded band marks a phase ("Token exchange").

## 8. `compare`

- **For**: current vs proposed, before vs after a migration, the evolution of a system in stages, option A vs B.
- **Not for**: comparing two unrelated systems (draw two diagrams).
- **Limits**: 2–4 panels; each panel follows the limits of the layout it uses.
- **Skeleton**: equal panels side by side (stages: left to right in time order), each titled, all drawn on the same
  skeleton so the same component sits in the same place in every panel. What a panel adds is in the accent colour (in
  `sketch`, the green fill);
  what it removes is dashed and faded; what stays the same is plain. A one-line verdict under each panel says what
  changed and why.
