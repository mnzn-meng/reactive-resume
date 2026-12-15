# 术语表

职页界面中反复出现的词到底是什么意思。

这个文件存在的原因是：多数界面都是从简短、孤立的字符串翻译过来的。译者（无论人还是机器）看到 `Board` 或 `Resume` 时没有上下文句子，就會挑英语中最常见的意思，然后译错。下面每个词条都至少在一个已发布语言中这样错译过。

**如果你在翻译，先在这里查该词再动手。** 当英文词有一个常见含义_不是_这里所用的含义时，会明确列出错误含义。

词条按所属产品部分分组。源码引用指出字符串的定义位置；本文件不够用时，可以读周围代码。

## 始终不翻译

产品和技术名称保持英文（如果 catalog 中已有统一译名/音译，则沿用）：

职页、GitHub、Docker、PostgreSQL、Better Auth、TanStack、Microsoft Word、
PDF、DOCX、JSON、CSV、API、oRPC、SSO、CSS、URL、JSON Resume。

同样保持 LinkedIn、Discord、Figma、Claude Desktop、PDF.js、models.dev、iOS、MIT License
和 WCAG 2.1 AA 不变。**Word** 在表示导入或下载格式时指 **Microsoft Word**；不要译成普通名词“单词”。

示例文档和招聘启事中的人名也是专名：陈默、云集电商、合信支付、云启云、
浙江大学、Lumen、Fieldnote、Northwind Labs 和 Parcel & Co. 这些名字保持原样，包括出现在长句中时。翻译周围的职位名称和描述，不翻译人名、公司名和机构名。示例中的地名如 杭州、Lisbon 和 Porto 也保留。

配置标识如 `ENCRYPTION_SECRET`、文件扩展名、示例邮箱地址和字面 URL 是语法，不是可翻译文本。保持原样。

AI 服务商名称是品牌名，保持英文：OpenAI、Anthropic Claude、Google
Gemini、Vercel AI Gateway、OpenRouter、Mistral AI、Cohere、xAI Grok、Groq、DeepSeek、Together.ai、
Fireworks、Cerebras、Perplexity、Ollama。

模板名描述版式长什么样，所以像其他界面词一样翻译：Sidebar、Ledger、Margin、Portrait、Compact、Midnight、Frost、Classic、Fresh、Column、Crisp、
Standard、Editorial、Spark、Minimal、Academic、Business、Studio。存储的模板 id 仍沿用发布时的借用名（azurill、bronzor、…）；id 只用于存储，从不展示，也从不翻译。

## 文档

**Resume** — 应用构建的求职文档。始终是名词。
不是动词“恢复/继续/重新开始”。这是 catalog 中最常见的错译：很多语言把单独的 `Resume` 标签译成动词。
在 `application-form-sheet.tsx` 中，该标签表示附在求职申请上的简历。
如果某语言的惯用说法是 CV，就用 CV。

**Resumes** — 上面的复数。指用户的文档列表。

**Builder** — 编写简历的编辑器。是工具，不是建筑工人或建造者。

**Template** — 简历的视觉设计。不是机器学习意义上的“模型”，也不是“样例/示例”文档。有些语言中“模板”的词和“模型”相同，要小心：应用把“model”单独用于 AI 模型。

**Section** — 简历的一个区块，如 Experience 或 Education。不是法律条款或文档章节。

**Item** — 分区内的一条记录，例如一份工作或一个学位。故意用泛称。不是“产品”“文章”或“栏”。

**Page** — 渲染后简历的一张物理页。不是网页。

**Columns** — 简历版式的栏数。不是数据库或电子表格的列。

### 简历分区名

这些是内置分区预设，定义在 `apps/web/src/libs/resume/section.tsx`。按目标语言简历的惯用标签翻译：

**Basics** — 姓名、联系方式和 headline。不是“基础”或“基本设置”。

**Headline** — 姓名下方的一行职业头衔，如“前端开发者”。是职位头衔，不是街道地址，也不是报纸或文档标题；某个 catalog 把它译成“地址”，用户就把街道填了进去。

