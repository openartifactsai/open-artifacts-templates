# Icon catalog

212 icons in six groups: generic (96), network (17), aws (50), gcp (16), azure (20), k8s (13), 12 of them boundary badges. Ids are
lower case; every group but `generic` is the id's prefix (`aws-s3`, `network-router`). Every icon is an original drawing
made for this template, not a vendor's official icon; AWS, Google Cloud, Azure and Kubernetes names are trademarks of
their owners and only say which service a tile stands for. An icon says what a component is: its name still goes in
words beside it.

## Glyphs and tiles

- **Glyph** (generic, network): a one-colour line drawing on a 24 × 24 grid, stroke 1.75 with round ends, in
  `currentColor`. It sits in a component's card at 20–28 px on a canvas or a page (32 on a whiteboard), in the
  style's colour for the icon's category (clean and dark: the category's stroke colour; mono and sketch: the ink; c4:
  white on the box).
- **Tile** (aws, gcp, azure, k8s): a 48 × 48 badge, a glyph drawn white on the provider's family colour: AWS rounded
  square, Google Cloud hexagon (blue compute and AI, green storage and databases, yellow analytics and messaging with a
  dark glyph, red networking), Azure rounded square `#0078D4`, Kubernetes heptagon `#326CE5`. Tiles are for the
  `cloud` style: the tile, its name under it, no box. In every other style draw the service as a card with the glyph in
  its row's glyph column and write the product's full name (Amazon S3, not S3).
- **Boundary badge** (Boundary badges, below): a 48 × 48 square with corners of radius 4 in a boundary's edge colour,
  white mark: AWS Cloud, account, Region, VPC, subnets, data center; a Google Cloud project; an Azure subscription,
  resource group or VNet; a Kubernetes cluster.

Category colours in the clean style (the other styles map the same categories to their own colours):

| category | for | clean stroke on fill |
| --- | --- | --- |
| client | people and their devices | `#3B82F6` on `#EFF6FF` |
| edge | gateways, load balancers, CDN, DNS, firewalls, network gear | `#8B5CF6` on `#F5F3FF` |
| compute | services, functions, containers, jobs | `#F97316` on `#FFF7ED` |
| data | databases, caches, storage, analytics | `#10B981` on `#ECFDF5` |
| messaging | queues, streams, buses, notifications | `#EC4899` on `#FDF2F8` |
| ai | models, agents, vectors, GPUs | `#14B8A6` on `#F0FDFA` |
| security | identity, keys, secrets, protection | `#EF4444` on `#FEF2F2` |
| observability | logs, metrics, traces, alerts | `#CA8A04` on `#FEFCE8` |
| external | the internet, third parties, outside systems | `#64748B` on `#F1F5F9` |

## Placing an icon

- **Whiteboard**: the whiteboard never draws a person, so `user` and `users` are left out of its files; a person or a
  team is a block, `"kind": "person"`. Read `reference/icons/<group>.json` (only the groups you need); each entry is
  `{name, category, w, h, alt, src}`. Write it as `{"type": "image", "x", "y", "w", "h", "by": "agent", "style":
  "plain", "alt", "src"}`, sized to fit (a glyph 32 in a card, a tile 48), with `alt` in the diagram's language. A
  glyph draws in `currentColor`, which the board paints with its ink: to colour it by category, replace every
  `currentColor` in its `src` with `%23` and the hex digits (`reference/whiteboard.md`). Tiles keep their colours.
- **Design**: the canvas's `Elements.dc.html` artboard holds each icon as an inline `<svg data-icon="<id>">`, one
  per line. The file is large: take only the icons you need, `grep -E 'data-icon="(user|aws-s3)"'
  <root>/project/Elements.dc.html` (PowerShell: `Select-String -Path <root>\project\Elements.dc.html -Pattern
  'data-icon="(user|aws-s3)"' | ForEach-Object { $_.Line.Trim() }`). Copy each into your artboard, then set its
  `width` and `height`, and for a glyph the `color` in its `style` (`reference/design-canvas.md`, Icons).
- **Page**: the page starter loads `icons.svg`; draw an icon with `<svg class="icon"><use href="#<id>"/></svg>`.
  A glyph takes the CSS `color`; a tile keeps its own.
