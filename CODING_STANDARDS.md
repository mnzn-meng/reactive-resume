# 编码规范

职页改动的评审规则。机械规则由工具强制，评审者只需确认已运行：
`pnpm check:affected`（类型检查、测试、包边界、lint、格式）、`pnpm lingui:check`、`pnpm locales:diff`、
`pnpm check:agent-docs`。以下各条都需要判断。逐条应用到 diff，并按文件和行号报告每处违规。

## 兼容性

- **迁移**：`migrations/` 中生成的 SQL 与 schema 改动一致，在有数据的表上安全，且没有显式迁移路径时不删除或重写数据。

## 归属与安全

- 代码放在根 `AGENTS.md` 归属表指定的位置。工作流相关的 UI 留在对应 web feature；`packages/ui` 只放通用原语；`packages/utils` 只放没有领域包归属的工具。
- 认证过程使用 `protectedProcedure`，功能逻辑要校验调用方拥有其读取或修改的每一项资源，包括输入里嵌套的 ID。服务端代码复用共享认证解析，不新建认证路径。
- 源码、fixture、日志和测试产物中不得出现凭据、个人简历数据或生产标识。
- 公开部署中不安全的 OAuth 重定向与 AI base URL 开关保持关闭；新代码不放宽它们的限制范围。

## 用户可见文案

- 所有用户可见字符串都通过 Lingui 宏，两个应用的 catalog 都要重新提取。
- 错误文案不带人称，并给出恢复步骤："Couldn't save your changes. Try again." 避免 "We couldn't"、"Please"、"successfully"、"Oops"、"Something went wrong"。
- 所有元素用句式大小写；功能名（Check、Fit、Knowledge）保留大写。源字符串用美式拼写。术语用 "photo"、"timezone"。
- 改写已有 msgid 会让所有语言的翻译失效；本次改动要补回翻译或说明为何不补。

## 测试

- 新增或扩展的测试要保护现有测试覆盖不到的真实行为，并能对可信的回归失败。断言如果只是重述常量或重复另一个测试的契约，应删除而不是添加。
- 生产代码中不加仅供测试用的缝。
- 依赖数据库的套件必须真正运行而非跳过：检查是否用了 `pnpm test:db exec` 或 CI。

## 改动形态

- 在共享函数里修复根因，让所有调用方受益，而不是只改一个调用点。
- 不做投机抽象：不建只有一个实现的接口，不加没人设置的选项，不留未使用的导出。
- 显式 props 的 React 组件使用命名 props 类型（`type FooProps = {...}`）。
- 简历数据结构改动按顺序更新：`packages/schema`、API DTO（`packages/api/src/dto`）、导入器、PDF 渲染，最后是 Web 表单。
- 描述改动行为的文档在同一次工作中更新：用户可见行为更新 `docs/` 指南，工作流和路径更新 agent 文档。
