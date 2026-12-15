---
version: 7.0.0
name: 职页 · Calm
description: A quiet desk around a bright page, drawn with soft corners, flat lists, serif titles and one obvious next step per view. Moss green marks the one primary action, selection and progress. Light and dark themes keep document paper white.
colors:
  light:
    bg: "#F8F7F3"
    surface: "#FEFDFC"
    raised: "#FFFFFF"
    sunken: "#F0EFEB"
    line: "#DFDEDA"
    line-2: "#C5C4BE"
    control-border: "#888680"
    ink: "#1C1B15"
    ink-2: "#4F4D47"
    ink-3: "#6D6C65"
    accent: "#337344"
    accent-hover: "#206133"
    on-accent: "#F7FEF8"
    accent-soft: "#DCF2DF"
    accent-text: "#195C2E"
    danger: "#BA3630"
    danger-fill: "#BA3630"
    danger-soft: "#FFE7E4"
    danger-text: "#A92321"
    warn: "#D29922"
    warn-mark: "#B37A1A"
    warn-soft: "#FCEDCD"
    warn-text: "#81520A"
    warn-ink: "#22190A"
    info-soft: "#E0F1FF"
    info-text: "#1D5B92"
  dark:
    bg: "#100F0C"
    surface: "#171613"
    raised: "#1F1E1A"
    sunken: "#0B0A08"
    line: "#2C2B27"
    line-2: "#494843"
    control-border: "#73726C"
    ink: "#EFEEEB"
    ink-2: "#BCBAB5"
    ink-3: "#979590"
    accent: "#6FC082"
    accent-hover: "#83D494"
    on-accent: "#07150A"
    accent-soft: "#1A3520"
    accent-text: "#8FD89E"
    danger: "#D9544B"
    danger-fill: "#C23F38"
    danger-soft: "#47211D"
    danger-text: "#FDA297"
    warn: "#E4B750"
    warn-mark: "#E4B750"
    warn-soft: "#3E2D10"
    warn-text: "#EFCC83"
    warn-ink: "#22190A"
    info-soft: "#192F46"
    info-text: "#9DC9F7"
  paper: "#FFFFFF"
  stages:
    saved: "#908C7F"
    applied: "#5590CC"
    screening: "#00A0A6"
    interview: "#AF8433"
    offer: "#579F68"
    closed: "#C67067"
typography:
  display: { fontFamily: Instrument Serif, fontSize: 44px, lineHeight: 48px, fontWeight: 400, letterSpacing: -0.01em }
  big-number: { fontFamily: Instrument Serif, fontSize: 40px, lineHeight: 44px, fontWeight: 400 }
  root-title:
    { fontFamily: Instrument Serif, fontSize: 34px, lineHeight: 40px, fontWeight: 400, letterSpacing: -0.005em }
  page-title: { fontFamily: Instrument Serif, fontSize: 28px, lineHeight: 34px, fontWeight: 400 }
  section-title: { fontFamily: Instrument Serif, fontSize: 22px, lineHeight: 28px, fontWeight: 400 }
  heading: { fontFamily: Figtree, fontSize: 20px, lineHeight: 28px, fontWeight: 600 }
  section-heading: { fontFamily: Figtree, fontSize: 17px, lineHeight: 24px, fontWeight: 600 }
  label: { fontFamily: Figtree, fontSize: 15px, lineHeight: 22px, fontWeight: 600 }
  row-title: { fontFamily: Figtree, fontSize: 15px, lineHeight: 22px, fontWeight: 500 }
  body: { fontFamily: Figtree, fontSize: 15px, lineHeight: 24px, fontWeight: 400 }
  ui: { fontFamily: Figtree, fontSize: 14px, lineHeight: 20px, fontWeight: 400 }
  small: { fontFamily: Figtree, fontSize: 13px, lineHeight: 18px, fontWeight: 400 }
  field-label: { fontFamily: Figtree, fontSize: 13px, lineHeight: 18px, fontWeight: 500 }
  caption: { fontFamily: Figtree, fontSize: 12px, lineHeight: 16px, fontWeight: 500 }
  eyebrow: { fontFamily: Figtree, fontSize: 12px, lineHeight: 16px, fontWeight: 600 }
  mono: { fontFamily: Geist Mono, fontSize: 12px, lineHeight: 16px, fontWeight: 500 }
rounded:
  xs: 6px
  sm: 8px
  md: 10px
  lg: 12px
  xl: 16px
  2xl: 20px
  3xl: 20px
  4xl: 20px
  paper: 2px
  full: 999px
spacing: [4, 8, 12, 16, 20, 24, 32, 40, 48, 64]
layout:
  app-sidebar: 248px
  content-max: 1040px
  row: 56px
  editor-bar: 56px
  editor-panel: 400px
  sheet: 440px
  sheet-detail: 480px
  dialog: 480px
motion:
  quick: 120ms
  standard: 200ms
  emphasized: 320ms
  easing: cubic-bezier(0.2, 0.8, 0.2, 1)
  exit: 70% of the entering duration
  movement-easing: cubic-bezier(0.77, 0, 0.175, 1)