- **Boundary badges**, cloud style only: a badge sits at 20–24 px at the boundary's top-left corner, the boundary's
  name right of it.

## In the cloud style

- **Tile colours** are the vendor categories of `reference/styles.md` (cloud), and the tiles here are drawn in them.
  The `category` column below is what a component is in the other styles; it is not a tile's colour, and a cloud
  legend names the vendor categories instead.
- **A person**: no vendor tile draws one. Draw the `user` glyph (`users` for a group) white on a `#232F3E` tile
  of the AWS shape. On the design canvas, with the `user` glyph's inner markup in the `<g>`:

  ```html
  <svg width="48" height="48" viewBox="0 0 48 48" aria-hidden="true" style="flex: none"><rect x="2" y="2" width="44" height="44" rx="8" fill="#232F3E"/><g transform="translate(10 10) scale(1.16667)" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" style="color: #FFFFFF"><circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c.6-3.9 3.7-6.5 7.5-6.5s6.9 2.6 7.5 6.5"/></g></svg>
  ```

  On a whiteboard a person is a `person` block, never a tile.
- **A component with no tile of its own** (software you run yourself, a third party): the same tile in `#7D8998` with
  the glyph of what it is (`database` for a MySQL on EC2, `third-party` for a SaaS API), its name under it.

## When nothing fits

No icon here for a component: take the generic glyph of the same kind (a transcoder `film`, a live channel
`video`, a feature store `database`, a rules engine `workflow`) and write the real name beside it. In `cloud`, put
that glyph on a tile in the colour of the service's vendor category (the markup above, its `fill` changed; on a
whiteboard, the glyph's image coloured as `reference/whiteboard.md` says). Never draw or paste a vendor's own icon
or logo, and never borrow the tile of a different service.

## Generic (96)

Line glyphs for component cards in any style. `user` and `users` are the only people: never on a whiteboard.

