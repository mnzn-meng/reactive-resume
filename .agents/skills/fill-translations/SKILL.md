---
name: fill-translations
description: Fill missing 职页 translations across all configured web and mobile locales using parallel subagents, then prove catalog completeness. Use for “fill translations”, “complete translations”, missing locale strings, or a request to ensure translations are complete before release. Cover existing gaps unrelated to the current task unless the user explicitly narrows scope. Do not activate for ordinary prose translation or a read-only audit that forbids edits.
---

# 补齐翻译

补全所有生效 catalog 条目，包括本次功能之外的历史缺口。保留已有翻译和无关改动。技术完整性与语言质量是两件事，分开陈述。

在职页检出根目录运行。遵循其 `AGENTS.md`、命令包装脚本和当前包脚本。下列命令对应其 Lingui 6 工作流；参数有变化时查看已安装命令的 `--help`。使用现有依赖，不需要翻译服务或新依赖。

## 建立基线

1. 读仓库根的 `GLOSSARY.md`（不在本技能目录）、web 应用的 `lingui.config.ts` 和相关包脚本。从当前配置推导语言列表、源语言和伪语言，不要按固定数量判断。当前 `zu-ZA` 是生成的伪语言，不是祖鲁语翻译工作。
2. 记录 `git status --short` 和初始 diff。把 catalog 字节副本保存到检出目录之外，让保留性检查对比当前工作而非 `HEAD`。同时记录已有的编译 locale 文件。保留暂存/未暂存改动；除非另有要求，不 reset、checkout、clean、commit、push 或发布。
3. 派发 worker 之前、任何构建之前，先提取两个应用的所有源字符串：生产打包会丢掉源文本，用陈旧 catalog 构建会显示原始 message ID。

   ```sh
   pnpm lingui:extract
   ```

   它先跑 web，再跑 mobile，最后跑 `pdf:translations`。web 脚本清理过期条目并用源消息覆盖源语言；mobile 脚本还会用 web 填充空条目。这些提取改动是预期的。以提取后的基线为准，对比生效的非空目标翻译是否保留。

4. 运行两项缺失检查，即使其中一项失败也要记录各自的退出码和详细结果：

   ```sh
   pnpm --filter web exec lingui check missing --mode catalog --verbose
   pnpm --filter mobile exec lingui check missing --mode catalog --verbose
   ```

   把详细输出重定向到文件，按计数或逐语言读取；完整日志可能超过百万 token。按应用和语言盘点**所有**缺失条目。通过所属 workspace 使用已安装的 `@lingui/format-po` 做结构化盘点/编辑；空行正则会误读多行消息、头部、上下文和过期条目。每条工作项都要保留 msgid、context、译者注释和源码引用。若没有缺失条目，直接进入验证，不派发翻译 worker。

## 并行翻译

先完成 web，再给 mobile 播种，然后只翻译 mobile 剩余缺口。这样复用共享字符串，避免重复和不一致。

给 worker 分配互不重叠的整个语言文件。在可用并发范围内维持小而有限的 worker 池；按缺失条目数平衡，必要时把相关语言分组，worker 完成后补位。同一个文件绝不能有两个写入者，即使条目不同。尽可能只给 worker 缺失消息、相关已有示例和源码上下文，而不是整个 catalog。

使用环境中的委派任务工具。在 T3 Code 中检查 `orchestrator_capabilities`，继承的模型选项需要时用 `delegate_task`；除非用户要求换选，保留当前 provider/模型/选项。对互不重叠的文件使用共享检出任务：worktree 从已提交状态开始，可能缺少当前未提交的源码/catalog 改动。在支持且合适的地方使用原生 subagent。如果无法委派，就按顺序完成同样的盘点，并如实说明限制。不要创建普通的顶层对话。

给每个 worker 下面的简报，并替换成确切路径和条目：

