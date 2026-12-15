# E2E 测试

职页用 Playwright 为确定性核心流程提供 PR 关卡的浏览器覆盖。

## 本地配置

安装 Poppler（macOS 用 `brew install poppler`，Debian/Ubuntu 用 `sudo apt-get install poppler-utils`）。浏览器 PDF 下载测试用 `pdftotext` 校验逻辑 Unicode 文本，包括 `/ActualText` 片段。

启动 PostgreSQL，并一次性安装 Chromium：

`docker compose -f compose.dev.yml up -d postgres`

`pnpm exec playwright install chromium webkit`

然后构建应用并运行套件：

`pnpm test:e2e:local --build`

`pnpm test:e2e:local` 把 CI 中浏览器 job 的配置用于当前检出。它会创建并迁移一个以检出目录命名的数据库（`rr_<checkout>_e2e`），把上传文件放在系统临时目录下的同名目录中，挑一个空闲端口，并设置与 CI 相同的固定密钥和开关。不同 worktree 可以同时运行，不共享服务器或数据。

- `--build` 先运行 `pnpm build`。不加它时，命令使用已有的 `apps/server/dist` 构建，没有就停止。改过应用代码后要重新构建。
- 其余参数都传给 `playwright test`，例如 `pnpm test:e2e:local tests/e2e/specs/auth.spec.ts --workers=1`。
- `pnpm test:db down` 删除该检出的测试数据库，包括 e2e 数据库。
- 本地 PostgreSQL 不在 `postgresql://postgres:postgres@localhost:5432/postgres` 时，设置 `TEST_DB_ADMIN_URL`。

如果想自己运行 Playwright，从 `.github/workflows/ci.yml` 的浏览器 job 导出变量，指向一个一次性数据库，运行 `pnpm db:migrate` 和 `pnpm build`，再运行 `pnpm test:e2e`。Playwright 会复用已在 `PORT` 上监听的服务器，所以选一个其他检出没用的端口。

CI 让浏览器测试与单元测试独立运行，32 核 Blacksmith runner 上用四个 Playwright worker，GitHub runner 上用一个。每条测试都有自己的账号和浏览器上下文；服务商 fixture 使用临时端口。本地对比时，对同一个一次性数据库和生产构建追加 `--workers=1` 或 `--workers=4`。runner 仍然零重试，所以并行无法掩盖失败测试。

## 覆盖范围

每个严重领域一条完整旅程，加上只有真实浏览器才能证明的契约。纯 UI 检查（焦点、动效、布局、视口、文案）和纯 HTTP 契约属于对应归属处的 Web 单测与 API 集成测试。

- 邮箱/密码注册（有/无用户名）、退出和登录都走 UI；退出失败保持会话，成功则清除私有浏览器存储。
- 访客登录，以及访客创建账号后简历被带过来。没有 `FLAG_ENABLE_GUEST_LOGIN=true` 时跳过。
- 浏览器生成的 PDF 用 `pdftotext` 检查成形脚本仍是文本，并确认浏览器和服务端渲染用的都是配置好的字体镜像。
- Chromium 和 WebKit 中的雇主表单填充脚本不碰隐藏或裁剪的私有控件；填充 spec 自己启动 WebKit，所以上面的浏览器下载必须包含它。
- 采集辅助扩展（`posting-capture-extension.spec.ts`）只在 `RUN_CAPTURE_EXTENSION=1` 且有头 Chromium 下运行。

视觉回归、PDF/DOCX 光栅化一致性、缩略图分辨率和导入 fixture 复现都故意不放在 PR 关卡里，以保持其速度。