**Summary** — 简历顶部的简短自我陈述。不是应用的摘要，也不是 AI 生成的摘要。

**Profiles** — 用户社交和专业账号的链接（LinkedIn、GitHub）。复数。与下面的 **Profile** 不同，后者是用户自己的账号页。两者不是一回事，多个 catalog 把它们合并成了一个词。

**Volunteer** — 志愿经历。是命名分区的名词，不是动词“自愿做”。

另有：Experience、Education、Skills、Languages、Awards、Certifications、Interests、Projects、
Publications、References、Custom。

## 申请跟踪

**Applications** — 用户已投递的求职申请。不是软件应用、app 或程序。经常被误译成软件含义。

**Board** — 申请看板视图，按阶段分栏排列。不是董事会、委员会、木板或公告栏。

**Stage** — 申请在流程中的位置（已投递、面试中、offer、被拒）。不是戏剧舞台或施工阶段。

**Show closed applications** — 显示处于最终 Closed 阶段的求职申请。是祈使动作，不是“关闭的演出/展览”。

**Search or run a command…** — 打开命令面板查找条目或执行应用命令。“Run”指执行软件，绝不是身体移动。

**No resume selected** — 求职表单或提交确认中的空文档选择器。**No documents attached** 描述的是没有关联简历的申请行。两者说的都是文档，绝不能译成“没有人”。

**Source** — 用户在哪里发现招聘信息（招聘网站、内推、公司官网）。单数，且专属于一次申请。不是源代码文件，也不是数据源。

**Posting / Job posting** — 雇主为空缺职位发布的广告，含描述和要求。不是社交媒体帖子、邮寄投递或交易记录。`Posting terms` 是那则广告里的关键词，不是条款与条件。

**Role** — 职位，可以是在申请的职位，也可以是 Experience 里的过往职位。不是戏剧角色或账号权限。`Contact role` 指联系人本人的工作，如招聘人员或招聘经理。

**Follow up / Follow-up** — 就某次申请再次联系招聘人员，或做这件事的提醒。`Follow up` 是按钮动作；`Set a follow-up` 是设置该提醒。

**Screening** — 评估候选人的初面，常是简短电话。不是体检或显示屏。

**Pipeline** — 申请经过的一系列阶段。是招聘漏斗，不是实体管道、风管、导管或石油管线。有七个语言把它译成了水管。

**Table** — 申请的表格视图，是 Board 和 List 旁边的视图选项之一。不是家具。

**Archive** — 在这里是动词：把申请移出活动列表。不是名词“档案”。它是菜单动作，与 **Unarchive** 配对；几乎所有语言都用了名词。

**Applied on** — 用户提交申请的日期。“Applied”是求职动词，不是“把某物涂在表面上”，也不是“应用补丁”。

**Mark rejected / Mark as…** — “Mark”是动词，设置状态。不是人名 Mark。

**Match score** — 简历与职位描述匹配得多好。是相符程度，不是体育比赛。

**Fit**，如 "Score my fit" 或 "Strong fit" — 用户与职位的契合度。不是身体健康，也不是衣服合身。

**A stretch** — 用户不太可能拿到的职位，一次有挑战的申请。不是拉伸运动。

**Notes** — 用户在申请上写的自由文本备注。与 ATS 检查器中的 **Note** 不同。

**Timeline** — 某次申请带日期的历史记录。

## AI agent

**Threads** — 与 AI agent 的对话。是消息串的意思。不是缝纫线、绳子、毛线，也不是 CPU 线程。好几个语言用了纺织品的词。

**Provider** — 用户配置的第三方 AI 服务，如 OpenAI 或 Anthropic。是服务供应商。不是医疗服务提供者，也不是养家的人。

**Model** — 从服务商处选择的具体 AI 模型，如 Claude Sonnet 或 GPT。不是 **Template**（多个语言把两者用同一个词），不是设备型号或产品变体，也不是“风格”或“模式”。

**Working resume** — 某个会话当前正在编辑的简历。“Working”描述正在处理的草稿，不是用户的就业状态。它不是工作经历，不是“工作简历”，也不是 _functional résumé_（那是一种真实且不同的简历格式）。

