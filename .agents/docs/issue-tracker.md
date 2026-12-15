# 工单系统

计划中的工作放在 **Linear**，团队 **职页**（key `RX`）：工单是 `RX-<n>`，规范是 issue 描述及其评论和附件。公开的错误报告与功能建议通过 `reactive-resume/reactive-resume` 上的 **GitHub issues** 进入；用 `gh issue view <n> --comments` 查看。

## 读写 Linear 工单

- **Claude Code** 配合 Linear connector：`get_issue`（描述）、`list_comments`（讨论；`get_issue` 不含）、`get_attachment`、`extract_images`（内嵌截图）、`save_comment`、`save_issue`。
- **Shell 或 Codex**：用 Composio CLI。连接了多个 Linear 账号，所以始终传 `--account`；别名和工作区 ID 在维护者私有记录 `~/Projects/reactive-resume-private/ops/linear.md` 中。

```sh
composio execute LINEAR_RUN_QUERY_OR_MUTATION --account <alias> -d '{
  "query_or_mutation": "query { issue(id: \"RX-123\") { id identifier title description state { name } labels { nodes { name } } branchName comments { nodes { body createdAt } } attachments { nodes { title url } } } }",
  "variables": {}
}'
```

`issue(id:)` 接受 `RX-<n>` 标识符。用 `commentCreate(input: { issueId, body })` 评论，其中 `issueId` 是上面查询得到的 issue UUID。Composio 的大结果会写入一个文件，路径在响应中给出。

## 状态

| 状态        | 含义                                       |
| ----------- | ------------------------------------------ |
| Backlog     | 未排期。                                   |
| Todo        | 已排期，无人开始。                         |
| In Progress | 有人负责并正在做。                         |
| In Review   | 已有 pull request 正在评审。               |
| Done        | 已合并到 `main`。                          |
| Canceled    | 不会做。`Duplicate` 表示已有其他工单覆盖。 |

## 标签

- **类型**：`Bug`、`Feature`、`Improvement`。
- **负责 agent**：`Claude`、`Codex` 或 `DeepSeek` 表示哪个 agent 线程负责该工单。除非所有者重新指派，不要动标给其他 agent 的工单；通过 Linear 评论协调。

## 约定

- 分支：`feature/rx-<n>`（Linear 的 `branchName`）。在 pull request 正文里提及 `RX-<n>`。
- 工单记录（交付日志、交接、评审结果、证据）写在 Linear issue 的评论中，绝不写进本仓库文件。比工单更长期的知识放进 `.agents/docs/`（见其 `README.md`）。