| id | name | category | keywords |
| --- | --- | --- | --- |
| `user` | User | client | person, customer, actor, 用户 |
| `users` | Users | client | people, team, customers, 用户群 |
| `browser` | Web browser | client | web app, SPA, frontend, 浏览器, 网页 |
| `mobile` | Mobile app | client | phone, iOS, Android, 手机, 移动端 |
| `desktop` | Desktop app | client | PC, monitor, computer, 桌面端, 电脑 |
| `video-player` | Video player | client | play, playback, streaming, VOD, HLS, DASH, 播放器, 播放, 视频播放 |
| `window` | Embedded window | client | iframe, embed, frame, browser window, widget, panel, 窗口, 内嵌页面, 嵌入 |
| `server` | Server | compute | service, host, backend, app server, 服务器, 服务 |
| `vm` | Virtual machine | compute | VM, instance, EC2, 虚拟机, 云主机 |
| `container` | Container | compute | Docker, image, task, 容器 |
| `function` | Function | compute | serverless, lambda, FaaS, 函数, 无服务器 |
| `worker` | Worker | compute | background job, consumer, daemon, 后台任务, 工作进程 |
| `cron` | Cron job | compute | scheduled job, timer, recurring, 定时任务 |
| `batch` | Batch job | compute | batch, jobs, bulk, 批处理 |
| `film` | Video processing | compute | transcode, encode, film, frames, media pipeline, clapper, 转码, 视频处理, 剪辑 |
| `workload` | Workload | compute | pod, task, unit, package, 工作负载 |
| `rollout` | Rolling deployment | compute | deployment, release, rollout, replicas, 部署, 滚动发布 |
| `stateful` | Stateful workload | data | StatefulSet, stateful service, replica set, 有状态服务 |
| `cluster` | Container cluster | compute | Kubernetes, orchestration, node pool, 集群 |
| `autoscale` | Autoscaling | compute | scale out, HPA, auto scaling group, 弹性伸缩, 扩缩容 |
| `workflow` | Workflow | compute | state machine, orchestration, saga, DAG, 工作流, 编排 |
| `scheduler` | Scheduler | compute | calendar, planner, timetable, 调度, 日程 |
| `ci-cd` | CI/CD pipeline | compute | build, deploy, DevOps, GitHub Actions, 持续集成, 持续交付 |
| `iac` | Infrastructure as code | compute | Terraform, CloudFormation, Pulumi, IaC, 基础设施即代码 |
| `feature-flag` | Feature flag | compute | toggle, experiment, A/B test, 功能开关, 灰度 |
| `plugin` | Plugin | compute | extension, add-on, module, integration, marketplace, 插件, 扩展, 扩展程序 |
| `group` | Logical group | compute | namespace, boundary, tenant, module, 命名空间, 分组 |
| `load-balancer` | Load balancer | edge | LB, ALB, NLB, traffic distribution, 负载均衡 |
| `api-gateway` | API gateway | edge | gateway, API, BFF, ingress, 网关 |
| `ingress` | Ingress | edge | entry point, inbound traffic, route in, 入口, 流量入口 |
| `cdn` | CDN | edge | content delivery, edge cache, PoP, 内容分发 |
| `dns` | DNS | edge | domain, name resolution, Route 53, 域名解析 |
| `firewall` | Firewall | edge | network firewall, security group, ACL, 防火墙 |
| `private-network` | Private network | edge | VPC, VNet, private cloud, isolated network, 私有网络 |
| `proxy` | Proxy | edge | reverse proxy, Nginx, Envoy, sidecar, 代理, 反向代理 |
| `service-discovery` | Service discovery | edge | service registry, Consul, Eureka, etcd, Nacos, 服务注册, 服务发现 |
| `rate-limiter` | Rate limiter | edge | throttle, quota, token bucket, leaky bucket, 限流, 流控 |
| `waf` | Web application firewall | security | WAF, bot protection, OWASP, Web 防火墙 |
| `vpn` | VPN | security | tunnel, private link, site-to-site, 专线, 隧道 |
| `identity` | Identity provider | security | IdP, SSO, OAuth, OIDC, auth, 身份认证, 登录 |
| `key` | Key | security | secret, KMS, API key, encryption key, 密钥 |
| `certificate` | Certificate | security | TLS, SSL, PKI, mTLS, 证书 |
| `shield` | Shield | security | protection, DDoS, compliance, policy, 防护, 安全 |
| `lock` | Lock | security | encryption, private, access control, auth, 加密, 权限 |
| `database` | Database | data | SQL, RDBMS, Postgres, MySQL, 数据库 |
| `nosql` | Document database | data | NoSQL, MongoDB, document store, JSON, 文档数据库 |
| `key-value` | Key-value store | data | KV, DynamoDB, wide column, 键值存储 |
| `cache` | Cache | data | Redis, Memcached, in-memory, 缓存 |
| `object-storage` | Object storage | data | bucket, blob, S3, 对象存储 |
| `file-storage` | File storage | data | NFS, shared files, file system, 文件存储 |
| `volume` | Block volume | data | disk, EBS, persistent volume, PVC, 磁盘, 存储卷 |
| `warehouse` | Data warehouse | data | OLAP, BigQuery, Snowflake, Redshift, 数据仓库 |
| `data-lake` | Data lake | data | lakehouse, raw data, Parquet, 数据湖 |
| `db-cluster` | Database cluster | data | replicas, primary and replica, distributed SQL, Aurora, 数据库集群, 主从 |
| `search` | Search index | data | search, Elasticsearch, OpenSearch, full-text, 搜索 |
| `query` | Query engine | data | SQL, Athena, Presto, Trino, ad hoc query, 查询 |
| `graph-db` | Graph database | data | Neo4j, knowledge graph, relationships, 图数据库 |
| `time-series` | Time-series database | data | TSDB, InfluxDB, Prometheus, 时序数据库 |
| `pipeline` | Data pipeline | data | ETL, ELT, transform, Dataflow, Glue, 数据管道 |
| `analytics` | Analytics | data | BI, reporting, insights, 分析, 报表 |
| `document` | Document | data | file, report, PDF, content, 文档 |
| `video` | Video | data | video file, clip, recording, live video, media asset, camera, 视频, 录像, 视频文件 |
| `registry` | Artifact registry | data | container registry, packages, npm, Docker Hub, ECR, 镜像仓库, 制品库 |
| `config` | Configuration | data | settings, config store, parameters, ConfigMap, 配置 |
| `ledger` | Ledger | data | accounting, double-entry, journal, audit log, 账本, 总账, 记账 |
| `wallet` | Wallet | data | balance, account, funds, digital wallet, 钱包, 余额, 资金 |
| `queue` | Message queue | messaging | queue, SQS, RabbitMQ, jobs, 消息队列 |
| `topic` | Pub/sub topic | messaging | topic, pub/sub, channel, fan-out, SNS, 主题, 发布订阅 |
| `stream` | Event stream | messaging | Kafka, Kinesis, log, streaming, 流, 流处理 |
| `event-bus` | Event bus | messaging | events, EventBridge, broker, router, 事件总线 |
| `webhook` | Webhook | messaging | hook, callback, HTTP hook, event hook, integration, 回调, 钩子 |
| `email` | Email | messaging | mail, SMTP, SES, SendGrid, 邮件 |
| `notification` | Notification | messaging | push, alert, SMS, bell, 通知, 推送 |
| `inbox` | Inbox | messaging | mailbox, message box, notification inbox, unread, outbox, 收件箱, 消息箱, 站内信 |
| `logs` | Logs | observability | logging, log store, Loki, ELK, 日志 |
| `metrics` | Metrics | observability | monitoring, Prometheus, CloudWatch, 指标, 监控 |
| `tracing` | Tracing | observability | distributed tracing, spans, OpenTelemetry, Jaeger, 链路追踪 |
| `alert` | Alert | observability | alarm, incident, on-call, PagerDuty, 告警 |
| `dashboard` | Dashboard | observability | Grafana, panels, console, 仪表盘, 看板 |
| `llm` | LLM | ai | large language model, GPT, Claude, generative AI, 大模型 |
| `agent` | AI agent | ai | bot, assistant, orchestrator, copilot, 智能体, 机器人 |
| `tool` | Tool | ai | function calling, MCP, plugin, integration, 工具 |
| `vector-db` | Vector database | ai | embeddings store, pgvector, Pinecone, similarity search, 向量数据库 |
| `embeddings` | Embeddings | ai | vectors, embedding model, semantic, 向量化, 嵌入 |
| `model` | ML model | ai | neural network, inference, training, classifier, 模型, 机器学习 |
| `gpu` | GPU | ai | accelerator, CUDA, training cluster, 显卡, 算力 |
| `notebook` | Notebook | ai | Jupyter, data science, experiment, 笔记本 |
| `vision` | Image recognition | ai | computer vision, image analysis, video analysis, content moderation, OCR, face detection, 图像识别, 内容审核, 视觉 |
| `recommendation` | Recommendations | ai | recommender, personalization, ranking, feed, for you, 推荐, 个性化, 推荐系统 |
| `cloud` | Cloud | external | cloud provider, hosted, public cloud, AWS Cloud, 云 |
| `building` | Building | external | office, on-premises, data center, branch, site, 机房, 办公室 |
| `folder` | Folder | external | project, account, workspace, organizational unit, 项目, 账号 |
| `internet` | Internet | external | web, public network, WAN, 互联网, 公网 |
| `third-party` | Third-party service | external | SaaS, external API, vendor, 第三方服务 |
| `payment` | Payment provider | external | Stripe, card, billing, checkout, 支付 |
| `git` | Git repository | external | GitHub, GitLab, source code, repo, 代码仓库 |