**Tailor** — 动词：针对具体职位描述调整简历。与裁缝或缝纫无关。

**Sources** — agent 给答案附的引用。复数，与上面申请跟踪中的 **Source** 不同。

**Draft** — agent 编辑的简历工作副本。名词。

**Patch** — agent 提出的一组 JSON Patch 操作。多数 catalog 保留英文。不是布补丁、碎布、创可贴或连接器。

## ATS 检查器

**ATS** — applicant tracking system：解析简历的招聘软件。在缩写不常见的语言中首次出现时写出全称。它不是药检、变速箱，也不是其他字母展开；至少有一个 catalog 把 `ATS Check` 译成了安非他命检测。

**Readability, Layout, Sections, Contact details, Dates, Writing** — 六个检查类别，见 `apps/web/src/features/ats-checker/messages.ts`。这里的 "Layout" 指页面几何与阅读顺序，不是编辑器里的版式设置。

**Blocker, Warning, Tip** — 检查发现的三个严重级别。

**Note** — 简历编辑器 Check 面板中信息性发现的标签。是严重级别标签，不是书面便条。与申请跟踪中的 **Notes** 无关。

**Parse / parsing** — 软件从 PDF 中读出文本。

**Bullet / Bullets** — 描述经历或成果的列表项；有时指它的列表符号。绝不是弹药。`Find weak bullets` 要求评审这些条目的措辞。

**Issue / Issues** — 可能让软件难以读取简历的发现。不是杂志期号，也不是 GitHub issue。`Open issues` 指未解决的发现。

## 账号与安全

**Passkey / Passkeys** — 替代密码的 WebAuthn 凭据，存储在用户设备或安全密钥上。**它不是密码。** 很多 catalog 用“密码”来译它，这会造成实际混乱：安全设置页上两者同时出现，用户分不清消息指的是哪种凭据。如果目标语言没有既定术语，保留英文 "passkey"，不要借用“密码”一词。

**Password** — 普通的秘密口令。始终与上面的凭据区分。

**Key** — AI 服务商的 API key，在 AI 设置中填写。不是实体门钥匙，不是键盘按键，也不是“关键/主要”那个形容词。

**Session** — 一台设备上的有效登录。

**Sign in / Sign out** — 应用选定的动词。两种说法都存在时，优先用目标语言中等价于“sign in”的说法，并沿用 catalog 已统一使用的译法。

## 导航与应用外壳

**Dashboard** — 登录后的主页面，列出简历和申请。不是汽车仪表盘、仪器面板，也不是机械意义上的控制台。

**Profile** — 用户自己的账号设置页。与上面的简历分区 **Profiles** 不同。

**Lock / Unlock** — 动词：把简历设为只读，以及解除只读。

**Tags** — 用户自定义标签，用于整理简历和申请。

**Custom** — 在 `color-picker.tsx` 中指用户自选的颜色，与预设相对。形容词。

**Public URL** — 已发布简历的可分享地址。统一用一个词；英文界面字符串写的是 "Public link"；URL 指地址本身。

## 重新设计的 workspace

这些词随重新设计的界面出现（见 `DESIGN.md`）。

**Documents** — 存放简历的资料库。复数名词，不是动词“记录”。

**Trash** — 删除的文档在此停留 30 天后才彻底清除。是地点（名词），像回收站。不是动词“丢弃”。

**Write · Design · Check** — 编辑器的三种模式，并列显示为切换项。每个都是模式名，译成简短、平行的标签。**Write** 是编辑内容，**Design** 是选择简历外观（此处为名词），**Check** 是检查软件能否读取（此处为名词，类似“检查”），不是银行支票或勾选标记。

**Download & history** — 包含下载和版本历史的抽屉面板。

**Assistant** — 页面旁的 AI 面板。它取代了原来的“AI agent”页面和“AI assistant”抽屉，现在只有一个 AI 术语。

**Proposed edit** — 助手或 Check 建议但尚未应用的修改。只有用户接受后才成为简历的一部分。**Accept** 和 **Reject** 是按钮上的祈使动词；**Out of date** 表示该行在建议提出后被手工改过。

