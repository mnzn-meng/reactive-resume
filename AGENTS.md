# 职页：agent 指南

本文件是编码 agent 的索引：只放硬性规则与指引，细节在链接文件里。Agent 参考文档在 `.agents/docs/`（从 `README.md` 开始）。文档与脚本/配置冲突时，以脚本和配置为准。

<!-- caveman-begin -->

回答要像聪明穴居人那样简短。技术信息全留，废话全删。

规则：

- 删掉：冠词、填充词（just/really/basically）、客套、含糊措辞。
- 可用片段。同义词要短。技术术语保持准确。代码不改。
- 句式：[事物] [动作] [原因]。[下一步]。
- 不说："Sure! I'd be happy to help you with that."
- 要说："Bug in auth middleware. Fix:"

切换级别：/caveman lite|full|ultra|wenyan-lite|wenyan-full|wenyan-ultra
停止："stop caveman" 或 "normal mode"

自动清晰：安全警告、不可逆操作、用户困惑时不用 caveman 风格，之后恢复。

边界：代码、提交、PR 正常书写。
<!-- caveman-end -->

## 硬性规则

- 编辑前检查 `git status --short`，保留无关改动。用 WIP 提交暂存；普通 `git stash` 在所有 worktree 间共享一个栈。
- 提交和 PR 不得加 AI 署名、AI co-author 尾注或会话链接。提交遵循 Conventional Commits（由 commit-msg 钩子强制）。
- 源码、日志、fixture 和 PR 中不得出现凭据、个人简历数据或生产标识。
- 工单记录（交付日志、交接、评审结果）写在 Linear issue 评论里，绝不写进仓库文件。

## 规范与评审

- 工单：Linear 团队 `RX`（`RX-<n>`）；公开报告：GitHub issues。读法见 `.agents/docs/issue-tracker.md`。
- 评审规则：`CODING_STANDARDS.md`。决策记录：`.agents/docs/decisions/`。
- Runbook（Turbo 远程缓存）：`.agents/docs/runbooks/`。

## 环境

- Node 26（`.nvmrc`）。本机默认版本可能更新；`node -v` 不是 26 时用 `mise exec node@26 -- <cmd>`。pnpm 版本见根 `packageManager`。
- 配置：`.env.local`、`compose.dev.yml` 及下列脚本。本地 Postgres、Redis、SeaweedFS 来自 `compose.dev.yml`；宿主机运行的代码用 `localhost`，容器内用服务名。
- 根 `.env` 由 `packages/env` 自动加载；根开发脚本和 `db:*` 通过 `dotenvx` 加载 `.env.local`；测试、构建和 `pnpm start` 都不加载，需要时自行导出或用下列脚本。

## 命令

```sh
pnpm check:affected                              # 改动包：类型检查、测试（含 DB 套件）、边界、lint、格式
pnpm test:db exec -- pnpm --filter @zhiye/api test   # DB 套件跑在各 worktree 独立库上，不静默跳过
pnpm test:e2e:local --build [spec]               # Playwright 使用各 worktree 独立的 DB、端口和存储
pnpm lingui:extract                              # web 和 PDF  catalog；构建前运行
pnpm lingui:check                                # catalog 与源码一致（CI 关卡）
pnpm locales:diff [--base <ref>]                 # 与 base 对比缺失翻译、占位符/标签不匹配
pnpm ci:logs [run 或 job URL]                     # 提取 CI 失败片段，运行中也可
pnpm check:agent-docs                            # 检查 agent 文档中的路径存在、AGENTS.md 大小、无被忽略文件被跟踪
```

- 单包：`pnpm --filter <name> test [file]`（路径相对该包，不要额外加 `--`）。包名见各自 `package.json`：应用是 `web` 和 `server`，共享包是 `@zhiye/<name>`。
- `--filter <pkg> exec vp test run <file> -t "<name>"` 跑单个测试。多数脚本带 `--passWithNoTests`，零测试的绿色结果不能说明什么。
- `check:affected` 与 `TURBO_SCM_BASE`（默认 `origin/main`，过期先 fetch）比较，需要 `compose.dev.yml` 提供的本地 Postgres，因为它通过 `test:db exec` 跑测试。
- 长输出写入日志文件，再用 `tail` 或 `rg` 读；查后台任务用 `pgrep -f <tag>`，不要列整个 `ps`。

## 归属表

| 领域                               | 负责人                                              |
| ---------------------------------- | --------------------------------------------------- |
| Web 路由与工作流                   | `apps/web/src/routes`, `apps/web/src/features`      |
| 服务端 HTTP、启动、静态页、OpenAPI | `apps/server/src/{http,rpc,openapi,static,startup}` |
| API 路由与业务逻辑                 | `packages/api/src/features/<feature>`               |
| API 输入/输出 DTO                  | `packages/api/src/dto/<feature>.ts`                 |
| 认证                               | `packages/auth`（Better Auth）                      |
| 数据库 schema 与客户端             | `packages/db/src/schema/<area>.ts`                  |
| 服务端环境变量校验                 | `packages/env/src/server.ts`                        |
| 简历、模板与申请 schema            | `packages/schema`                                   |
| 纯简历逻辑（JSON Patch、图标）     | `packages/resume`                                   |
| PDF 渲染                           | `packages/pdf`（模板在 `src/forme`）                |
| PDF.js 查看器与 canvas UI          | `apps/web/src/features/resume/preview`              |
| DOCX 导出                          | `packages/docx`                                     |
| 通用 UI 原语与样式                 | `packages/ui`                                       |
| 其他支撑包                         | `packages/{fonts,email,import,ai,utils,config}`     |
| 仅开发用脚本                       | `tooling/`，不放 `packages/`                        |