## Network (17)

Devices for network topology diagrams.

| id | name | category | keywords |
| --- | --- | --- | --- |
| `network-router` | Router | edge | routing, gateway, edge router, 路由器 |
| `network-switch` | Switch | edge | L2 switch, access switch, Ethernet, 交换机 |
| `network-l3-switch` | Layer 3 switch | edge | core switch, multilayer switch, 三层交换机, 核心交换机 |
| `network-wireless-ap` | Wireless access point | edge | Wi-Fi, WLAN, AP, 无线接入点, 无线 |
| `network-server-rack` | Server rack | compute | rack, data center, cabinet, 机柜, 机房 |
| `network-workstation` | Workstation | client | PC, desktop computer, terminal, 工作站, 台式机 |
| `network-laptop` | Laptop | client | notebook computer, employee device, 笔记本电脑 |
| `network-phone` | IP phone | client | VoIP, desk phone, telephone, 电话, IP 电话 |
| `network-printer` | Printer | client | print server, MFP, 打印机 |
| `network-nas` | NAS | data | network storage, file server, SAN, 网络存储 |
| `network-modem` | Modem | edge | ONT, broadband, cable modem, ISP link, 光猫, 调制解调器 |
| `network-iot` | IoT device | client | sensor, embedded, edge device, 物联网, 传感器 |
| `network-camera` | IP camera | client | CCTV, surveillance, webcam, 摄像头, 监控摄像头 |
| `network-vpn-gateway` | VPN gateway | security | IPsec, site-to-site VPN, remote access, VPN 网关 |
| `network-ids` | Intrusion detection | security | IDS, IPS, threat detection, 入侵检测 |
| `network-patch-panel` | Patch panel | edge | cabling, ports, structured cabling, 配线架 |
| `network-satellite` | Satellite link | external | satellite, dish, uplink, ground station, 卫星 |

