<div align="center">
  <a href="https://zhiye.example">
    <img src="apps/web/public/opengraph/banner.png" alt="职页" />
  </a>

  <h1>职页</h1>

  <p>职页 is a free resume builder for writing resumes, checking your work, and tracking job applications.</p>

  <p>
    <a href="https://zhiye.example"><strong>Get Started</strong></a>
  </p>

  <p><sub>English · <a href="./README.zh-CN.md">简体中文</a></sub></p>
</div>

---

Create a free account, import an existing resume or start fresh, and see the finished page as you write. Download a PDF, Word, Markdown, or JSON file. You can also run the whole application on your own infrastructure.

You own your data. No tracking, no ads, and no paid tier. Optional AI features use a provider you connect; hosting and provider usage may have their own costs.

![职页 v6 editor with Write, Design, and Check modes and a live PDF preview](.github/assets/editor-overview.webp)

## Features

**Write, Design, and Check**

- Redesigned editor with inline content editing and click-to-select on the page
- Live PDF preview and browser downloads powered by Forme, rendered in a background worker
- Rich text, custom sections, drag-and-drop ordering, and structured dates with consistent formatting
- Autosave, local recovery of unsaved resume drafts, and up to 200 undo steps
- Phone and tablet layouts, keyboard shortcuts, and a searchable command bar

**Templates and Customization**

- 18 templates, including the new Minimal and Studio, previewed with your own content
- One-column, two-column, and ATS-safe template filters
- Font presets, custom fonts, colors, spacing, A4 and Letter paper, and left or right sidebars
- Fit overflowing content by adjusting density, margins, and text size
- Custom Styles written as Semantic CSS, with an element picker on the page

**Resume Checks**

