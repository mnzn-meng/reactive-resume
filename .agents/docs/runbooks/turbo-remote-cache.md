# Turbo 远程缓存

main 分支的 CI 通过 Vercel Remote Cache 共享 Turbo 任务结果。同一团队的 Vercel 部署会自动使用它。Pull request 只用 Actions 缓存，恢复 main 的最新结果，因此它们构建的内容不会进入已发布的部署。

## 配置

1. 在拥有部署的 Vercel 团队中：Settings → Build and Deployment → OIDC Policies for CLI Access → 添加带自定义 issuer 和 claims 的 Turborepo CLI 策略。GitHub 预设策略曾以 `Not authorized.` 拒绝本仓库的 token：仓库使用 GitHub 不可变的 OIDC subject，`sub` 带的是 owner 和 repository 的 ID，而不是名称。
   - Issuer：`https://token.actions.githubusercontent.com`
   - Audience：`https://github.com/reactive-resume`（GitHub 默认值；action 不请求其他值）
   - Claim `sub`：`repo:reactive-resume@245328954/reactive-resume@249995750:ref:refs/heads/main`，也把 token 限制在 main 分支运行
2. 添加仓库变量 `TURBO_TEAM`，值为团队 slug（`gh variable set TURBO_TEAM --body <slug>`）。

不存储任何密钥：`vercel/setup-turborepo-remote-cache-action` 把每个 job 的 GitHub OIDC token 换成短期 Turbo token，并在 job 结束时撤销。没有 `TURBO_TEAM` 或 ref 不匹配策略时，该步骤会跳过或软失败，构建照常运行。

## 适用范围

- `ci.yml` 的 test job，仅 push 事件（main）：单元测试 `test:ci`、类型检查和浏览器套件的构建。

## 保持哈希一致

构建版本由根 `package.json` 参与哈希，因为 web 和 server 都嵌入了它的版本号；没有它，只升版本的发布提交会恢复上一次的构建结果。