## AWS (43 + 7 boundary badges)

Rounded-square tiles in AWS family colours.

| id | name | category | glyph | keywords |
| --- | --- | --- | --- | --- |
| `aws-ec2` | Amazon EC2 | compute | `vm` | virtual server, instance, 云服务器 |
| `aws-lambda` | AWS Lambda | compute | `function` | serverless function, 函数计算 |
| `aws-ecs` | Amazon ECS | compute | `container` | containers, tasks, 容器服务 |
| `aws-eks` | Amazon EKS | compute | `cluster` | Kubernetes, k8s cluster |
| `aws-fargate` | AWS Fargate | compute | `workload` | serverless containers |
| `aws-mediaconvert` | AWS Elemental MediaConvert | compute | `film` | transcoding, video encoding, VOD, media services, 转码 |
| `aws-mediapackage` | AWS Elemental MediaPackage | compute | `video-player` | HLS, DASH, packaging, origin, media services, 视频打包 |
| `aws-ivs` | Amazon IVS | compute | `video` | Interactive Video Service, live streaming, low latency, RTMP, media services, 直播 |
| `aws-s3` | Amazon S3 | data | `object-storage` | bucket, object storage, 对象存储 |
| `aws-efs` | Amazon EFS | data | `file-storage` | NFS, file system |
| `aws-rds` | Amazon RDS | data | `database` | Postgres, MySQL, relational |
| `aws-aurora` | Amazon Aurora | data | `db-cluster` | Postgres, MySQL, cluster |
| `aws-dynamodb` | Amazon DynamoDB | data | `key-value` | NoSQL, key-value |
| `aws-elasticache` | Amazon ElastiCache | data | `cache` | Redis, Valkey, Memcached, 缓存 |
| `aws-redshift` | Amazon Redshift | data | `warehouse` | data warehouse, 数仓 |
| `aws-sqs` | Amazon SQS | messaging | `queue` | queue, 消息队列 |
| `aws-sns` | Amazon SNS | messaging | `notification` | pub/sub, fan-out, push |
| `aws-eventbridge` | Amazon EventBridge | messaging | `event-bus` | event bus, scheduler |
| `aws-kinesis` | Amazon Kinesis | messaging | `stream` | data streams, Firehose |
| `aws-step-functions` | AWS Step Functions | compute | `workflow` | state machine, workflow |
| `aws-api-gateway` | Amazon API Gateway | edge | `api-gateway` | REST API, HTTP API, WebSocket |
| `aws-cloudfront` | Amazon CloudFront | edge | `cdn` | CDN, edge |
| `aws-route53` | Amazon Route 53 | edge | `dns` | DNS, domain |
| `aws-elb` | Elastic Load Balancing | edge | `load-balancer` | ALB, NLB, load balancer |
| `aws-nat-gateway` | NAT gateway | edge | `network-router` | VPC, outbound, NAT |
| `aws-igw` | Internet gateway | edge | `internet` | IGW, VPC, public internet, 互联网网关 |
| `aws-transit-gateway` | AWS Transit Gateway | edge | `network-l3-switch` | TGW, hub, multi-VPC, 中转网关 |
| `aws-vpc-endpoint` | VPC Endpoint / PrivateLink | edge | `ingress` | PrivateLink, gateway endpoint, interface endpoint, 私网端点 |
| `aws-direct-connect` | AWS Direct Connect | edge | `proxy` | DX, dedicated link, on-premises, 专线 |
| `aws-vpn` | AWS VPN | edge | `vpn` | VGW, virtual private gateway, site-to-site VPN, client VPN, VPN 网关 |
| `aws-vpc-peering` | VPC Peering | edge | `network-switch` | peering, VPC interconnect, 对等连接 |
| `aws-iam` | AWS IAM | security | `identity` | roles, policies, permissions, 权限 |
| `aws-cognito` | Amazon Cognito | security | `lock` | user pool, sign-in, OAuth |
| `aws-waf` | AWS WAF | security | `waf` | web application firewall |
| `aws-kms` | AWS KMS | security | `key` | encryption keys, 密钥管理 |
| `aws-cloudwatch` | Amazon CloudWatch | observability | `metrics` | monitoring, logs, alarms, 监控 |
| `aws-bedrock` | Amazon Bedrock | ai | `llm` | foundation models, LLM, 大模型 |
| `aws-sagemaker` | Amazon SageMaker | ai | `model` | ML, training, inference |
| `aws-rekognition` | Amazon Rekognition | ai | `vision` | image analysis, video analysis, content moderation, face detection, 图像识别, 内容审核 |
| `aws-personalize` | Amazon Personalize | ai | `recommendation` | recommendations, personalization, ranking, 推荐, 个性化推荐 |
| `aws-glue` | AWS Glue | data | `pipeline` | ETL, data catalog |
| `aws-athena` | Amazon Athena | data | `query` | SQL on S3, query |
| `aws-opensearch` | Amazon OpenSearch Service | data | `search` | Elasticsearch, search, logs |

