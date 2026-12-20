# Styles

Six built-in styles. Each has one name and one set of colours across the three bases, so a diagram keeps its look when
it moves from a whiteboard to a canvas or a page. How a style is written on each base is in that base's reference
(`reference/whiteboard.md`, `reference/design-canvas.md`, `reference/page.md`); the design canvas also shows every style
side by side on its `Styles` page, and the page starter switches between them with `data-style`.

## Picking one

| Style | Looks like | Pick it for |
| --- | --- | --- |
| `clean` | White, soft pastel cards with a coloured edge, numbered steps | Explaining a system to anyone: docs, blog posts, onboarding, interviews. The default. |
| `dark` | Near-black with a faint grid, translucent cards with bright edges, monospace | Engineering decks, READMEs, a dark slide or site, "how it is built" pages. |
| `cloud` | White, vendor-coloured service tiles with captions under them, nested account / region / VPC / subnet boundaries | AWS, GCP or Azure deployments, reviews with a cloud team, anything where the reader thinks in services. |
| `c4` | Blue boxes with a name, a `[type]` line and a sentence; dashed system boundaries | Software architecture in the C4 model: context, container and component views. |
| `sketch` | Hand-drawn lines on paper, bright marker fills | Early design, workshops, "napkin" proposals: it says the design is still open. |
| `mono` | Black and greys, one blue main path | Papers, print, black-and-white documents, anything that will be photocopied. |

`auto`: the material's own world first (a C4 request → `c4`; a deployment made mostly of a cloud's own managed
services → `cloud`; a picture of a whiteboard → `sketch`), then where it will be read (a dark slide or README →
`dark`; print → `mono`), else `clean`. Software you run yourself on a cloud (MySQL and RabbitMQ on EC2, Celery
workers, a cron box) is `clean` with a region boundary: `cloud` has tiles for the vendor's own services only.

## What every style means the same way