- Readability checks with findings pinned to the relevant lines
- Job-posting keyword matching and a view of the text hiring software reads
- Checks on the exported PDF, plus an optional AI writing review
- A public [ATS checker](https://zhiye.example/ats-checker) that reads PDFs in your browser without an account

**Documents**

- One searchable library for resumes, with tags, sorting, and grid or list views
- Link a resume to an application to keep its details in one place
- Automatic and named versions you can preview and restore
- Trash with Undo and a 30-day recovery window

**Job Applications**

- List, Board, Insights, and Calendar views for tracking applications from Saved to Offer
- Save jobs from a URL or pasted posting; optional keyword search through Firecrawl, Tavily, or Exa
- Tailor a resume for a saved job
- Track contacts, notes, follow-ups, application outcomes, and the documents you sent
- Schedule interviews, export calendar events, and import or export applications as CSV

**AI Assistant**

- Assistant beside your resume or letter, with conversations tied to that document
- Proposed edits show what changes and why; accept or reject each suggestion
- Improve selected text, review writing, and draft letters from a resume and job posting
- Connect OpenAI, Anthropic, Google Gemini, OpenRouter, Ollama, or other supported providers and compatible endpoints
- Optional web search and page reading; self-hosters can configure shared AI and web-access providers

**Import, Export, and Sharing**

- Import 职页 JSON, JSON Resume, LinkedIn data exports, PDF, and Word files
- JSON, LinkedIn, and readable PDF imports work without AI; Word imports require a connected provider
- Export resumes and letters as PDF, Word (DOCX), Markdown, or JSON
- REST API for document management, imports, exports, checks, and application workflows

**Privacy and Control**

- Self-host with Docker, Vercel, or Cloudflare Workers
- No tracking or ads; export your account data or delete your account
- Passkeys and linked sign-in providers
- English and Simplified Chinese interfaces, light/dark/system themes, and reduced-motion support

## Templates

<table>
  <tr>
    <td align="center">
      <img src="apps/web/public/templates/jpg/azurill.jpg" alt="Sidebar" width="150" />
      <br /><sub><b>Sidebar</b></sub>
    </td>
    <td align="center">
      <img src="apps/web/public/templates/jpg/bronzor.jpg" alt="Ledger" width="150" />
      <br /><sub><b>Ledger</b></sub>
    </td>
    <td align="center">
      <img src="apps/web/public/templates/jpg/chikorita.jpg" alt="Margin" width="150" />
      <br /><sub><b>Margin</b></sub>
    </td>
    <td align="center">
      <img src="apps/web/public/templates/jpg/ditto.jpg" alt="Compact" width="150" />
      <br /><sub><b>Compact</b></sub>
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="apps/web/public/templates/jpg/gengar.jpg" alt="Midnight" width="150" />
      <br /><sub><b>Midnight</b></sub>
    </td>
    <td align="center">
      <img src="apps/web/public/templates/jpg/glalie.jpg" alt="Frost" width="150" />
      <br /><sub><b>Frost</b></sub>
    </td>
    <td align="center">
      <img src="apps/web/public/templates/jpg/kakuna.jpg" alt="Classic" width="150" />
      <br /><sub><b>Classic</b></sub>
    </td>
    <td align="center">
      <img src="apps/web/public/templates/jpg/lapras.jpg" alt="Fresh" width="150" />
      <br /><sub><b>Fresh</b></sub>
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="apps/web/public/templates/jpg/leafish.jpg" alt="Column" width="150" />
      <br /><sub><b>Column</b></sub>
    </td>
    <td align="center">
      <img src="apps/web/public/templates/jpg/onyx.jpg" alt="Standard" width="150" />
      <br /><sub><b>Standard</b></sub>
    </td>
    <td align="center">
      <img src="apps/web/public/templates/jpg/persian.jpg" alt="Editorial" width="150" />
      <br /><sub><b>Editorial</b></sub>
    </td>
    <td align="center">
      <img src="apps/web/public/templates/jpg/pikachu.jpg" alt="Spark" width="150" />
      <br /><sub><b>Spark</b></sub>
    </td>
    <td align="center">
      <img src="apps/web/public/templates/jpg/rhyhorn.jpg" alt="Academic" width="150" />
      <br /><sub><b>Academic</b></sub>
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="apps/web/public/templates/jpg/ditgar.jpg" alt="Portrait" width="150" />
      <br /><sub><b>Portrait</b></sub>
    </td>
    <td align="center">
      <img src="apps/web/public/templates/jpg/meowth.jpg" alt="Crisp" width="150" />
      <br /><sub><b>Crisp</b></sub>
    </td>
    <td align="center">
      <img src="apps/web/public/templates/jpg/scizor.jpg" alt="Business" width="150" />
      <br /><sub><b>Business</b></sub>
    </td>
    <td align="center">
      <img src="apps/web/public/templates/jpg/porygon.jpg" alt="Minimal" width="150" />
      <br /><sub><b>Minimal</b></sub>
    </td>
    <td align="center">
      <img src="apps/web/public/templates/jpg/smeargle.jpg" alt="Studio" width="150" />
      <br /><sub><b>Studio</b></sub>
    </td>
  </tr>
</table>

## Quick Start

Use the [hosted app](https://zhiye.example) to start writing, or build this checkout locally with Docker and Docker Compose:

```bash
# Clone the repository
git clone --depth=1 https://github.com/OWNER/zhiye.git reactive-resume
cd reactive-resume

# Create your local configuration
cp .env.example .env
# Edit .env: set AUTH_SECRET and a separate ENCRYPTION_SECRET.
# Generate each secret with: openssl rand -hex 32

# Build the app and start PostgreSQL, Redis, and SeaweedFS
docker compose up -d --build

# Open http://localhost:3000 in your browser
```

This builds the checked-out source. For a deployment using published images, follow the [Docker guide](https://docs.zhiye.example/self-hosting/docker). For source development, see the [development setup guide](https://docs.zhiye.example/contributing/development).

## Tech Stack

| Category         | Technology                               |
| ---------------- | ---------------------------------------- |
| Web app          | React 19 SPA, TanStack Router, and Vite  |
| Server           | Hono on Node.js 26 or Cloudflare Workers |
| Language         | TypeScript                               |
| Monorepo         | pnpm and Turborepo                       |
| Database         | PostgreSQL with Drizzle ORM              |
| API              | oRPC and OpenAPI REST                    |
| Auth             | Better Auth                              |
| Styling          | Tailwind CSS                             |
| UI Components    | Base UI + shared UI package              |
| State Management | Zustand + TanStack Query                 |
| PDF rendering    | Forme, with PDF.js for the viewer        |
| Rich text        | TipTap                                   |
| Localization     | Lingui                                   |

## Documentation

The full documentation lives at [docs.zhiye.example](https://docs.zhiye.example):

| Guide                                                                                    | Description                                                     |
| ---------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| [Getting started](https://docs.zhiye.example/getting-started)                            | First-time setup and basic usage                                |
| [What's new in v6](https://docs.zhiye.example/guides/whats-new-in-v6)                    | Changes and where familiar features moved                       |
| [Checking your resume](https://docs.zhiye.example/guides/checking-your-resume)           | Readability, job match, and writing reviews                     |
| [Using the assistant](https://docs.zhiye.example/guides/using-the-assistant)             | Ask for changes and review proposed edits                       |
| [Resume and career agent skills](https://github.com/reactive-resume/skills)              | 32 skills for resume writing, specific roles and the job search |
| [Tracking job applications](https://docs.zhiye.example/guides/tracking-job-applications) | Saved jobs, stages, interviews, and insights                    |
| [Exporting your resume](https://docs.zhiye.example/guides/exporting-your-resume)         | PDF, Word, Markdown, and JSON downloads                         |
| [API](https://docs.zhiye.example/guides/using-the-api)                                   | Connect scripts and external tools                              |
| [Self-hosting](https://docs.zhiye.example/self-hosting/docker)                           | Deploy on your own infrastructure                               |
| [Migrating from v5](https://docs.zhiye.example/self-hosting/upgrading-to-v6)             | Migrations and integration changes                              |
| [Development setup](https://docs.zhiye.example/contributing/development)                 | Local development environment                                   |
| [Project architecture](https://docs.zhiye.example/contributing/architecture)             | Codebase structure and package boundaries                       |

## Self-Hosting

职页 runs the same application everywhere: PostgreSQL for data, plus storage for uploads. Pick the option that fits how much you want to manage.

| Option                                          | Best for                                      | Guide                                                                                                                       |
| ----------------------------------------------- | --------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| [Vercel](#vercel)                               | Serverless, with managed database and storage | [Vercel guide](https://docs.zhiye.example/self-hosting/vercel)                                                              |
| [Cloudflare Workers](#cloudflare-workers)       | Workers, R2 and your own PostgreSQL           | [Cloudflare guide](https://docs.zhiye.example/self-hosting/cloudflare)                                                      |
| [Docker and Kubernetes](#docker-and-kubernetes) | Your own server, homelab or cluster           | [Docker](https://docs.zhiye.example/self-hosting/docker) · [Kubernetes](https://docs.zhiye.example/self-hosting/kubernetes) |

> **PDF generation in v6** uses Forme in the browser and on the server. No Browserless, Chromium, or external print service is needed. Legacy `PRINTER_*` and `BROWSERLESS_*` environment variables can be removed.

### Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FOWNER%2Fzhiye&project-name=zhiye&repository-name=zhiye&env=AUTH_SECRET%2CENCRYPTION_SECRET&envDescription=Generate+two+independent+secrets+with+openssl+rand+-hex+32.+Keep+these+values+across+deployments.&envLink=https%3A%2F%2Fdocs.zhiye.example%2Fself-hosting%2Fvercel&stores=%5B%7B%22type%22%3A%22integration%22%2C%22protocol%22%3A%22storage%22%2C%22integrationSlug%22%3A%22neon%22%2C%22productSlug%22%3A%22neon%22%7D%2C%7B%22type%22%3A%22integration%22%2C%22protocol%22%3A%22storage%22%2C%22integrationSlug%22%3A%22upstash%22%2C%22productSlug%22%3A%22upstash-kv%22%7D%2C%7B%22type%22%3A%22blob%22%2C%22access%22%3A%22private%22%7D%5D)

Vercel provisions Neon PostgreSQL, private Blob storage, and Upstash Redis through its deployment wizard. Supply two persistent secrets and use the **Services** framework preset. Static assets run in the frontend service, and Hono serves the application routes and APIs from the backend service. See the [Vercel guide](https://docs.zhiye.example/self-hosting/vercel) for setup, limits, and optional SMTP/OAuth configuration.

### Cloudflare Workers

Cloudflare deployment requires **Workers Paid** and uses Static Assets, private R2 storage, SQLite Durable Objects, and PostgreSQL through Hyperdrive. Supply an existing PostgreSQL database and apply migrations before deployment. See the [Cloudflare guide](https://docs.zhiye.example/self-hosting/cloudflare) for setup and runtime limits.

### Docker and Kubernetes

The application needs:

- **PostgreSQL** — Accounts, documents, applications, and assistant conversations
- **Upload storage** — A persistent local directory or an S3-compatible bucket, such as SeaweedFS
- **Redis** (optional) — Shared coordination across instances and resumable assistant replies
- **SMTP** (optional) — Verification and password-reset emails

Published releases are available from Docker Hub and GitHub Container Registry (`latest` tracks the latest stable release):

```bash
# Docker Hub
docker pull amruthpillai/reactive-resume:latest

# GitHub Container Registry
docker pull ghcr.io/OWNER/zhiye:latest
```

See the [Docker guide](https://docs.zhiye.example/self-hosting/docker) or [Kubernetes guide](https://docs.zhiye.example/self-hosting/kubernetes) for complete instructions. Running on a NAS? See the [Synology and UGREEN guides](https://docs.zhiye.example/self-hosting/nas).

### Configuration

Every setting is listed in the [environment variables reference](https://docs.zhiye.example/self-hosting/environment-variables). Self-hosters can also configure [shared AI and job-search services](https://docs.zhiye.example/self-hosting/job-search-and-ai) and [single sign-on](https://docs.zhiye.example/self-hosting/sso).

### Upgrading from v5

Back up your database and uploads and stop all v5 instances before applying v6 migrations. Old visual style rules require a manual conversion; API integrations also have changes. Follow [Migrating from v5](https://docs.zhiye.example/self-hosting/upgrading-to-v6).

## Contributing

Every contribution helps, whether it is a typo fix or a new feature.

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes using Conventional Commits (`git commit -m 'feat: add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

See the [development setup guide](https://docs.zhiye.example/contributing/development) for how to run the project locally.

Maintainers review the [`status: needs triage` queue](https://github.com/OWNER/zhiye/issues?q=is%3Aissue+is%3Aopen+label%3A%22status%3A+needs+triage%22)
weekly. Triaged bugs become `status: confirmed`; feature proposals become `status: accepted`; reports that need details become
`status: needs info`.

## License

[MIT](./LICENSE) — do whatever you want with it.