## Google Cloud (15 + 1 boundary badge)

Hexagon tiles in Google blue, green, yellow and red by service family.

| id | name | category | glyph | keywords |
| --- | --- | --- | --- | --- |
| `gcp-compute-engine` | Compute Engine | compute | `vm` | GCE, VM |
| `gcp-cloud-run` | Cloud Run | compute | `container` | serverless containers |
| `gcp-gke` | Google Kubernetes Engine | compute | `cluster` | GKE, Kubernetes |
| `gcp-cloud-functions` | Cloud Functions | compute | `function` | serverless, Cloud Run functions |
| `gcp-cloud-storage` | Cloud Storage | data | `object-storage` | GCS, bucket |
| `gcp-cloud-sql` | Cloud SQL | data | `database` | Postgres, MySQL |
| `gcp-spanner` | Spanner | data | `db-cluster` | distributed SQL, global database |
| `gcp-firestore` | Firestore | data | `nosql` | document database, NoSQL |
| `gcp-bigquery` | BigQuery | data | `warehouse` | data warehouse, analytics |
| `gcp-pubsub` | Pub/Sub | messaging | `topic` | messaging, topics |
| `gcp-dataflow` | Dataflow | data | `pipeline` | Apache Beam, stream processing, ETL |
| `gcp-vertex-ai` | Vertex AI | ai | `model` | ML platform, Gemini, training |
| `gcp-load-balancing` | Cloud Load Balancing | edge | `load-balancer` | load balancer, GCLB |
| `gcp-cloud-cdn` | Cloud CDN | edge | `cdn` | CDN, edge cache |
| `gcp-memorystore` | Memorystore | data | `cache` | Redis, Valkey, cache |

## Microsoft Azure (17 + 3 boundary badges)

Rounded-square tiles in Azure blue.