- **Colour is the component's category**, never decoration, and the legend names each colour used. Categories:
  `client`, `edge` (gateway, load balancer, CDN, DNS, firewall), `compute` (services, functions, containers),
  `data` (databases, caches, storage), `messaging` (queues, streams, buses), `ai`, `security`, `observability`,
  `external` (third parties, other teams' systems). Use the categories the diagram needs; with more than five, colour
  the five that matter and leave the rest `external` grey.
- **Lines**: solid = a synchronous call; dashed = asynchronous (events, messages, replication, an optional path);
  the accent colour and a heavier line = the main path the diagram is about; a head at both ends only for a genuinely
  two-way channel (a WebSocket). Every arrow's label says what travels along it: `HTTPS`, `gRPC`, `SQL`,
  `order.created`, `nightly batch`. On a canvas or a page a label is 13 px (15 px in `sketch`); on a whiteboard it is
  the board's small text.
- **Steps**: numbered circles (1, 2, 3 …; 2a and 2b for a fork) on the main flow, with the same numbers in a step list
  beside or under the diagram.
- **Boundaries**: a solid outline or a pale panel is a deployment or trust boundary (cloud account, VPC, cluster,
  DMZ, data centre); a dashed outline is a logical group (availability zone, namespace, team, bounded context). People
  and third parties sit outside every boundary; the legend sits outside every boundary too.

## clean

| Token | Value |
| --- | --- |
| background / canvas | `#FFFFFF` / `#F8FAFC` |
| text / body / muted | `#1E293B` / `#334155` / `#64748B` |
| rule | `#CBD5E1` |
| arrow | `#475569`, 1.5 px, filled head |
| group panel | fill `#F8FAFC`, 1 px `#E2E8F0`, label 13 px / 600 in muted |
| boundary | deployment or trust boundary: 1.5 px `#94A3B8`, solid; logical group: 1 px `#94A3B8`, dashed `6 4`; name 13 px / 600 `#475569` |
| step badge | `#1E293B` circle, white numeral |
| card | radius 10, 1.5 px edge in the category colour, fill the category tint |
| type | Inter, Noto Sans SC for Chinese |

| Category | Fill | Edge / icon |
| --- | --- | --- |
| client | `#EFF6FF` | `#3B82F6` |
| edge | `#F5F3FF` | `#8B5CF6` |
| compute | `#FFF7ED` | `#F97316` |
| data | `#ECFDF5` | `#10B981` |
| messaging | `#FDF2F8` | `#EC4899` |
| ai | `#F0FDFA` | `#14B8A6` |
| security | `#FEF2F2` | `#EF4444` |
| observability | `#FEFCE8` | `#CA8A04` |
| external | `#F1F5F9` | `#64748B` |

Main-path accent: `#2563EB`.

## dark

| Token | Value |
| --- | --- |
| background | `#020617`, a 40 px grid of 1 px `#1E293B` lines (thinner lines vanish in a 1× export) |
| card under-layer | `#0F172A`, opaque, under every translucent card so no line shows through it |
| text / muted | `#E2E8F0` / `#94A3B8` |
| arrow | `#64748B`, 1.5 px |
| card | radius 6, 1.5 px edge, no shadow |
| region boundary | `#FBBF24`, dashed `8 4`, fill at 5 % |
| security group | `#FB7185`, dashed `4 4`, no fill |
| cluster boundary | `#326CE5`, solid 1.5 px, fill at 8 % |
| type | JetBrains Mono, Noto Sans SC for Chinese |

| Category | Fill | Edge |
| --- | --- | --- |
| client | `rgba(8,51,68,.4)` | `#22D3EE` |
| edge | `rgba(120,53,15,.3)` | `#FBBF24` |
| compute | `rgba(6,78,59,.4)` | `#34D399` |
| data | `rgba(76,29,149,.4)` | `#A78BFA` |
| messaging | `rgba(124,45,18,.35)` | `#FB923C` |
| ai | `rgba(112,26,117,.35)` | `#E879F9` |
| security | `rgba(136,19,55,.4)` | `#FB7185` |
| observability | `rgba(54,83,20,.4)` | `#A3E635` |
| external | `rgba(30,41,59,.5)` | `#94A3B8` |

Main-path accent: `#22D3EE`; step badges are the accent with `#020617` numerals. On a whiteboard the accent is
`#0E7490`: `#22D3EE` is too faint on a light board, and a dark board lightens `#0E7490` by itself.

## cloud

A component is its service tile (from `reference/icon-catalog.md`) with its name under it, and no box around them. Text
`#232F3E`, arrows `#545B64` 1.5 px with filled heads, step badges `#232F3E`, main-path accent `#0972D3`. Type:
Inter.

| Tile colour | AWS categories |
| --- | --- |
| `#ED7100` | Compute, Containers, Media services |
| `#7AA116` | Storage |
| `#C925D1` | Database |
| `#8C4FFF` | Networking & content delivery, Analytics |
| `#DD344C` | Security, identity & compliance |
| `#E7157B` | Application integration, Management & governance |
| `#01A88D` | AI and machine learning |
| `#232F3E` | General |
| `#7D8998` | Generic resource |

In `cloud`, a tile's colour is its vendor category from this table, not the `category` column of
`reference/icon-catalog.md` (API Gateway and Step Functions are both pink here), and the legend names these vendor
categories. A component with no vendor tile (software you run yourself, a third party) is a `#7D8998` generic tile
with its generic glyph, or the tile of what it runs on with the software named under it; never the tile of a managed
service it is not (no `aws-rds` tile for a MySQL on EC2). An assumed component is its tile and caption inside a dashed
`#7D8998` outline, 1 px, radius 8, with a `?` after its name. People are a `#232F3E` tile with the `user` glyph.

| Boundary | Edge | Fill | Line |
| --- | --- | --- | --- |
| Cloud account (AWS Cloud) | `#232F3E` | none | solid |
| Region | `#00A4A6` | none | dashed |
| Availability Zone | `#00A4A6` | none | dashed, thinner |
| VPC | `#8C4FFF` | none | solid |
| Public subnet | `#7AA116` | `#F2F6E8` | solid |
| Private subnet | `#00A4A6` | `#E6F6F7` | solid |
| Security group | `#DD344C` | none | thin solid |
| Auto Scaling group | `#ED7100` | none | dashed |
| On-premises / generic group | `#7D8998` | none | dashed |

Its name sits at the boundary's top-left, after a small icon where there is one. GCP diagrams use Google's blue
`#4285F4`, red `#EA4335`, yellow `#FBBC04` and green `#34A853`, with pale project and VPC panels; Azure uses
`#0078D4` with light-blue VNets and dashed grey subnets; Kubernetes uses `#326CE5`. The tiles are this template's own
drawings in the vendors' colours, not the vendors' icons: write each service's real name under it.

## c4

| Element | Fill | Text |
| --- | --- | --- |
| Person | `#08427B` | white |
| Software system (in scope) | `#1168BD` | white |
| Container | `#3878C0` | white |
| Component | `#85BBF0` | `#000000` |
| External system / person | `#6E6779` | white |

Container and external are a shade darker than the usual C4 colours, so white text keeps a 4.5:1 contrast.

Every box has three lines: the **name**, a type line in brackets (`[Container: Go, gRPC]`), and one sentence on what
it does. Relationships are `#707070` lines labelled with a verb and the technology: `Reads and writes [SQL/TCP]`.
A system boundary is a `#444444` dashed outline with its name and `[Software System]` at the bottom left. Type: Inter.
Draw one level at a time (context, container or component) and say which in the title.

## sketch

| Token | Value |
| --- | --- |
| paper / ink | `#FFFDF7` / `#1E1E1E`, 2 px lines |
| fills | yellow `#FFEC99`, blue `#A5D8FF`, green `#B2F2BB`, red `#FFC9C9`, violet `#D0BFFF`, orange `#FFD8A8`, cyan `#99E9F2`, lime `#E9FAC8`, grey `#E9ECEF` |
| type | Kalam, with a Kaiti fallback for Chinese (on a canvas and a page; a whiteboard has its own hand) |

Categories take the fills in the order client blue, edge violet, compute orange, data green, messaging yellow,
security red, ai cyan, observability lime, external grey.
Main-path accent: `#1971C2`.

## mono

| Token | Value |
| --- | --- |
| background / ink | `#FFFFFF` / `#111827` |
| fills | `#FFFFFF`, `#F3F4F6`, `#E5E7EB` (the darker, the deeper in the stack) |
| lines | `#111827`, 1.25 px |
| accent | `#2563EB`, only on the one path the diagram is about |
| card | radius 4 |
| type | IBM Plex Sans, Noto Sans SC for Chinese |

Categories are told apart by their icon and a grey level, never by colour: keep the legend to line kinds.