> 只补全这些归属文件中的空的目标翻译：[路径]。依据这份提取后的清单工作：[条目/计数]。含义不明时读仓库根的 `GLOSSARY.md`、现有语言术语、注释和引用的 UI。为每种语言翻译成自然的界面用语。保留 ID、context、源消息、已有非空翻译、头部、引用和无关改动。保留命名占位符、ICU 变量名/类型、select 键、精确数字分支、`other` 分支、复数 `#`、富文本标签的编号索引/配对、字面 URL/配置标识符和品牌。按目标语言调整复数类别。词序变化时让标签跟紧对应含义。使用已安装的 PO 解析/序列化工具；检查往返 diff。只有真正共用的词、品牌和字面量才可以照抄英文，绝不能借此掩盖缺口。你只负责翻译编辑：不做提取、播种、全局格式化、编译、提交或清理。其他 worker 共享这个检出。返回路径、填充计数、未解决 ID、不确定点和实际运行过的检查。完成全部分配条目，或说明阻塞原因；不要声称全局完成。

父 agent 按清单跟踪完成情况，复核返回的 diff/计数并解决失败。仅凭 worker 摘要不能算证据。只重试失败的文件/条目，不重跑成功批次。

每个 web worker 完成后，由父 agent 播种一次：

```sh
pnpm --filter mobile exec node scripts/seed-locales.mjs
pnpm --filter mobile exec lingui check missing --mode catalog --verbose
```

把 mobile 剩余缺口拆成互不重叠的文件，按同样流程处理。已有非空 mobile 翻译保持权威。所有 worker 完成后再运行共享命令。

## 验证完成

先运行 `pnpm locales:diff`（base 不是 `origin/main` 时加 `--base <ref>`；它对比 merge base）。它解析所有 web 和 mobile catalog，发现翻译丢失（非空变空）以及新增或改动翻译中的占位符、ICU 参数或编号标签不匹配就失败，允许目标语言省略的复数形式；它列出改动翻译，统计新增未翻译和移除的消息。不要写一次性的 PO 对比脚本。它的 base 是已提交历史，所以还要确认基线中保存的提取期翻译没有丢失。对照原始源消息复核新增消息。语法合法的消息仍可能漏掉变量，仅编译不够。复核术语表敏感措辞和可疑的与源文相同的翻译。

运行下面每一道关卡并记录结果。这些命令针对**整个 catalog**，不是改动语言或改动源文件：

```sh
pnpm lingui:check
pnpm locales:diff
pnpm --filter web exec lingui check missing --mode catalog --verbose
pnpm --filter mobile exec lingui check missing --mode catalog --verbose
pnpm --filter web exec lingui compile --strict
pnpm --filter mobile exec lingui compile --strict
pnpm pdf:translations
pnpm --filter @zhiye/tooling test locales/section-titles.test.ts
pnpm lint:agent
pnpm format:check
git diff --check
```

`lingui:check`（两个应用的 `check sync`，也在 CI 中运行）证明 catalog 反映当前源；陈旧但填满的 catalog 不算。catalog 模式的缺失检查证明每个目标 catalog 在回退**之前**已填满。默认缺失检查和 `compile --strict` 允许回退，不能替代它。编译增加 ICU 语法和打包校验。工具测试必须真的执行测试；零测试不算证据。

编译会写入 locale `.js` 文件。编译前备份现有输出字节并记录原本不存在的输出路径。检查后把已有输出恢复为完全相同的字节，只删除本次调用创建的文件。原本未跟踪的输出要保留。如果验证期间其他进程改动了输出，保留其改动并报告冲突，不要覆盖。保留生成的 PDF 分区标题和 Present 标签改动，它们是受维护的产物。对照初始基线检查最终 status/diff。

同步失败时，检查源漂移，在 worker 结束后由父 agent 重新提取、再次播种、翻译新缺口并重复受影响的关卡。缺失检查失败就继续填充。修复翻译引入的语法/占位符错误。无关的既有失败单独报告；不要改 lint 策略、回退配置、源字符串或语言列表来制造通过。不要管道吞掉退出码，也不要把部分执行、超时或未运行的检查当作通过。

当所有配置的 web 和 mobile catalog 已同步、所有 catalog 模式缺失检查归零、改动消息保留运行时结构、严格编译和派生产物检查通过、无关工作完好时停止。若有阻塞，报告确切未完成的应用/语言/消息数量和失败或未运行的关卡；不要声称完成。

## 汇报

交接要简短：按应用和语言统计填充条目；最终缺失计数；通过或失败的 check/命令；尚未解决的语言不确定性。说明是否做过母语审阅。只有实际派发过 worker 才提并行。干净的 catalog 只证明技术完整性，不证明母语质量、浏览器/原生行为、部署或发布就绪。除非用户另有要求，保持改动未提交。
