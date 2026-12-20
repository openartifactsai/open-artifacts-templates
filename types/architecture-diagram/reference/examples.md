# Common diagrams

Recipes for the diagrams people ask for most. Each gives the components such a system usually has, the layout and
style that suit it, and the flow worth numbering. They are a checklist, not content: draw only what the person's
material shows, and name things as it names them. A component the recipe lists but the material does not mention
stays out (or goes in as a question, see SKILL.md, What you do not know).

## Three-tier web app on a cloud (`cloud` style, `nested` layout)

- **Components**: users (outside); DNS (Route 53 / Cloud DNS / Azure DNS) and CDN with WAF at the edge, outside the
  VPC; in the VPC across two availability zones: a load balancer in the public subnets, app servers (EC2 in an Auto
  Scaling group, or containers on ECS/EKS) in private app subnets, the database primary in one AZ and its standby in
  the other in private data subnets; NAT gateway in a public subnet; object storage for static files and uploads;
  secrets / KMS; monitoring and logs.
- **Number**: 1 DNS lookup → 2 CDN serves static files → 3 the load balancer → 4 an app server → 5 the cache, then
  the database → replication to the standby (dashed).
- **Watch**: the standby sits level with the primary; replication is dashed; only the load balancer and NAT are in
  public subnets.

## Microservices with an event bus (`clean` style, `event` or `layered` layout)

- **Components**: web and mobile clients; API gateway (auth at the edge); services, each owning its database
  (orders, payments, inventory, shipping, notifications); a broker (Kafka, RabbitMQ, SNS/SQS, Pub/Sub) with named
  topics; a cache; search; observability (logs, metrics, traces).
- **Number**: 1 the client calls the gateway → 2 the orders service writes its order → 3 it publishes
  `order.created` → 4a payments and 4b inventory consume it → 5 notifications tell the customer.
- **Watch**: synchronous calls solid, events dashed with the topic as the label; no service reads another's database.

## Data pipeline (`clean` or `dark`, `pipeline` layout)

- **Stages**: sources (app databases via CDC, event streams, SaaS APIs, files) → ingest (Kafka / Kinesis / Pub/Sub,
  batch loaders) → store raw (data lake, object storage) → transform (Spark, dbt, Flink; batch or streaming) →
  serve (warehouse, feature store, search) → use (BI dashboards, ML training, reverse ETL).
- **Number**: one number per stage boundary; say the cadence on each arrow (`streaming`, `hourly`, `nightly`).
- **Watch**: orchestration (Airflow, Dagster) and data quality sit above or below the stages they drive, joined by
  dashed lines, not in the main row.

## RAG and LLM agents (`dark` or `clean`, `pipeline` for retrieval, `hub` for an agent)

- **Retrieval-augmented generation**: offline row: documents → loader → chunker → embedding model → vector store;
  online row: user → app / API → embed the question → vector search (top-k) → rerank → prompt with context → LLM →
  answer with citations; guardrails before and after the model; a cache; tracing and evaluation.
- **Agent**: the agent (an LLM with a loop) in the middle; around it: the user or calling app, the model provider,
  tools (search, code execution, internal APIs over MCP), memory (short-term in the context, long-term in a vector or
  key-value store), and a planner / task queue for long work; human approval where a tool has side effects.
- **Number**: the online path; draw the offline indexing row with dashed lines and its own numbers (A, B, C).

## Chat product with an LLM (`dark` or `clean`, an entry chain above a `hub`)

- **Parts**: web or mobile client; API gateway (the one way in, rate limits); identity / auth; the conversation
  service that runs each turn (the hub); input and output moderation; the model: a hosted API, or an inference cluster
  on GPUs; memory: recent turns kept by the conversation service, long-term memory in a vector store; conversation
  history in a database; usage metering and tracing.
- **Connections**: client → gateway (HTTPS), gateway → auth (check the token), gateway → conversation service; the
  service → moderation (the user's message), → memory (top-k), → the model (the prompt); the model streams tokens back
  to the service, which checks the output and streams it to the client over SSE or a WebSocket through the gateway.
  The streamed reply is a second arrow back, beside the request.
- **Number**: the request and the streamed answer; writing new memories after the answer is asynchronous, with its
  own letter (A).

## Video platform (`cloud` or `clean`, `pipeline` in a region boundary)

- **Parts**: creator app; upload API that signs upload URLs; object storage for originals; a workflow that starts on
  each upload; transcoding into several bitrates and a streaming format (HLS / DASH); a moderation check; storage for
  the renditions; the CDN, outside the region; the player; video metadata; recommendations; playback events into a
  stream, a data lake and analytics.
- **Connections**: the creator uploads straight to storage with the signed URL; storage → workflow (event) →
  transcode and moderate (often in parallel: 4a, 4b) → renditions; CDN ← renditions (origin pull); viewer ← CDN;
  viewer → recommendations → metadata; viewer → playback events → analytics → recommendations (batch).
- **Number**: upload to playback; the analytics loop is dashed, with its own letters.

## Kubernetes deployment (`cloud` or `dark`, `nested` layout)

- **Components**: users → DNS → cloud load balancer → ingress controller; cluster ⊃ namespaces (`prod`, `staging`
  or per team) ⊃ deployments with their pods and services, HPA; stateful workloads (StatefulSet + PVC) or managed
  databases outside the cluster; config maps and secrets; container registry and CI/CD outside, pushing images;
  observability stack.
- **Watch**: show replicas as a stack ("× 3"), not one card each; external managed services outside the cluster
  boundary.

## Network topology (`mono` or `clean`, `network` layout)

- **Components**: ISP / Internet; edge router; firewall (or a pair, active/standby); DMZ with the public web server,
  reverse proxy and mail relay; core switch; distribution / access switches per floor; Wi-Fi access points; server
  VLAN (file server, NAS, directory, backups); user, guest and IoT VLANs; VPN to a branch or to remote staff.
- **Label**: subnets and VLAN ids on zones, speeds on uplinks, interface names where the reader will configure them.
- **Watch**: group identical endpoints ("40 × laptops"); guest traffic goes to the Internet and nowhere else, so its
  only line runs up to the firewall.

## CI/CD (`clean` or `dark`, `pipeline` layout)

- **Stages**: commit (git host) → build (CI runner) → test (unit, integration) → package (image to the registry) →
  deploy to staging → checks / approval → deploy to production (blue-green or canary) → monitor and roll back.
- **Watch**: the gate (approval, failing check) is a decision drawn on the arrow, and the rollback path runs back
  dashed along the outside.

## OAuth sign-in (`clean` or `c4`, `sequence` layout)

- **Participants**: user's browser, the app (client), the authorization server, the resource API.
- **Messages**: 1 open app → 2 redirect to authorize (with PKCE challenge) → 3 sign in and consent → 4 redirect back
  with a code → 5 exchange the code (+ verifier) for tokens → 6 tokens → 7 call the API with the access token →
  8 the API checks the token → 9 data. Replies dashed.
- **Watch**: secrets (client secret, refresh token) never travel through the browser; say so on the arrow that
  would carry them.
