<div align="center">
  <a href="https://zhiye.example">
    <img src="apps/web/public/opengraph/banner.png" alt="职页" />
  </a>

  <h1>职页</h1>

  <p>职页是一款免费的简历制作和职业生涯管理工具：写简历、检查简历、跟踪求职申请。</p>

  <p>
    <a href="https://zhiye.example"><strong>立即开始</strong></a>
  </p>

  <p><sub><a href="./README.md">English</a> · 简体中文</sub></p>
</div>

---

注册一个免费账号，导入已有简历或从空白开始，边写边看成品页面。可以下载 PDF、Word、Markdown 或 JSON 文件。也可以把整套应用部署在自己的服务器上。

数据属于你。没有追踪、没有广告，也没有付费版本。可选的 AI 功能使用你自己接入的服务商；托管和服务商用量可能产生各自的费用。

![职页 v6 编辑器，含撰写、设计、检查三种模式与实时 PDF 预览](.github/assets/editor-overview.webp)

## 功能

**撰写、设计、检查**

- 重新设计的编辑器：正文内直接编辑，页面上点击即可选中
- 由 Forme 驱动的实时 PDF 预览与浏览器端下载，渲染在后台 worker 中完成
- 富文本、自定义分区、拖拽排序，以及格式统一的结构化日期
- 自动保存、未保存草稿的本地恢复，最多 200 步撤销
- 适配手机与平板，支持键盘快捷键和可搜索的命令栏

**模板与定制**

- 18 套模板，包括新增的「极简」与「画廊」，都用手上的内容实时预览
- 单栏、双栏与 ATS 友好的模板筛选
- 字体预设、自定义字体、颜色、间距、A4 与 Letter 纸张，以及左右侧栏
- 内容溢出时，通过调整密度、页边距和字号来适配合适的页数
- 用语义化 CSS 编写自定义样式，并可在页面上直接挑选元素

**简历检查**