**Version** — 文档历史中的一个已保存状态，可预览和恢复。不是软件发布版。

**Next step** — 求职申请的下一件事，如面试或跟进。

**Closed** — 申请的最终阶段，无论结果如何（未录用、撤回、接受其他 offer、无回应）。不是“关闭”或“锁定”。

**System** — 外观设置中跟随操作系统浅色/深色设置的选项。

**Type**，在 Design 或 `Font pairing` 描述中 — 指排版：所选字体及其外观。不是文档类别、性格类型，也不是动词“打字”。`Document type` 和 `Interview type` 确实指类别；`Type … to confirm` 是输入文本的动词。

**Accent / Accent colour** — 用于标题和图标的视觉强调色。不是发音口音，也不是带重音的字母。

**Fit**，用于 `Fit to one page`、`Fit page to width` 等版式控件 — 让文档适合某个页数或可用显示宽度。与 `How well do I fit this role?` 中的“契合职位”不同。

**Present**，用于 `2021 – Present` 这样的日期范围 — 持续到现在，用于当前工作或教育条目。不是礼物、出勤状态，也不是动词“呈现”。

**Sent / Submitted** — 投递求职申请时实际使用的文档。仅仅把简历或求职信关联到申请，并不表示已发送。`Version sent` 指该次提交所用的已保存文档状态。

## 读起来像形容词或名词的动词

按钮标签和 `aria-label` 字符串通常是**祈使动词**：说明控件做什么。当成名词或形容词读，就会变成胡话。这是继上面那些歧义名词之后 catalog 中最常见的错误。

**Open** — 动词。`Open AI assistant` 意思是_打开 AI 助手面板_；它不是描述一个“开着的”助手，也**不是指 OpenAI 公司**。很多 catalog 搞错了，在“一个开放的 AI……”和 _OpenAI_ 的音译之间摇摆。`Open in builder` 同理。

**Close** — 同样是动词，如 `Close AI assistant`。不是“用来关东西的助手”，也不是形容词“近的”。

**AI assistant** 是在编辑器中滑出的面板（`Open AI assistant`、`Close AI assistant`）；在职业页里同类对话是 **coach**。`/agent` 只是旧链接的重定向，不是独立界面，所以没有“AI agent”字符串需要翻译。

**Clear** — 动词：清空字段或移除筛选。不是形容词“透明”“明显”“明确”。

**Lock / Unlock** — 动词。`Unlock` 专指 `Lock` 的反义，不是 `Open` 的同义词；好几个 catalog 把两者合并，生成了两个完全相同的菜单项。

**Archive / Unarchive**、**Mark**、**Tailor**、**Duplicate**、**Import**、**Export**、**Share**、
**Star** — 作为控件标签出现时都是动词。不确定某字符串是按钮还是标题时，查看 `#:` 源码引用。

在界面用祈使式或动名词标注按钮的语言中，用那种形式，绝不用第三人称现在时。阿拉伯语里的 `Add`、`Edit` 或 `Share` 若译成 يضيف، يحرر، يشارك 会读成“他添加、他编辑、他分享”；应使用 إضافة، تعديل، مشاركة。

## 消息语法

这些不是要翻译的词，改坏它们会破坏界面：

- `{name}`, `{count}`, `{email}`, `{MAX_IMPORT}`, `{overflow}` — 值占位符。拼写完全保留，源码中出现的每一个都要保留，不要新增。
- `{count, plural, one {# item} other {# items}}` — ICU 复数。只翻译内层大括号中的文本，保留 `#`，并使用你的语言实际需要的复数类别（阿拉伯语和斯拉夫语系确实比英语多）。
- `<0>…</0>`, `<1>…</1>`, `<0/>` — 指向界面元素（如链接和粗体片段）的索引。保留每个索引并让配对一致。为调整语序可以在句中移动标签，只要它仍包裹对应的词。

缺失或改名的占位符是运行时错误，不是风格问题。

## 向本文件添加词条

译者问某个词是什么意思时，答案就属于这里。添加词条时，说明它在本应用中的含义；如果英文词有歧义，直说哪种含义是错的。