marketing:
  typography:
    display: { fontFamily: Instrument Serif, fontWeight: 400 }
    write-title: { fontFamily: Instrument Serif, fontSize: "clamp(72px, 9vw, 160px)", lineHeight: 0.9, fontWeight: 300 }
    numeral:
      {
        fontFamily: Instrument Serif,
        fontSize: "clamp(56px, 7.5vw, 136px)",
        fontWeight: 300,
        fontVariantNumeric: tabular-nums,
      }
    body: { fontFamily: Instrument Serif, fontSize: "16–21px", lineHeight: "1.45–1.5", fontWeight: 400 }
    accent: { fontFamily: Instrument Serif, fontStyle: italic, color: accent-text }
    label: { fontFamily: Figtree, fontSize: 13px, fontWeight: 500 }
  colors:
    graphite: { light: "oklch(0.38 0.01 95 / .3)", dark: "oklch(0.9 0.01 95 / .18)" }
    night-1: "oklch(0.24 0.03 265)"
    night-2: "oklch(0.15 0.02 265)"
    night-accent: "oklch(0.8 0.13 150)"
    star: "oklch(0.72 0.14 80)"
    receipt: "#FDFCF8"
    bulb-glass: "oklch(0.95 0.11 92)"
    bulb-filament: "oklch(0.7 0.16 60)"
  shadow:
    paper:
      light: "0 1px 2px oklch(0.2 0.01 95 / 0.12), 0 40px 80px -30px oklch(0.2 0.01 95 / 0.5), 0 0 0 1px oklch(0.2 0.01 95 / 0.04)"
      dark: "0 1px 2px oklch(0 0 0 / 0.5), 0 40px 80px -30px oklch(0 0 0 / 0.8)"
  motion:
    pull-easing: cubic-bezier(0.3, 1.7, 0.5, 1)
  doodles: { opacity: { light: 0.92, dark: 0.8 }, darkFilter: "brightness(0.92)" }
---

## 概览

职页使用“Calm”：一张明亮纸页周围安静的书桌，以柔和圆角、扁平列表和每个视图一个明确的下一步构成。它保留 Desk & Paper（第 6 版）的颜色、字体家族、阴影、动效和语气，替换的是形状、间距、层级与布局规则。

本参考覆盖应用、AI 功能和首页。首页使用相同的圆角比例和控件（见“营销站”）。实现细节在下文点名的源码文件中。

九条原则指导决策：

1. **一个明确的下一步。** 每个视图一个 `accent` 按钮。当一件事最重要时，根级页面以 hero 卡片引导。
2. **衬线承载层级。** Instrument Serif 标题安排页面秩序，分区不需要框，也不需要 eyebrow 标签。
3. **扁平列表，不是卡片盒。** 内容是页面上的行，由细线分隔：一个标题、一行安静的说明、末尾一件事。
4. **留出呼吸空间。** 页面边距 40px，行高 56px，每个分区标题上方 32px。
5. **页面就是界面。** 编辑时文档保持可见且全尺寸；面板轮流出现在旁边，绝不遮挡它。
6. **不丢东西。** 边输入边保存。可逆操作立即发生并可用 Undo；只有永久删除才询问。
7. **文字胜于颜色。** 阶段是一个圆点加名称；状态是带文字的徽标。
8. **AI 提议，你来决定。** AI 修改以编号提案呈现。没有 AI 的界面说明没有它也能做什么，并给出一个“设置 AI”动作。
9. **所有人都能到达。** 每个控件都能用键盘操作、显示焦点，每次拖拽都有菜单替代方式。

简历模板保留它们的宝可梦名称、字体和配色。应用的排版和控件样式不决定模板外观。

## 文案

- 一律句式大小写。不用全大写、emoji 和感叹号。
- 朴素而具体：先说发生了什么，再说下一步（“无法导出 PDF。你的改动已保存。请重试。”）。
- 第二人称。产品从不说“我们”；只有助手和教练在自己的回复里说“我”。
- 固定词汇：收藏职位 · 移到回收站（可逆）· 永久删除 · 打开 · 撰写、设计、检查、分享 · 设置 AI。与 `GLOSSARY.md` 冲突时以它为准。

## Token

`packages/ui/src/styles/globals.css` 在 `:root` 定义浅色 token，在 `.dark` 定义深色覆盖。OKLCH 值是权威的；front matter 列出近似的 sRGB 值。Tailwind 暴露语义工具类，如 `bg-bg`、`bg-surface`、`border-line`、`text-ink` 和 `bg-accent`。

- **表面：** `bg` 用于应用桌面；`surface` 用于面板和卡片；`raised` 用于菜单、对话框和输入框；`sunken` 用于凹槽、轨道和页面画布。
- **边框：** `line` 用于分隔线和所有元素的默认边框；`line-2` 用于装饰线和安静轮廓（次级按钮、轮廓徽标、虚线空状态、chip）；`control-border` 用于人们必须找到的边缘：输入框、复选框、单选、代码块、聊天输入框，以及关闭状态的开关和滑块轨道。`control-border` 在两种主题的所有表面上保持 3:1；`line-2` 不保证，所以绝不作为控件唯一边缘。
- **文字：** `ink` 用于主要文字，`ink-2` 用于次要文字，`ink-3` 用于元数据和占位符。不要使用更浅的文字 token，并检查着色背景上的对比度。
- **信号：** `danger` 用于错误和不可逆操作；`danger-fill` 填充永久删除按钮；`warn-mark` 用于必须在 `bg` 上保持 3:1 的警告标记；`warn` 用于需要评审的问题；`warn-ink` 用于实心 `warn` 填充上的文字，如问题标记数字；`info-soft` 和 `info-text` 用于中性指引。成功使用 `accent-soft` 和 `accent-text`。
- **浮层：** `hover` 和 `press` 是半透明交互状态；`scrim` 和 `scrim-sheet` 让层背后的背景变暗。
- **纸：** `--paper` 在两种主题中都保持白色。切换应用主题不得反转文档。
- **强调色稀缺：** `accent` 只填充视图中唯一的主按钮、选中控件和焦点环。选中态用 `accent-soft` 配 `accent-text`，绝不用填充。在 `accent-soft` 上，把 `ink-3` 提升为 `ink-2`。
- **阶段：** `stage-saved`、`stage-applied`、`stage-screening`、`stage-interview`、`stage-offer` 和 `stage-closed` 标识申请阶段。它们只作为阶段名旁的一个圆点（或步骤条的色条）出现。

应用代码中使用语义 token。旧名称如 `background`、`foreground`、`primary`、`muted` 和 `sidebar-*` 已不再定义。

## 排版