- 可读性检查，每条问题都标在对应的那一行
- 招聘启事关键词匹配，并展示筛选软件实际读到的文本
- 对导出的 PDF 做检查，另可选 AI 写作评审
- 公开的 [ATS 检查器](https://zhiye.example/ats-checker)，在浏览器内读取 PDF，无需账号

**文档**

- 一个可搜索的简历库，支持标签、排序以及网格或列表视图
- 把简历关联到某次申请，相关细节集中在一处
- 自动版本与命名版本，都可预览和恢复
- 回收站支持撤销，保留 30 天

**求职申请**

- 列表、看板、洞察和日历四种视图，跟踪从「已收藏」到「Offer」的全过程
- 从链接或粘贴的招聘启事保存职位；可选通过 Firecrawl、Tavily 或 Exa 做关键词搜索
- 针对已保存的职位定制简历
- 记录联系人、笔记、跟进、申请结果以及投出去的文档
- 安排面试、导出日历事件，以 CSV 导入或导出申请

**AI 助手**

- 助手就在简历或求职信旁边，对话与当前文档绑定
- 拟修改会说明改了什么、为什么改；每条建议都可接受或拒绝
- 改进选中文字、评审写作，或根据简历与招聘启事起草求职信
- 可接入 OpenAI、Anthropic、Google Gemini、OpenRouter、Ollama 等服务商及兼容端点
- 可选的联网搜索与页面阅读；自托管者可配置共享的 AI 与联网服务

**导入、导出与分享**

- 导入职页 JSON、JSON Resume、LinkedIn 数据导出、PDF 与 Word 文件
- JSON、LinkedIn 与可读 PDF 的导入不依赖 AI；Word 导入需要已接入的服务商
- 简历与求职信可导出为 PDF、Word（DOCX）、Markdown 或 JSON
- REST API，覆盖文档管理、导入、导出、检查与申请流程

**隐私与掌控**

- 用 Docker、Vercel 或 Cloudflare Workers 自托管
- 没有追踪和广告；可导出账号数据或删除账号
- 支持通行密钥（passkey）与关联的第三方登录
- 英文与简体中文界面、浅色/深色/跟随系统主题，以及减少动态效果

## 模板

<table>
  <tr>
    <td align="center">
      <img src="apps/web/public/templates/jpg/azurill.jpg" alt="侧栏" width="150" />
      <br /><sub><b>侧栏</b></sub>
    </td>
    <td align="center">
      <img src="apps/web/public/templates/jpg/bronzor.jpg" alt="账页" width="150" />
      <br /><sub><b>账页</b></sub>
    </td>
    <td align="center">
      <img src="apps/web/public/templates/jpg/chikorita.jpg" alt="页边" width="150" />
      <br /><sub><b>页边</b></sub>
    </td>
    <td align="center">
      <img src="apps/web/public/templates/jpg/ditto.jpg" alt="紧凑" width="150" />
      <br /><sub><b>紧凑</b></sub>
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="apps/web/public/templates/jpg/gengar.jpg" alt="午夜" width="150" />
      <br /><sub><b>午夜</b></sub>
    </td>
    <td align="center">
      <img src="apps/web/public/templates/jpg/glalie.jpg" alt="霜白" width="150" />
      <br /><sub><b>霜白</b></sub>
    </td>
    <td align="center">
      <img src="apps/web/public/templates/jpg/kakuna.jpg" alt="经典" width="150" />
      <br /><sub><b>经典</b></sub>
    </td>
    <td align="center">
      <img src="apps/web/public/templates/jpg/lapras.jpg" alt="清爽" width="150" />
      <br /><sub><b>清爽</b></sub>
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="apps/web/public/templates/jpg/leafish.jpg" alt="双列" width="150" />
      <br /><sub><b>双列</b></sub>
    </td>
    <td align="center">
      <img src="apps/web/public/templates/jpg/onyx.jpg" alt="标准" width="150" />
      <br /><sub><b>标准</b></sub>
    </td>
    <td align="center">
      <img src="apps/web/public/templates/jpg/persian.jpg" alt="编辑风" width="150" />
      <br /><sub><b>编辑风</b></sub>
    </td>
    <td align="center">
      <img src="apps/web/public/templates/jpg/pikachu.jpg" alt="星火" width="150" />
      <br /><sub><b>星火</b></sub>
    </td>
    <td align="center">
      <img src="apps/web/public/templates/jpg/rhyhorn.jpg" alt="学术" width="150" />
      <br /><sub><b>学术</b></sub>
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="apps/web/public/templates/jpg/ditgar.jpg" alt="肖像" width="150" />
      <br /><sub><b>肖像</b></sub>
    </td>
    <td align="center">
      <img src="apps/web/public/templates/jpg/meowth.jpg" alt="利落" width="150" />
      <br /><sub><b>利落</b></sub>
    </td>
    <td align="center">
      <img src="apps/web/public/templates/jpg/scizor.jpg" alt="商务" width="150" />
      <br /><sub><b>商务</b></sub>
    </td>
    <td align="center">
      <img src="apps/web/public/templates/jpg/porygon.jpg" alt="极简" width="150" />
      <br /><sub><b>极简</b></sub>
    </td>
    <td align="center">
      <img src="apps/web/public/templates/jpg/smeargle.jpg" alt="画廊" width="150" />
      <br /><sub><b>画廊</b></sub>
    </td>
  </tr>
</table>

## 快速开始

想马上开始写，用[线上版本](https://zhiye.example)；想在本地跑这份代码，用 Docker 与 Docker Compose：

```bash
# 克隆仓库
git clone --depth=1 https://github.com/OWNER/zhiye.git reactive-resume
cd reactive-resume

# 生成本地配置
cp .env.example .env
# 编辑 .env：设置 AUTH_SECRET 和一个单独的 ENCRYPTION_SECRET。
# 每个密钥可以这样生成：openssl rand -hex 32

# 构建应用，并启动 PostgreSQL、Redis 与 SeaweedFS
docker compose up -d --build

# 在浏览器中打开 http://localhost:3000
```

这样构建的是当前检出的源码。若要用已发布的镜像部署，参考 [Docker 指南](https://docs.zhiye.example/self-hosting/docker)；若要做源码开发，参考[开发环境指南](https://docs.zhiye.example/contributing/development)。

## 技术栈

| 类别     | 技术                                       |
| -------- | ------------------------------------------ |
| Web 应用 | React 19 SPA、TanStack Router 与 Vite      |
| 服务端   | Node.js 26 或 Cloudflare Workers 上的 Hono |
| 语言     | TypeScript                                 |
| 单体仓库 | pnpm 与 Turborepo                          |
| 数据库   | PostgreSQL 配合 Drizzle ORM                |
| API      | oRPC 与 OpenAPI REST                       |
| 认证     | Better Auth                                |
| 样式     | Tailwind CSS                               |
| UI 组件  | Base UI + 共享 UI 包                       |
| 状态管理 | Zustand + TanStack Query                   |
| PDF 渲染 | Forme，查看器使用 PDF.js                   |
| 富文本   | TipTap                                     |
| 本地化   | Lingui                                     |

## 文档

完整文档在 [docs.zhiye.example](https://docs.zhiye.example)：

| 指南                                                                        | 内容                                    |
| --------------------------------------------------------------------------- | --------------------------------------- |
| [快速上手](https://docs.zhiye.example/getting-started)                      | 首次配置与基本用法                      |
| [v6 有哪些变化](https://docs.zhiye.example/guides/whats-new-in-v6)          | 变动内容，以及熟悉的功能移到了哪里      |
| [检查简历](https://docs.zhiye.example/guides/checking-your-resume)          | 可读性、职位匹配与写作评审              |
| [使用助手](https://docs.zhiye.example/guides/using-the-assistant)           | 提出修改请求并审阅拟修改                |
| [简历与求职智能体技能](https://github.com/reactive-resume/skills)           | 32 项技能，覆盖简历写作、特定岗位与求职 |
| [跟踪求职申请](https://docs.zhiye.example/guides/tracking-job-applications) | 已存职位、阶段、面试与洞察              |
| [导出简历](https://docs.zhiye.example/guides/exporting-your-resume)         | PDF、Word、Markdown 与 JSON 下载        |
| [API](https://docs.zhiye.example/guides/using-the-api)                      | 连接脚本与外部工具                      |
| [自托管](https://docs.zhiye.example/self-hosting/docker)                    | 部署到自己的基础设施                    |
| [从 v5 迁移](https://docs.zhiye.example/self-hosting/upgrading-to-v6)       | 数据迁移与集成变化                      |
| [开发环境](https://docs.zhiye.example/contributing/development)             | 本地开发环境                            |
| [项目架构](https://docs.zhiye.example/contributing/architecture)            | 代码结构与各包的边界                    |

## 自托管

职页在各处运行的都是同一套应用：数据放在 PostgreSQL，上传文件另需存储。按你愿意承担的管理量挑一种方式。

| 方式                                          | 适合                              | 指南                                                                                                                        |
| --------------------------------------------- | --------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| [Vercel](#vercel)                             | 无服务器，数据库与存储均托管      | [Vercel 指南](https://docs.zhiye.example/self-hosting/vercel)                                                               |
| [Cloudflare Workers](#cloudflare-workers)     | Workers、R2 加上自己的 PostgreSQL | [Cloudflare 指南](https://docs.zhiye.example/self-hosting/cloudflare)                                                       |
| [Docker 与 Kubernetes](#docker-与-kubernetes) | 自己的服务器、家用实验室或集群    | [Docker](https://docs.zhiye.example/self-hosting/docker) · [Kubernetes](https://docs.zhiye.example/self-hosting/kubernetes) |

> **v6 的 PDF 生成**在浏览器和服务端都使用 Forme。不再需要 Browserless、Chromium 或外部打印服务，原有的 `PRINTER_*` 与 `BROWSERLESS_*` 环境变量可以删除。

### Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FOWNER%2Fzhiye&project-name=zhiye&repository-name=zhiye&env=AUTH_SECRET%2CENCRYPTION_SECRET&envDescription=Generate+two+independent+secrets+with+openssl+rand+-hex+32.+Keep+these+values+across+deployments.&envLink=https%3A%2F%2Fdocs.zhiye.example%2Fself-hosting%2Fvercel&stores=%5B%7B%22type%22%3A%22integration%22%2C%22protocol%22%3A%22storage%22%2C%22integrationSlug%22%3A%22neon%22%2C%22productSlug%22%3A%22neon%22%7D%2C%7B%22type%22%3A%22integration%22%2C%22protocol%22%3A%22storage%22%2C%22integrationSlug%22%3A%22upstash%22%2C%22productSlug%22%3A%22upstash-kv%22%7D%2C%7B%22type%22%3A%22blob%22%2C%22access%22%3A%22private%22%7D%5D)

Vercel 的部署向导会准备好 Neon PostgreSQL、私有 Blob 存储与 Upstash Redis。填两个长期有效的密钥，框架预设选 **Services**。静态资源在前端服务中运行，Hono 在后端服务中提供应用路由与 API。配置方式、限额以及可选的 SMTP/OAuth 见 [Vercel 指南](https://docs.zhiye.example/self-hosting/vercel)。

### Cloudflare Workers

Cloudflare 部署需要 **Workers Paid**，使用静态资源、私有 R2 存储、SQLite Durable Objects，并通过 Hyperdrive 连接 PostgreSQL。需要自备一个 PostgreSQL 数据库，并在部署前执行迁移。配置方式与运行时限制见 [Cloudflare 指南](https://docs.zhiye.example/self-hosting/cloudflare)。

### Docker 与 Kubernetes

应用需要：

- **PostgreSQL** —— 账号、文档、申请与助手对话
- **上传存储** —— 一个持久化的本地目录，或 S3 兼容的存储桶，例如 SeaweedFS
- **Redis**（可选）—— 多实例间的共享协调，以及助手回复的断点续传
- **SMTP**（可选）—— 验证邮件与重置密码邮件

已发布的版本在 Docker Hub 与 GitHub Container Registry 上（`latest` 指向最新稳定版）：

```bash
# Docker Hub
docker pull amruthpillai/reactive-resume:latest

# GitHub Container Registry
docker pull ghcr.io/OWNER/zhiye:latest
```

完整说明见 [Docker 指南](https://docs.zhiye.example/self-hosting/docker)或 [Kubernetes 指南](https://docs.zhiye.example/self-hosting/kubernetes)。跑在 NAS 上？参考 [Synology 与 UGREEN 指南](https://docs.zhiye.example/self-hosting/nas)。

### 配置

所有设置都列在[环境变量参考](https://docs.zhiye.example/self-hosting/environment-variables)里。自托管者还可以配置[共享的 AI 与职位搜索服务](https://docs.zhiye.example/self-hosting/job-search-and-ai)以及[单点登录](https://docs.zhiye.example/self-hosting/sso)。

### 从 v5 升级

执行 v6 迁移前，先备份数据库与上传文件，并停掉所有 v5 实例。旧的视觉样式规则需要手动转换；API 集成也有变化。请参考[从 v5 迁移](https://docs.zhiye.example/self-hosting/upgrading-to-v6)。

## 参与贡献

每一份贡献都有价值，改一个错别字或做一个新功能都算。

1. Fork 本仓库
2. 新建功能分支（`git checkout -b feature/amazing-feature`）
3. 用 Conventional Commits 提交改动（`git commit -m 'feat: add amazing feature'`）
4. 推送分支（`git push origin feature/amazing-feature`）
5. 发起 Pull Request

如何在本地运行项目，见[开发环境指南](https://docs.zhiye.example/contributing/development)。

维护者每周过一遍 [`status: needs triage` 队列](https://github.com/OWNER/zhiye/issues?q=is%3Aissue+is%3Aopen+label%3A%22status%3A+needs+triage%22)。确认的缺陷会变成 `status: confirmed`；功能提案会变成 `status: accepted`；信息不全的报告会变成 `status: needs info`。

## 许可证

[MIT](./LICENSE) —— 随你怎么用。