| id | name | category | glyph | keywords |
| --- | --- | --- | --- | --- |
| `azure-vm` | Azure Virtual Machines | compute | `vm` | VM, virtual machine |
| `azure-app-service` | Azure App Service | compute | `browser` | web apps, PaaS |
| `azure-functions` | Azure Functions | compute | `function` | serverless |
| `azure-aks` | Azure Kubernetes Service | compute | `cluster` | AKS, Kubernetes |
| `azure-container-apps` | Azure Container Apps | compute | `container` | serverless containers |
| `azure-blob-storage` | Azure Blob Storage | data | `object-storage` | blob, object storage |
| `azure-sql-database` | Azure SQL Database | data | `database` | SQL Server, relational |
| `azure-cosmos-db` | Azure Cosmos DB | data | `nosql` | NoSQL, multi-region |
| `azure-cache-redis` | Azure Cache for Redis | data | `cache` | Redis, cache |
| `azure-service-bus` | Azure Service Bus | messaging | `queue` | queues, topics |
| `azure-event-hubs` | Azure Event Hubs | messaging | `stream` | event streaming, Kafka |
| `azure-front-door` | Azure Front Door | edge | `cdn` | CDN, global load balancer |
| `azure-api-management` | Azure API Management | edge | `api-gateway` | APIM, API gateway |
| `azure-entra-id` | Microsoft Entra ID | security | `identity` | Azure AD, SSO, identity |
| `azure-key-vault` | Azure Key Vault | security | `key` | secrets, keys, certificates |
| `azure-monitor` | Azure Monitor | observability | `metrics` | Application Insights, Log Analytics |
| `azure-openai` | Azure OpenAI | ai | `llm` | GPT, LLM, AI Foundry |

## Kubernetes (12 + 1 boundary badge)

Heptagon tiles in Kubernetes blue.

| id | name | category | glyph | keywords |
| --- | --- | --- | --- | --- |
| `k8s-node` | Node | compute | `server` | worker node, machine, 节点 |
| `k8s-pod` | Pod | compute | `workload` | containers, 容器组 |
| `k8s-deployment` | Deployment | compute | `rollout` | ReplicaSet, rollout, 部署 |
| `k8s-statefulset` | StatefulSet | data | `stateful` | stateful pods, 有状态 |
| `k8s-service` | Service | edge | `load-balancer` | ClusterIP, load balancing, 服务 |
| `k8s-ingress` | Ingress | edge | `ingress` | Gateway API, ingress controller, 入口 |
| `k8s-configmap` | ConfigMap | data | `config` | configuration, 配置 |
| `k8s-secret` | Secret | security | `key` | credentials, 密钥 |
| `k8s-pvc` | PersistentVolumeClaim | data | `volume` | PVC, persistent volume, 持久卷 |
| `k8s-hpa` | HorizontalPodAutoscaler | compute | `autoscale` | HPA, autoscaling, 自动扩缩 |
| `k8s-job` | Job | compute | `batch` | CronJob, batch, 任务 |
| `k8s-namespace` | Namespace | compute | `group` | tenant, isolation, 命名空间 |

## Boundary badges (12)

Square marks with sharper corners than the service tiles, in the boundary's edge colour, so a badge never reads as a
service. They are in their provider's `reference/icons/<group>.json` too; their `category` there is `edge` for all
of them, only so every entry has one: a boundary is not a component. `own`: a mark with no generic glyph behind it.

| id | boundary | edge colour | glyph | keywords |
| --- | --- | --- | --- | --- |
| `aws-cloud` | AWS Cloud | `#232F3E` | `cloud` | cloud account boundary, AWS 云 |
| `aws-account` | AWS account | `#E7157B` | `folder` | account boundary, organization, 账号 |
| `aws-region` | Region | `#00A4A6` | `feature-flag` | AWS Region, us-east-1, 区域, 地域 |
| `aws-vpc` | VPC | `#8C4FFF` | `private-network` | Amazon VPC, virtual private cloud, 私有网络 |
| `aws-subnet-public` | Public subnet | `#7AA116` | `internet` | public subnet, DMZ, 公有子网 |
| `aws-subnet-private` | Private subnet | `#00A4A6` | `lock` | private subnet, 私有子网 |
| `aws-datacenter` | Corporate data center | `#7D8998` | `building` | on-premises, data center, 本地机房, 自建机房 |
| `gcp-project` | Google Cloud project | `#5F6368` | `folder` | project boundary, 项目 |
| `azure-subscription` | Azure subscription | `#0078D4` | own | subscription boundary, billing, 订阅 |
| `azure-resource-group` | Resource group | `#0078D4` | own | resource group, 资源组 |
| `azure-vnet` | Virtual network | `#0078D4` | own | VNet, virtual network, 虚拟网络 |
| `k8s-cluster` | Kubernetes cluster | `#326CE5` | own | cluster boundary, 集群 |