front matter 记录应用字号体系。每种样式是 `globals.css` 中的一个工具类：`t-display`、`t-big-number`、`t-root-title`、`t-page-title`、`t-section-title`、`t-heading`、`t-section-heading`、`t-label`、`t-row-title`、`t-body`、`t-ui`、`t-small`、`t-caption`、`t-eyebrow`、`t-mono`。

- **Instrument Serif** 承载层级：五个顶层页面（今天、文档、申请、职业、设置）用 `root-title`（34），从列表进入的页面用 `page-title`（28），分区、对话框、抽屉标题和空状态用 `section-title`（22），统计用 `big-number` 和 `display`。它只有一种字重（400 和斜体）：绝不要设成半粗或粗体，浏览器会伪造。
- **Figtree：** 所有功能性文字。默认 `ui`（14/20），阅读用 `body`（15/24），行和栏中用 `row-title` 与 `label`（15），hero 用 `heading`（20），面板内用 `section-heading`（17），第二行用 `small`（13），徽标用 `caption`（12）。
- **Geist Mono：** 快捷键、URL、slug、文件名和数字。使用 `font-mono`。
- 不用全大写标签或标题式大写。页面上不放 eyebrow 标签：`eyebrow` 只作为菜单和命令面板内的分组标签保留。
- 字段标签 13px、中等字重、`ink-2`，在 40px 控件上方留 6px 间距。
- 渲染的富文本（助手和教练回复、富文本编辑器）使用 shadcn Typeset：`packages/ui/src/styles/typeset.css`，这是一份读取应用 token 的自有副本。用 `typeset` 加一个预设包裹内容：`typeset-chat` 或 `typeset-field`。它只给这些界面实际渲染的元素设样式（没有图片、`kbd`、`details`、定义列表或数学公式）。用 `not-typeset` 让组件退出。务必加预设：两者都把标题设为 Figtree，而裸 class 会把标题设为 Instrument Serif 600，那是浏览器伪造的字重。两个预设中每个块都保留其首字母的方向。
- 触摸输入使用至少 16px 文字，防止 iOS 缩放。
- 字体通过 `@fontsource-variable/figtree`、`@fontsource/instrument-serif` 和 `@fontsource-variable/geist-mono` 本地打包提供。

## 图标