各行细节：

- 绝不手改 `apps/web/src/routeTree.gen.ts`；它由文件路由生成。
- 应用 HTML 外壳和 SEO 在 `apps/server/src/static/web.ts`。
- API 路由用 `packages/api/src/context.ts` 的 `protectedProcedure`；功能的 `router.ts` 委托给 `service.ts`。Drizzle 配置是 `packages/db/drizzle.config.ts`，SQL 在 `migrations/`。
- 认证在 `packages/auth`；`apps/server/src/http/auth.ts` 只做委托。
- Schema fixture：`packages/schema/src/resume/default.ts` 的 `defaultResumeData`，`packages/schema/src/resume/sample.ts` 的 `sampleResumeData`。
- PDF.js 查看器和 ATS 检查器在 `apps/web/src/features/{resume/preview,ats-checker}`；它们绝不 import `packages/pdf`。共享过滤逻辑在 `packages/pdf/src/templates/shared/filtering.ts`。
- UI 样式在 `packages/ui/src/styles/`；Web 设计规范在 `apps/web/DESIGN.md`。

`packages/utils` 只接收没有领域包归属的工具：JSON Patch 归 `@zhiye/resume`，DOCX 构建器归 `@zhiye/docx`。

## 包边界

`pnpm exec turbo boundaries` 强制边界。按包名和 export map import 其他 workspace，绝不走 `src` 路径或路径别名。运行时相关代码放在显式子路径后（`@zhiye/pdf/browser`、`@zhiye/pdf/server`、`@zhiye/env/server`）；根 export 保持环境无关。通配 export 只用于类文件叶子接口（`@zhiye/ui/components/*`、`@zhiye/ui/hooks/*`、schema model 文件）。

## 跨多处改动

- **简历数据结构**：先 `packages/schema/src/resume/*`，再 DTO、导入器、PDF 渲染，最后是 Web 表单。
- **新增数据库列或表**：先 `packages/db/src/schema/*`，再 `pnpm db:generate`。同时检查该功能的 `crud.ts` 更新白名单、`packages/api/src/features/auth` 的账号导出和 DTO。分支迁移要 rebase 到更新的 `main` 时，删掉分支的迁移目录重新生成，让快照接续。
- **API 契约变更**：规范在运行时生成于 `/api/openapi/spec.json`；运行 `pnpm --filter server test src/openapi`（会统计 schema 数量）。
- **新增环境变量**：`packages/env/src/server.ts`、`.env.example` 和 `turbo.json`（`globalPassThroughEnv` 及测试任务的 `env` 数组；Turbo 严格环境模式会隐藏未列出的变量）。部署别名见 `packages/env/src/deployment.ts`。
- **用户可见文案**：文案用 Lingui 宏，然后 `pnpm lingui:extract`（两个应用）；其余流程见 `.agents/skills/fill-translations` 技能。术语表见根 `GLOSSARY.md`。
- **新增模板**：`packages/schema/src/templates.ts`、`packages/pdf/src/templates/index.ts`、源码在 `packages/pdf/src/templates/<name>/`，预览在 `apps/web/public/templates/`（命令见 `apps/web/DESIGN.md`）。
- **公开营销路由**：TanStack 路由加服务端 fallback 和 `apps/server/src/static/web.ts` 的 SEO；Vite 的开发 fallback 会掩盖生产 404。
- **职业或 workspace 行为**：上面的归属表说明位置；同步更新 `.agents/docs/` 里的记录。

## 收尾检查

- 编辑后：`pnpm exec vp lint --fix <paths>`，然后 `pnpm exec vp fmt <paths>`（保留副作用 import 的顺序）。
- 交接前：`pnpm check:affected`（或 `pnpm lint:agent` 加 `pnpm format:check` 以及改动包的测试），DB 套件通过 `pnpm test:db exec`；运行时或打包改动要跑生产构建。跳过与失败照实报告。
- `pnpm check` 会改文件（翻译、lint 修复、格式化）；检查它的 diff。
- Lint 和格式规则在 `vite.config.ts`。抑制规则要写明规则名和原因。

## 坑

- `drizzle-kit` 只从环境读 `DATABASE_URL`；通过根 `db:*` 脚本运行。
- 启动时会应用迁移并校验 schema；`STRICT_SCHEMA_CHECK=true` 让漂移直接失败。
- `.env.example` 带 SeaweedFS S3 默认值：要运行 SeaweedFS，或设置 `STORAGE_BACKEND=local`。
- 没有 SMTP 就不发邮件。生产日志只有收件人和主题；`pnpm dev` 会打印完整邮件（含链接）。
- Vercel 模块加载失败：在 `apps/server/vite.config.ts` 用 `bundledInteropPackages` 打包 CommonJS 服务端依赖；Vercel 的 service builder 会丢掉它们的 pnpm 链接。
- Playwright 直接启动 `node apps/server/dist/index.mjs`；先构建，并保留这条直接命令。
- CodeRabbit 未配置自动评审；不要等它。
