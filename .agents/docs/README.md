# Agent 文档

供职页编码 agent 使用的受版本控制参考资料。这里的内容都在 git 中，每个 worktree 都有。`pnpm check:agent-docs` 会检查这些文档里提到的仓库路径是否存在。

| 路径               | 内容                                                       |
| ------------------ | ---------------------------------------------------------- |
| `issue-tracker.md` | Linear `RX` 工单与 GitHub issues：读规范、状态、标签、分支 |
| `decisions/`       | 决策记录：决定了什么、为什么、什么情况会重新讨论           |
| `research/`        | 决策背后的调查；属历史记录，里面的路径可能已不存在         |
| `runbooks/`        | 维护者操作流程：Turbo 远程缓存                             |

## 什么放哪里

- **长期有效且可公开**（约定、runbook、决策）：放这里。文件名按主题命名，绝不用工单号；`check:agent-docs` 会拒绝文件名中的工单 ID。
- **领域指南**：在对应领域目录放 `AGENTS.md`，旁边放 `CLAUDE.md` 符号链接，并登记在根 `AGENTS.md`。
- **工单记录**（交付日志、交接、评审结果、证据）：写在 Linear issue 的评论里。
- **维护者私有记录**（商店账号、密钥位置、生产拓扑、个人数据）：放在仓库外，维护者机器的 `~/Projects/reactive-resume-private/`。绝不提交到这里。
- **仓库技能**：`.agents/skills/<name>/SKILL.md`。只有 `.gitignore` 中放行的技能才被跟踪。

新决策记录取下一个编号：`decisions/<NNNN>-<topic>.md`，带 `Status:` 行和注明日期的决策。