应用图标通过 `@zhiye/ui/components/icon` 的 `Icon` 使用 **Phosphor**（regular 字重）。`Icon` 接受字形的 Phosphor 名称（`x`、`gear-six`、`magnifying-glass`），与 [Phosphor 目录](https://phosphoricons.com)和简历图标使用相同名称。要使用其他字形，把它加入该文件的 `icons` map。

桌面用 20px 图标，触摸界面用 24px。默认 regular 字重；filled 只出现在选中的导航项上。`sparkle` 只标记 AI，不用于其他事物。营销插画可以使用 filled 图标，例如 GitHub 星标。

图标配文字。返回、关闭、更多、撤销/重做、历史、助手和缩放控件可以用 `IconButton`，它要求有无障碍标签，并提供带可选快捷键的 tooltip。`Icon` 是装饰性的（`aria-hidden`），按字号缩放，所以容器可以用 `text-*` 调整它。方向箭头、chevron、撤销和重做在 RTL 布局中镜像。

简历内的图标使用保存在简历数据中的 Phosphor 名称，由 Phosphor web font 绘制；它们与应用图标保持分离。

## 间距、形状与层级

- **间距：** front matter 中的 4px 比例。页面边距 40px（640–1023 为 32px，640 以下为 16px），分区标题上方 32px，页面主栏与侧栏之间 48px。
- **圆角：** `rounded-xs` 6 用于徽标、复选框和按键 · `rounded-sm` 8 用于 chip、小按钮、菜单项和头像 · `rounded-md` 10 用于按钮、输入框、图标按钮和侧栏项 · `rounded-lg` 12 用于大按钮、分段控件、菜单、toast、callout 和看板卡片 · `rounded-xl` 16 用于卡片、hero 和输入框 · `rounded-2xl` 20 用于对话框、抽屉和命令面板 · `rounded-full` 用于开关、单选和圆点。**纸保持方正：**文档页面和缩略图用 `rounded-paper`（2px）。
- **卡片只允许出现在三处：** hero、对话框和抽屉、看板卡片。其余都是行。
- **层级：** `shadow-e1` 用于卡片和选中分段；`shadow-e2` 用于菜单和浮层；`shadow-e3` 用于对话框、抽屉和 toast；`shadow-page` 用于编辑器纸张。
- **控件：** 按钮高度 28px（`sm`）、36px（`default`）和 44px（`lg`）。图标按钮 36px（小的 28px）。输入框 40px，分段 36px，标签条 40px，菜单项 36px，侧栏项 40px，列表行至少 56px（`--row`），编辑器栏 56px。触摸设备上输入框和默认按钮增长到 44px（自行设定高度的按钮保留其高度；输入框旁的控件与它对齐）；`touch-target` 把较小控件的点击区域扩展到至少 44×44px，并需要有定位的宿主（`relative`），否则它的覆盖层会盖到最近的定位祖先并抢走点击。触摸屏幕上隐藏快捷键帮助条目。
- **布局变量：** `--app-sidebar: 248px`、`--content-max: 1040px`、`--row: 56px`、`--editor-bar: 56px`、`--editor-panel: 400px`、`--sheet: 440px`、`--sheet-detail: 480px`、`--dialog: 480px` 和 `--assistant: 400px`。

## 布局

- **仪表盘：** 侧栏（248）加一个 40px 边距的页面。阅读内容止于 `--content-max`（1040）；表格和看板可以更宽。侧栏依次是搜索（⌘K）、今天、文档、申请、职业，然后是回收站、快捷键（?）和打开设置的账号行。每个页面拥有自己唯一的主操作；没有全局“新建”按钮。
- **编辑器：** 顶部栏（56），侧面一个面板（400），画布在 `sunken` 上、纸张居中。一次只有一个面板：选择分区会替换大纲，选择条目会替换分区；助手和版本历史占据面板的位置，所以页面永不缩小。
- **设计设置**分为七个具名类别：模板、布局、条目、排版、颜色、页面和自定义 CSS。没有“高级”杂项桶。字体是一个可搜索 combobox，扁平且按 A 到 Z 排列。
- **分区导轨：** 页面内 200px 导航（设置、某次申请的工作区），选中态为中性（`hover` 背景、`ink`），绝不用绿色。
- **抽屉**从行末方向在窗口内浮 8px；对话框在 `scrim` 上居中，宽 480px（两字段一行时 560px）。
- **宽度：** 四个区间，各一条规则。

|            | 640 以下                                                    | 640 到 1023                                                     | 1024 到 1279              | 1280 及以上                             |
| ---------- | ----------------------------------------------------------- | --------------------------------------------------------------- | ------------------------- | --------------------------------------- |
| 导航       | 标签栏，高 64：今天、文档、申请、职业。搜索和账号在各页页头 | 导轨，宽 64：相同位置用图标加 tooltip，再有回收站、快捷键和账号 | 侧栏，248                 | 侧栏，248                               |
| 页面       | 16 边距，单栏                                               | 32 边距，单栏                                                   | 40 边距；侧栏内容跟随主栏 | 40 边距，1040 阅读宽度，主栏加 360 侧栏 |
| 列表与表格 | 64 的行；表格变成行                                         | 表格保留三个主要列                                              | 完整表格                  | 完整表格                                |
| 文档       | 带缩略图的行                                                | 网格，每行三个                                                  | 网格，每行三个            | 网格，每行四个                          |
| 编辑器     | 栏，然后一次一个视图；模式在底栏                            | 页面旁 380 面板                                                 | 400 面板；助手是图标      | 400 面板；所有标签都显示                |
| 对话框     | 底部抽屉，全宽                                              | 居中，480 或 560                                                | 同左                      | 同左                                    |
| 侧抽屉     | 底部抽屉                                                    | 从行末方向，440（详情 480）                                     | 同左                      | 同左                                    |
| 命令面板   | 全屏                                                        | 600 宽，居中                                                    | 同左                      | 同左                                    |

## 状态与确认

- **空**状态说明用途并给出一个动作；在列表内是一行安静的说明。
- **加载**占位符保持最终尺寸且不动。
- **可逆**修改立即发生，并在 toast 中提供 Undo。
- **永久**删除在 `AlertDialog` 中询问，明确说出会销毁什么、另一个按钮保留什么。删除按钮是朴素的 `danger-fill` 按钮。
- **一个回收站**统一容纳文档和申请：各保留 30 天，然后永久删除。
- **错误**说明什么失败了、什么被保留，并出现在发生位置旁边。
- **缺少 AI：**在页面、面板或标签标题下的第一行放一条“设置 AI”说明。它说明哪些功能需要 AI、哪些不需要，并以一个打开单个对话框的次级“设置 AI”按钮收尾。仅 AI 可用的按钮直接省略，不置灰。

## 动效

| Token                 | 时长  | 用途                               |
| --------------------- | ----- | ---------------------------------- |
| `duration-quick`      | 120ms | 悬停、按下、开关、复选框和焦点     |
| `duration-standard`   | 200ms | 菜单、浮层、展开、内容切换和对话框 |
| `duration-emphasized` | 320ms | 抽屉、toast 和助手栏               |

- 进入和状态变化使用 `ease-enter`（`cubic-bezier(0.2, 0.8, 0.2, 1)`）。退出时长为进入的 70%。
- 滑动指示器、重排和落位使用 `ease-in-out-strong`（`cubic-bezier(0.77, 0, 0.175, 1)`）。滑动关闭的底部抽屉使用 `ease-drawer`。
- 应用动效保持简短且有目的。支持小的进入淡入、状态过渡和移动标签指示器的弹性效果。加载占位符不动；文档重排从不做动画。键盘模式切换是瞬时的。
- 减少动态效果会去掉空间移动、错峰和装饰动画。已知的层/内容状态变化保留 120ms 的不透明度淡入；页面快照切换和明确的即时控件保持瞬时，状态 spinner 继续转动。原生自定义淡入遵循同一策略；原生系统抽屉保留平台无障碍行为。
- 路径变化时淡入淡出：旧页面 140ms 淡出，然后新页面上移 6px 用 200ms 淡入，两者从不同时显示。编辑器自身的待加载外壳（栏、面板占位符和与画布等大的空白页）在简历加载期间顶替；logo loader 只覆盖应用的首次加载。
- 拖拽时只有从列表外侧 8% 区域才开始自动滚动，且动作轻微（`DRAG_AUTO_SCROLL`）。
- `apps/web/src/libs/motion.ts` 与 CSS 时长保持一致。`MotionConfig reducedMotion="user"` 去掉 transform/布局动画但保留不透明度。CSS 让未知效果保持瞬时，只允许已知层/内容过渡使用不透明度。

首页有独立的动效规则，见下文。

## 组件

通用原语在 `packages/ui/src/components`，命令面板使用 Base UI 和 cmdk。共享的 Calm 布局部件（Page、ListRow、SectionHeading、HeroCard、StageDot、StageStepper、SectionRail、Crumb、FilterBar、DataTable、SelectionBar、SetUpAiLine、DocumentThumb、CategoryStrip）在 `apps/web/src/components/calm`。功能专用 UI 归属对应的 `apps/web` feature。仅开发用的 `/kit` 路由会在两种主题下陈列它们全部。

- **行：** `ListRow` 是每个列表的单元：至少 56px，下方一条 `line` 细线，一个标题、一行安静的说明、末尾一件事。悬停时出现的操作也要在聚焦时和行菜单中出现。
- **分区标题：** `SectionHeading` 是 22px 衬线标题，上方 32px，最多一个文字操作。
- **Hero：** `HeroCard` 承载页面上唯一最重要的下一步，带该视图唯一的强调按钮。

- **按钮：** `primary`、`secondary`、`ghost`、`danger` 和 `link`。`loading` 加 spinner、设置 `aria-busy` 并阻止激活。使用进度文案如“准备中…”。渲染为链接的按钮（`nativeButton={false}` 配 `<a href>` 或路由 `Link`）保留 `role="link"`，这样屏幕阅读器会把它列在链接中。
- **加载：** `Spinner` 是 14px 的 `circle-notch`，每秒转一圈，颜色跟随文字色。配上说明正在发生什么的文字；当控件已经表明忙碌时标记 `decorative`。
- **输入框：** `raised` 背景和 `control-border` 边框；聚焦时加强调边框和 3px `accent-soft` 环。无效字段用 danger 样式。在失焦或提交后显示错误，带图标和具体解决办法。
- **开关：** 优先用 `SwitchRow`，让标签成为点击目标的一部分。关闭轨道为 `control-border`，打开为 `accent`。复选框 18px、6px 圆角、1.5px `control-border` 边；单选 18px，带 8px 强调圆点。
- **验证码：** `OTPField` 输入框 36px，手机上 44px；传入翻译后的 `digitLabel`（“第 2 位，共 6 位”）让每格都有名称。
- **快捷键：** 用 Mac 字形书写快捷键（“⌘K”、“⇧⌘Z”）。`Kbd` 始终从左到右读；`formatShortcut` 在非 Apple 设备上显示为“Ctrl+K”和“Ctrl+Shift+Z”（`IconButton` 的 tooltip 已经这样做），`ariaShortcut` 给出对应的 `aria-keyshortcuts` 值。
- **分段与标签：** 2–4 个选项的单选组用 `SegmentedControl`。用 `Tabs` 切换面板；下划线标签设 `TabsList variant="line"`。
- **菜单：** 圆角 12px，菜单项 36px、8px 圆角；超过六项时给分组加小标签。浮层按内容和触发器定尺寸；破坏性项放在分隔线之后的最后。
- **层：** 菜单和浮层提供轻量选择；抽屉在文档旁承载任务，移动端用底部变体；对话框承载决策。破坏性确认用 `AlertDialog` 并说明取消保留什么。对话框和抽屉的关闭按钮显示时必须带翻译后的 `closeLabel`。`right` 和 `left` 抽屉分别从行末和行首打开，因此在 RTL 中会左右互换。
- **创建事物：** 简短的创建表单（约六个字段以内，如新建文档或收藏职位）用对话框。手机上新建文档用底部抽屉；打开期间展示方式固定，以免尺寸变化丢弃内容。长表单或需要背后页面的表单用抽屉（新建计划、在 Offer 中添加 offer）。与屏幕上已有条目绑定的表单就地在其旁边打开（添加事实、在职位的 Offer 阶段添加 offer）。
- **Toast：** 一次只显示一个，位于底部居中，`bg-ink` 配 `text-bg`。默认超时六秒；`timeout: 0` 让 toast 常驻。Undo 是可选的下划线操作。按下操作会在其处理函数运行后关闭 toast，退出期间再次按下无效。带操作的 toast 会沿底边在剩余时间内烧掉一条 2px 引线；悬停或聚焦时暂停，减少动态效果时隐藏。给 `Toaster` 传入翻译后的 `closeLabel` 和 `regionLabel`；有浮动底部控件的视图用 `--toast-bottom` 把 toast 抬到它们上方。
- **聊天：** 助手和职业教练的对话记录使用 `MessageScroller`（shadcn，行为来自 `@shadcn/react`）：只在读者位于最新消息时跟随流式回复，把每个问题停在靠近顶部的位置，重新打开已保存会话时定位到最后一个问题，离开后显示“最新”按钮。Agent 步骤是 `Trace` 行：运行时 spinner 加微光，完成打勾，失败用 danger，未完成是变暗的短横。移动端两者一致。
- **提醒：** `info`、`success`、`warn` 和 `error`；默认只有 error 变体加 `role="alert"`。
- **空状态：** 用 `EmptyState`：虚线 `line-2` 卡片，22px Instrument Serif 标题，简洁的 14px 正文（最宽 340px）和一个主操作；确实有用时才加 `secondary` 操作。提示放在 children 中、操作上方。列表内用 `variant="compact"`，是一行 13px 文字而不是卡片。

## AI 功能

AI 是可选的，运行在用户自己连接的服务商上。每个 AI 界面都遵循“AI 提议，你来决定”：说明会发送什么、发到哪里，展示进度，把提案交回评审，失败时保留用户原文。共享部件在 `apps/web/src/features/assistant/chat-chrome.tsx` 和 `apps/web/src/features/career/shared.tsx`。

- **标记：** `sparkle` 是 AI 字形：助手和教练标题旁 20px、`accent-text`；启动 AI 工作的按钮标签前 16–18px（工作时按钮的 spinner 取代它）。不把它用于任何不发起 AI 请求的事物。
- **披露：** 不放常驻免责声明。上下文 chip 显示会发送什么，连接菜单显示发往哪里。`PrivacyLine`（12px `ink-3` 配 15px `lock`）只在发送被阻止或等待时出现：连接被关闭的会话，或 Knowledge 仍在加载/加载失败。`cost` 变体是带 `key` 图标的 `warn-soft` callout，用于计费提醒，连接变更提示保留。用户按下发送或批准之前，什么都不会离开。
- **批准：** 模型自行发起的请求，如联网搜索查询或把故事保存到 Knowledge，会在 `raised`、`line` 边框的卡片中等待，显示确切文本和明确的动词：“搜索网络”、“保存故事”、“先编辑”、“跳过”（`apps/web/src/features/assistant/tool-approvals.tsx`）。
- **输入框：** `ChatComposer` 是 `raised` 盒子，带 `control-border` 边和输入框聚焦样式。Enter 发送，Shift+Enter 换行，Escape 停止回复；回复流式输出时发送按钮变成实心停止按钮。上下文 chip 26px：包含的上下文是 `sunken`，带图标和移除按钮；未包含的上下文保持 `line-2` 虚线轮廓和 `ink-3`，选中后会重新包含。盒子下方只有发送被阻止时才出现 12px `ink-3` 说明。页头的连接菜单在 28px `sunken` chip 上显示“名称 · 模型”。
- **起点：** 空会话以 22px Instrument Serif 问题、14px `ink-2` 说明和起始行开始：44px、`raised`、`line` 边框、20px `ink-2` 图标、14px 中等标签和 12px `ink-3` 提示（“只建议删减，绝不自行删除”）。
- **进度：** agent 步骤是 `Trace` 行。10–30 秒的任务显示“工作中”：标签每 2.2 秒切换到任务的步骤（“正在读取招聘启事”、“正在匹配你的事实”），最后停在“仍在处理”；按钮保持最长短语的宽度。工作期间“停止”始终可用。
- **提问：** 助手需要文档没有的信息时，在 `info-soft` 卡片上用 `info-text` 提问（`apps/web/src/features/assistant/question-card.tsx`）：问题 14px 中等，选项是小的次级按钮，再加一个“或用你自己的话…”输入框。已回答、跳过和失败的问题用 13px 说明状态。
- **拟议修改：** 修改以编号列表交回评审（`apps/web/src/features/resume/editor/proposals/proposal-list.tsx`）。页头在 `bg` 上显示数量、全部拒绝和全部接受；每条修改在 20px `accent` 方块上编号；只标记改动的词，删除的词用 `ink-2` 删除线，新增的词用 `accent-soft`；原因以 12px `ink-2` 跟在后面。定制时增加“启事要求：”、模型引用的来源（“核对它们是否这么说”），以及一个 `warn-soft` 框，写着“没有核对材料支持这些。接受前请逐条确认：”，用于简历中没有的数字和措辞。新增细节的修改带 `warn-soft` 的“新增细节：请核实真实性”标签，并单独接受。每条修改提供接受、编辑（先改写措辞）和拒绝；A 和 R 作用于聚焦的修改，↑ 和 ↓ 在修改间移动。已决定的修改折叠成一行（“已应用”或“已拒绝”，带 Undo 和显示）；段落已变化的修改会说明已过时，并提供“再次建议”。
- **改进：** 在光标所在行，改进提供预设（更有力的动词、补充成果、更简短）和自由请求。原文在 `sunken` 上，建议在 `accent-soft` 上，带替换、保留我的和再试一次。
- **证据：** 状态 pill 把颜色、图标和文字配对：已支持和由你添加用 `accent-soft`，部分支持用 `warn-soft`，暂无证据用 `sunken`。缺口是缺少证据，绝不是缺少能力；助手让它保持开放，而不是编造经历。
- **记忆：** 记住事实的提议是 `info-soft` 行，带 `bookmark-simple` 图标、引用该事实（多条则是清单）和记住 / 暂不。
- **回答用了什么：** 回复下方的“已用”chip（24px、`line-2` 轮廓、12px 中等 `ink-2`）打开浮层，列出它依赖的确切事实、故事或文档；联网结果以“来源”链接列在 `accent-text`。引用是供核对的指针，不是证明。
- **失败与停止：** 失败的请求是 `danger-soft` 卡片，带 `role="alert"`：什么失败了、“你的消息已保留。”、重试（次级），以及服务商导致时切换模型（ghost）。停止的回复显示“已停止。没有提出修改。”并带继续。连接被关闭的会话显示 `warn-soft` 提示选择下一个连接；锁定的文档显示 `info-soft` 说明提问仍可用、修改要等解锁。
- **用量：** 来自 AI 的结果在 12px `ink-3` 中保留凭据：请求尝试次数，然后是连接、服务商和模型（`apps/web/src/features/ai/usage.tsx`）。
- **语气：** 助手和教练可以在自己的回复和提示里说“我”；它们周围的应用保持第二人称。

## 无障碍

目标 WCAG 2.2 AA：

- `:focus-visible` 显示 2px 强调焦点轮廓并留 2px 间隙，且只在键盘导航时显示：轻触或点击后，`<html>` 上的 `data-pointer`（`apps/web/src/libs/input-modality.ts`）会隐藏应用自行移动焦点产生的环，第一次 Tab、方向键或 Escape 会让它们回来。`focus-visible:` 工具类遵循同一规则。输入框用自己的边框和柔和环代替。
- 触摸屏幕上长按文档卡片或行会选中它；复选框只在开始选择后出现，⋯ 菜单保留所有操作。
- 提供至少 24px 的指针目标和 44px 的触摸目标。每个拖拽操作都需要键盘和菜单替代方式。每个 `DndContext` 传入 `dndContextProps()`（`apps/web/src/libs/dnd.ts`）：拖拽用条目可见名称和它所在的页或栏以界面语言播报，绝不用 id。
- 颜色信号配文字；在能澄清状态时加图标。
- 在模态抽屉和对话框中捕获焦点。Escape 关闭最上层；关闭后焦点回到触发者。
- 温和播报保存状态和常规反馈。强制播报只留给需要立即注意的错误。

## 主题

共享的 `theme` cookie 存储 `light`、`dark` 或 `system`（默认）。系统模式实时跟随 `prefers-color-scheme`。`ThemeProvider` 管理 `<html>` 上的 `.dark` 类；`apps/web/index.html` 中的内联脚本在首次绘制前应用它。首页使用同一偏好。

## 国际化

- 用户可见文字和无障碍标签通过 Lingui 翻译（`t`、`msg` 或 `<Trans>`）。catalog 在 `apps/web/locales`。
- UI 原语通过 props 接收翻译后的标签，如 `closeLabel`；它们不依赖 Lingui。
- 支持的语言来自 `packages/utils/src/locale.ts`。根路由更新 `<html lang>` 和 `<html dir>`，并把方向传给 Base UI 的 `DirectionProvider`。
- 优先使用逻辑属性和工具类（`ps`、`pe`、`ms`、`me`、`start`、`end`、`inset-s`、`inset-e`）。
- 允许 30–50% 的文本扩展；翻译后的标签不要固定宽度。
- 用户输入保持自身方向：输入框、文本域和 Typeset 块使用 `unicode-bidi: plaintext`，因此德语在阿拉伯语界面中仍从左到右，阿拉伯语在英语界面中仍从右到左。邮箱、URL 和电话输入框以及 `Kbd` 始终从左到右读。

## 营销站

`apps/web/src/features/homepage` 中的公开首页与应用共享颜色、主题、圆角比例和控件形状，但有自己的排版、插画和动效。纸张（简历页面、便签、FAQ 答案）保持 `rounded-paper`；场景中的模拟应用 UI 遵循应用规则：`SegmentedControl` 不加样式、小按钮用 `rounded-sm`、徽标用 `rounded-xs`、模拟随容器缩放时用 em 圆角。`landing.css` 定义字体、石墨色、纸张阴影和环境动画。front matter 中的其他插画颜色是场景值，不是全局应用 token。

### 品牌与字体

- **页头：** 来自 `apps/web/public/icon/{light,dark}.svg` 的 30px 标志。home 链接内保留视觉隐藏的“职页”文字。
- **页脚：** 来自 `apps/web/public/logo/{light,dark}.svg` 的 140px 标志，位于 hero 承诺上方（其中两处高亮短语用 `accent-text`），接着是链接列，最后是一行社区、MIT 许可证和版本文案。
- **页脚书桌：** 同一张书桌在打开窗前的两张画，白天（`apps/web/public/illustrations/footer-desk-light.webp`，白底上苔绿和炭灰）和夜晚（`footer-desk-dark.webp`，黑底上银色和琥珀色）。浅色用正片叠底、深色用滤色融入页面，让白墙或黑墙消失，书桌仿佛立在页脚上；远端边缘淡出。书桌滚入视口时从窗户向下绘制，刚好在折线之前，同时从 4% 缩放升起并落位；它恰好在页面结束时完成（`--dp`，由 `scroll.ts` 写入；减少动态效果时为 1）。浅色主题中，柔和的晨光随它在窗后升起。物件都是回到故事的链接，悬停或聚焦时显示场景编号和名称：简历通向撰写，眼镜通向检查，信件通向右滑分享，日历通向准备，窗户通向记忆。台灯切换主题，和页头的拉绳一样。700px 以下书桌裁到中部，热点隐藏（链接列提供相同链接）。热点框是画作的百分比（`footer.tsx` 中的 `getDeskSpots`）：画作变化时要重新测量。白天画作的墙必须是纯白、夜晚必须是纯黑：正片叠底和滤色只会让这些消失，任何色偏都会显成色带。用 `magick in.png -background white -alpha remove -alpha off flat.png` 展平（夜晚用 black）；如果墙带色回来，就按通道提亮到白色（例如 `#F8F7F3` 的墙用 `-channel R -level 0,97% -channel G -level 0,96.6% -channel B -level 0,95% +channel`），然后 `cwebp -q 74 -m 6 -sharp_yuv flat.png -o out.webp`。3200px 画作还发布 1600px 和 2400px 版本（`footer-desk-<theme>-1600.webp`、`-2400.webp`；`magick -filter Lanczos -resize 1600x`，`cwebp` 设置相同），列在图片的 `srcSet` 中。
- **Instrument Serif（`font-anybody`）：** hero 和结尾标题、选定的场景标题和大号数字。`font-anybody` 是 `font-display` 的别名。
- **Instrument Serif：** 正文、斜体强调和设计场景中的衬线标题处理。
- **标签（`font-martian`，`font-ui` 的别名）：** Figtree 13px、500 字重、句式大小写（`labelClass`）。
- **Figtree：** 按钮和模拟应用 UI。票据保留 IBM Plex Mono（`public/fonts`）。

### 控件

- 在页头、hero 和结尾区重复同一个主 CTA“制作你的简历”。按钮 12px 圆角（`rounded-lg`），Figtree 600，高度分别为 38px、54px 和 56px。
- 场景导航从 1240px 出现。句式大小写标签在激活时用 `ink`、非激活用 `ink-3`；6px 强调圆点标记当前场景。分享的夜晚场景使用自己的浅色墨色。
- GitHub 链接从 1024px 出现，带 GitHub 标志，可用时还有实心金色星标和实时紧凑计数。计数用语言环境的 `Intl.NumberFormat` 格式化；无障碍名称中包含完整计数。计数失败时保留 GitHub 链接但不显示星标和数字。
- 社区总数至少需要两条合格记录。隐藏失败的总数和小於 100 的值；待查询期间保留加载占位和播报。
- 首页主题控件是顶端角上一个固定 30px 的拉绳按钮。静止高度 92px，悬停 112px，拉动时 124px。它使用 450ms 弹性曲线，170ms 后切换共享主题，并在首次激活前每七秒摆动一次。暗色模式下灯泡发光。

### 动效

固定场景中包含一个 sticky `100svh` 舞台。滚动进度为 `p = clamp(0, −top / max(1, height − viewportHeight), 1)`；`scroll.ts` 通过一个按动画帧节流的滚动监听器写入 `--p`。CSS 从进度推导连续动效；React 只接收粗粒度的场景和步骤变化。

| 场景 | 900px 以下 | 900px 及以上 |
| ---- | ---------- | ------------ |
| Hero | 170vh      | 220vh        |
| 撰写 | 280vh      | 330vh        |
| 设计 | 280vh      | 320vh        |
| 检查 | 245vh      | 295vh        |
| 定制 | 260vh      | 300vh        |
| 分享 | 240vh      | 300vh        |
| 准备 | 310vh      | 330vh        |

浅色模式结合呼吸的窗光（16 秒）、漂移的窗棂阴影（90 秒）和 18 粒尘埃。深色模式增加 6% 不透明度的中性 620px 光标光晕。这些都是装饰，不得遮挡文字。

滚动性能（Firefox 和手机曾在此掉帧）：窗棂阴影的柔和度画在渐变里，绝不用 `filter: blur()`；背景模糊使用 `blur-ok` 变体（精细指针、仅非 Gecko），并回退为朴素的着色背景；跟随快速滚动步骤的组件（检查的分数、准备的时钟和倒计时）各自订阅 `useLanding`，避免周围场景重渲染。

场景导航在一个场景内或到下一个场景平滑滚动，因为逐步擦洗就是故事本身。较长的跳转直接切到该场景，像页面切换一样淡入淡出，而不是快进经过中间每个场景；减少动态效果时总是直接切换。固定场景跳过屏幕外渲染（`content-visibility: auto`）；滚动引擎在场景距离约两屏内时渲染它并解码图片（`data-warm`），远离后再次跳过。

减少动态效果会把场景固定在结束状态，并在所有宽度下把固定区段收拢到 `100svh`（`landing.css` 中一条规则）。禁用滚动擦洗、视差、环境运动、拉绳摆动和计数动画。语言旋转有暂停控件，减少动态效果时保持静止。

### 插画

- 十幅水彩涂鸦在 `apps/web/public/doodles/` 中作为透明 WebP（最大 800px，另有半尺寸 `-small` 和四分之一尺寸 `-tiny`，各自从完整文件用 `magick -filter Lanczos` 缩放并用相同 `cwebp` 设置编码）：铅笔、回形针、橡皮、曲线、放大镜、剪刀、纸飞机、地球、罐子和便签。它们共享页脚书桌的风格：柔和晕染、细蓝灰钢笔线、奶油色、鼠尾草绿、苔绿、石板蓝、赤陶和赭石。重新生成的提示和参考保存在仓库之外；每幅都裁到内容并清理淡背景 alpha（`-channel A -level 4%,100%`），再以 alpha 无损编码（`cwebp -q 82 -alpha_q 100 -exact`），尺寸写入 `doodleSizes`（`ui.tsx`）。放大镜不裁剪：它的空白镜片就是检查透镜，所以 `check.tsx` 按 1024px 源图中测得的透镜中心和半径定位它。
- 涂鸦通过 110° 遮罩擦除出现，带轻微视差。两种主题保持颜色：浅色不透明度 0.92，深色 0.8 并略暗（`brightness(0.92)`）。不使用投影：硬阴影会让图片方框衬在纸张纹理上。分享的纸飞机随夜空淡入。
- 多数涂鸦在 900px 以下隐藏；铅笔和纸飞机保留。保持装饰性、不可交互，并避开可读文字。
- 构造指南线用 `graphite` 配 SVG turbulence 滤镜做出铅笔效果。

### 内容与交付

- 构建时通过 `prerender.tsx` 和 `apps/web/vite.config.ts` 按语言预渲染首页和公开 ATS 检查器。应用是客户端渲染的 SPA；`apps/server/src/static/web.ts` 提供生成的 HTML 并加上 canonical、Open Graph、`hreflang` 和结构化数据。标题和正文要留在初始 HTML 中。预渲染页面在首次内容绘制后才启动应用 JavaScript（`vite.config.ts` 中的 loader），所以首屏不能依赖它，也不能在加载时淡入：最大绘制会等淡入完成。
- 包含标题和描述元数据，以及带零价 offer 的 `SoftwareApplication` 结构化数据。
- **模板预览**来自每套模板的样例 PDF（`apps/web/public/templates/pdf/<id>.pdf`），绝不用打印分辨率：`templates/jpg/<id>.jpg` 为 600×848（编辑器和求职信卡片以及 README），`templates/thumb/<id>.webp` 为 596×843，另有 300×424 的 `<id>-small.webp`（首页和画廊）。用服务端的 sharp 重新生成：

  ```sh
  id=gengar
  pdftoppm -png -r 300 -singlefile "apps/web/public/templates/pdf/$id.pdf" "/tmp/$id"
  (cd apps/server && node --input-type=module -e '
  import sharp from "sharp";
  const id = process.argv[1], dir = "../web/public/templates";
  const page = (width) => sharp(`/tmp/${id}.png`).resize(width, Math.round((width * 3508) / 2481), { fit: "fill" });
  const webp = { quality: 75, effort: 6, smartSubsample: true };
  await page(600).jpeg({ mozjpeg: true, quality: 75 }).toFile(`${dir}/jpg/${id}.jpg`);
  await page(596).webp(webp).toFile(`${dir}/thumb/${id}.webp`);
  await page(300).webp(webp).toFile(`${dir}/thumb/${id}-small.webp`);
  ' "$id")
  ```

- 使用一个 `h1`、分区标题、landmark 和跳转链接。动画字符处理只对辅助技术暴露完整字符串一次。没有任何东西只靠悬停。
- 文案、无障碍标签和演示简历文字通过 Lingui 翻译。姓名和地址可以保留字面值；语言展示有意保留原文和语言名称。允许文本扩展和 RTL 布局。

## 该做与不该做

- **要**给每个视图恰好一个强调按钮；第二个主操作用次级或 ghost。
- **要**用扁平行构建列表，用衬线标题安排页面秩序。
- **要**保持文字可读，颜色信号配文字。
- **要**提供空、加载、错误和成功状态；加载占位符保持最终尺寸。
- **不要**引入任意应用颜色或诸如 `amber-600` 的调色类；使用语义 token。
- **不要**把 Instrument Serif 用于小型功能性应用文字或粗字重，不要全大写标签，不要把列表装进卡片盒，不要把纸张圆角超过 2px。首页正文遵循其独立排版规则。
- **不要**确认可逆操作；提供撤销。
- **不要**在未说明发什么、发往哪里时把任何内容发送给 AI 服务商，也不要应用用户尚未接受的 AI 修改。
- **不要**省略 UI 原语上的 `data-slot`；样式和测试依赖它。
