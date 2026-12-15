---
name: release
description: Use when releasing a new version of 职页 — bumping the version, writing the release notes, creating the GitHub release, or when asked to "cut a release" / "release vX.Y.Z".
---

# 发布职页

一条流水线：升版本 → 写发布说明 → PR → squash 合并 → 打 tag → GitHub release。仓库已不再保存公开的 changelog，所以发布说明就是唯一的 changelog：它们放在 GitHub release 里。

## 步骤

1. **界定范围。** 上一个 tag：`git tag --sort=-creatordate | head -1`。改动：`git log vPREV..HEAD --format='%h %s'`。若未指定新版本，与用户确认（没有重要新功能就用 patch）。
2. **如果本轮新增了用户可见字符串**，先运行 fill-translations，保证 catalog 完整。
3. **升版本**：修改根 `package.json`；它是 web 应用、服务端和 GitHub release 的发布版本。
4. **写发布说明**：在 `release-notes.md` 中按固定格式写——先用 changelog-generator 生成措辞，再整理成下面这个形状：

   ```md
   ## Highlights

   - **Bold feature lead.** 一两句话说明用户能得到什么好处，而不是怎么实现。[abc123def](https://github.com/OWNER/zhiye/commit/abc123def)

   ## 主题分区（例如 简历编辑器、导入与导出、维护）

   - 过去时条目（"已新增…"、"已修复…"、"已改进…"），带 commit 链接。[abc123def](https://github.com/OWNER/zhiye/commit/abc123def)

   **完整变更**：[vPREV...vX.Y.Z](https://github.com/OWNER/zhiye/compare/vPREV...vX.Y.Z)
   ```

   约定：发布日期取 tag 日期，出现时一律用序数形式（"7th July 2026"）；每条都要把 commit 链成 `[shortsha](commit url)`；按主题分组，Highlights 在前；面向应用用户写，不面向贡献者。相关时用 handle 感谢外部贡献者。

5. **跑检查**：`pnpm check`、`pnpm typecheck`、`pnpm test`。
6. **PR**：非 draft，目标 `main`。合并、打 tag、发布之前，向用户准确展示将要执行的内容（版本、commit SHA、发布说明），等明确同意。正文写简短摘要加改动要点。**标题、正文和提交里都不出现 Claude/Codex/AI。** CI 通过后再 squash 合并，然后等 `main` 上的合并后检查通过（`gh pr checks --watch`，再看 main 的运行）。
7. **用更新后的 `main` 打 tag 并发布**：

   ```bash
   git checkout main && git pull
   git tag vX.Y.Z && git push origin vX.Y.Z
   gh release create vX.Y.Z --title vX.Y.Z --notes-file release-notes.md
   ```

   之后删除 `release-notes.md`；它不提交。

8. **可选，按需**：基于 Highlights 起草 LinkedIn/Reddit 公告。

## 常见错误

| 错误                                                | 实际情况                                     |
| --------------------------------------------------- | -------------------------------------------- |
| 在 `packages/*`、`apps/web` 或 `apps/server` 升版本 | 只有根 `package.json` 带发布版本。           |
| 提交 `release-notes.md`                             | 说明属于 GitHub release，不属于仓库。        |
| 发布说明里写实现术语                                | 读者是终端用户；要描述好处。                 |
| squash 合并落地前就打 tag                           | tag 打在 `main` 的合并提交上，绝不是分支上。 |
| 说明里用 ISO 日期                                   | 格式是序数日期："7th July 2026"。            |
