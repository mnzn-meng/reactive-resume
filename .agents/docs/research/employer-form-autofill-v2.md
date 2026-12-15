# RX-75 历史性的基于账号的数据包与内嵌浏览器候选方案

仅为历史证据。已被所有者 11 月 1 日移除 Android/iOS 自动填充的决定取代。下面描述的内嵌浏览器和 WebView 依赖不会发布。当前移动端范围见[移动端指南](../../../apps/mobile/AGENTS.md)的“一致性例外”。

候选方案仍未提交，留在 `feature/rx-75` 上，基于 `39aa6c15c3f291a7ebe9f473e4cc9b52804aa582`。确切的结果树、完整源码清单和二进制/全索引补丁记录在 `/tmp/rx75-delivery-v2/frozen/proof.json`。`/tmp/rx75-delivery/` 下的 v1 证据未变。本报告取代它的产品集成局限结论，但不重写其历史测量。

用户选择了**应用内 WebView 原型并要求逐页明确批准填充**。源码实现该选择。原生设备/运行时一致性仍是外部验收关卡；宿主 WebKit 和 Hermes 导出不是设备证据。没有使用任何真实雇主账号、表单提交、付费服务商、部署、提交、push、PR 或 Linear 写入。

## 源码归属与信任边界

现有的私人申请资料、已审阅回答/证据、选定的申请文档、PDF 导出和文档历史服务仍是权威方。它们的读取 helper 现在接受已有的事务连接。数据包评审与批准使用已有的所有者互斥锁；没有新增自动保存、撤销、认证或提交归属方。选定文档必须归属正确、处于活动状态且可用；关联求职信的 sender/design 来源也必须可用。求职信用语跟随选定文档的语言。

评审只投影用户选择加入的资料姓名/邮箱/电话、可见的选定简历工作经历（含职位）、求职信正文和明确选定的可复用回答。敏感资料字段、隐藏工作经历和编辑器笔记都被排除在表单字段投影之外。完整的已批准 PDF 包含选定文档的可打印内容。回答范围/证据资格会重新校验，而不是从客户端列表推断。带键指纹绑定源状态和选择，同时不暴露未选中的隐私值的可猜测哈希。

批准在渲染前和渲染后各校验一次。渲染在数据库事务之外使用现有导出归属方。校验失败不写入任何数据包版本。成功时写入既有的命名简历/求职信版本，返回其确切渲染 PDF 字节、SHA-256 哈希和版本 ID。不改动申请阶段、已发送文档引用或已提交回答快照。合并 PDF 上限为 2 MiB，并有可见的手动下载错误。数据包副本始终是用户控制下的私有文件；无法撤销，也不会静默刷新。

新增的认证 POST 路由是 `/api/openapi/applications/{applicationId}/packet-review` 和 `/api/openapi/applications/packets`。两者都要求读写权限，返回私有/不存储响应，且不在 MCP 白名单中。服务端不会抓取目标地址。账号导出增加可选的 `documentVersions`；Web ZIP 包含 `document-versions.json`，原生已经序列化完整响应。历史 JSON 保留原样，不按当前 schema 规范化。删除仍由现有账号/文档级联归属方负责。不引入迁移。

桌面端扩展现有招聘启事采集辅助工具的 `activeTab`/`scripting` 接口；采集保持隔离，权限不变。导入的数据包只留在 popup 内存中，绝不进入扩展存储。原生使用 Expo 兼容的 `react-native-webview` 14.0.1，无痕/不共享 cookie、限制导航、禁用本地文件/通用访问并要求逐页批准。外部浏览器会话保持分离。数据包 JSON 和已批准 PDF 复用 workspace 的共享/缓存归属方。该归属方现在在异步可用性检查/文件写入前后都校验账号范围，移除迟到文件，避免账号切换后共享数据；会话清理已负责其前缀。使用精确的共享字符串脚本，避免对 Hermes 函数源码的假设。导航/加载会让批准失效；目标不匹配会在写入前和异步哈希后失败。上报内容不可信、有边界且与请求关联。Android 的消息回调上报 origin；iOS 上报 frame URL。上报绝不授权状态变更或提交。

填充引擎拒绝透明祖先/零尺寸控件，不发出 input/change/click/submit 事件，保留已有值，赋值前对批准文件字节做哈希，且不发起页面导航或提交调用。已填充上报只表示 DOM 中存在。站点可能忽略仅 DOM 的写入或实现自己的行为；雇主上传接受度未验证。框架检测是保守的，依赖执行 JavaScript realm 中可见的属性；隔离的扩展代码无法确定每个框架的状态。不支持/框架的控件需要人工核验。这里刻意不声称能通用地自动化 ATS。

## 完整范围与验收矩阵

| 原始发现 / 标准                      | 实现与最强证据                                                                                                                                  | 状态 / 剩余关卡                                                                                                                                                             |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 小的明确 Greenhouse/Lever/Ashby 矩阵 | 保守的 hostname 适配器；用 Chromium 和宿主 WebKit 的真实共享引擎跑虚构原生控件形态。Greenhouse 形态实际跑过 MV3 popup/导入/填充。               | 只验证了合成子集；不声称真实 ATS 兼容。                                                                                                                                     |
| 已审阅资料和选定简历的可识别字段     | 显式联系信息选择加入；可见的选定工作经历和职位、HTML 实体解码；精确标签的选定回答。HTTP/UI fixture 有资料与简历的不同邮箱和真实工作经历。       | 已实现；宿主产品证据。                                                                                                                                                      |
| 确切选定的简历与求职信               | 现有选定文档归属方、关联来源校验、真实 PDF 渲染、命名快照、字节哈希、带版本 ID 的文件名，以及与实际文件控件字节匹配。                           | 已在受控宿主表单实现并验证；原生赋值/接受度未验证。                                                                                                                         |
| 已保存的重复回答与未解决字段         | 显式选择回答；现有范围/新鲜度守卫；保留来源、范围、审阅时间和 revision。未知工作授权、薪资和不支持控件保持人工/空白。                           | 已实现；归属方与浏览器证据。                                                                                                                                                |
| 可选 AI 与回答来源                   | 数据包路径不调用服务商。保留现有手工回答和单独同意的可选 Draft/Tighten。数据包标记手工/申请/AI 辅助来源。                                       | 已实现；归属方断言无 AI，产品手动准备有证据。没有真实 AI 评估。                                                                                                             |
| 仅在验证过时处理多页与自定义控件     | 不自动点下一页；精确 URL 绑定和导航失效；自定义/框架/歧义/超限控件走人工结果。                                                                  | 明确不支持/人工；不声称多页或自定义控件支持。                                                                                                                               |
| 已填/跳过/错误/人工与活动版本        | 共享结果状态带逐字段来源/详情；两个产品面板中都有确切版本 ID 和已批准下载；原生报告可滚动并标注未验证结果。                                     | 宿主证据；原生视觉/运行时验证待做。                                                                                                                                         |
| 可复制回答与手动下载                 | Web 只读文本控件；原生可选择回答文本；两端都有已批准 PDF 字节和已评审 JSON 下载/分享。不支持的宿主适配器不返回计划。                            | Web 已验证；原生分享/文件生命周期复用现有归属方，设备检查待做。                                                                                                             |
| 最终提交由用户掌控                   | 填充代码中没有点击/事件/导航/提交；受控页面故意在 input 事件上提交，观察到零次；SQL 状态保持 Saved，已发送引用为 null。                         | 已验证受控宿主行为；任意雇主页面脚本不在验收证据范围内。                                                                                                                    |
| 错误或不可用的上传可见失败           | 归属/活动/来源校验、陈旧指纹冲突、摘要不匹配拒绝、缺失/歧义/框架上传走人工交接；不替代文档。                                                    | 归属方与 HTTP/产品/引擎证据；原生运行时待做。                                                                                                                               |
| 敏感问题需要显式回答                 | 敏感的私人资料字段不投影。只有选定的已审阅精确标签回答值能填这类文本控件；未知项保持空白/人工。                                                 | 已验证未知-空白用例；不推断授权/薪资。                                                                                                                                      |
| 账号/验证码与不支持控件有人工接管    | 可见的产品/原生/辅助工具文案和共享的逐控件/人工报告；外部浏览器/人工已批准文件回退。                                                            | 源码/宿主已验证；不绕过账号/验证码。                                                                                                                                        |
| 对等的移动端受支持流程               | 匹配的账号数据包面板加内嵌浏览器和显式逐页批准。共享引擎和原生依赖已实现，不只是复制文本的对等。                                                | **尚未验收：**设备 WebView 加载、确切文件、导航/批准、人工接管和无提交，需要 iOS 和 Android 运行时证据。                                                                    |
| 原 APP-01/02/05 阻断项               | 追溯并扩展了当前私人资料、已审阅回答库和选定的申请/文档/版本/导出归属方。                                                                       | 已实现基于账号的集成；不再被设备占用阻断。                                                                                                                                  |
| 向后兼容与范围                       | 增量式端点和可选导出字段；会话/API key/bearer 都要求读写；拒绝外部所有者及匿名/只读；排除 MCP。保留现有 API。                                   | 归属方/router 与真实 HTTP 证据；生成的 OpenAPI 已更新。                                                                                                                     |
| 导出/删除与已提交快照                | 命名版本纳入归属账号导出和 Web ZIP；真实 PostgreSQL 级联断言；数据包生成不碰已提交快照/阶段；之后的草稿编辑不改变命名版本。                     | 已验证归属方/HTTP/SQL 路径。导出的副本仍在外部。                                                                                                                            |
| 键盘、屏幕阅读器与窄屏布局           | 源码中有命名标签/区域/状态/错误；批准复选框用空格键操作；390 px 浏览器溢出断言和真实截图。                                                      | 宿主键盘/窄屏证据；未做全面的屏幕阅读器和原生无障碍审计。                                                                                                                   |
| 本地化与文档语言                     | Web/原生都有 Lingui 字符串/catalog 提取；求职信用语用文档语言而非应用 locale。                                                                  | 每个 catalog 提取了 20 条新 Web 消息和 37 条新原生消息，共 55 个 catalog。英文源/回退可用。目标语言的新翻译仍缺失；`locale-effects.json` 记录计数，不声称 locale 覆盖完整。 |
| 指南与虚构截图                       | 更新了回答操作指南、workspace 参考、账号导出/删除指南和贡献者矩阵；检查了真实虚构账号截图 `employer-form-packet-v2.png`。原实验室截图保持不变。 | Web 截图已验证；没有设备证据时故意不提供原生截图。                                                                                                                          |
| OTA 与商店构建                       | 新增 WebView 原生模块、CocoaPods/autolinking 和依赖锁改动。没有分享补丁/Forme pin/权限/配置改动。                                               | 需要新的 iOS/Android 商店构建；未做已安装指纹比对、签名或商店交付。                                                                                                         |
| 必需检查与构建                       | 下面的证据账本记录确切命令/结果和失败的配置尝试。                                                                                               | 见账本；不做笼统的全面验收声明。                                                                                                                                            |

## 已验证子集矩阵

| 界面                            | Greenhouse 形态原生控件                             | Lever 形态原生控件                          | Ashby 形态原生控件                          | 排除项                                                         |
| ------------------------------- | --------------------------------------------------- | ------------------------------------------- | ------------------------------------------- | -------------------------------------------------------------- |
| Chromium 共享引擎               | 通过                                                | 通过                                        | 通过                                        | 自定义/框架/歧义控件、翻页、账号/验证码、现行真实 ATS 接受度。 |
| 实际 MV3 辅助工具               | 账号数据包导入、明确批准、字段/文件字节和无提交通过 | 同一共享引擎；未单独跑真实 popup 适配器场景 | 同一共享引擎；未单独跑真实 popup 适配器场景 | 没有宽泛宿主权限；只针对活动的确切页面。                       |
| 带序列化原生桥脚本的宿主 WebKit | 通过                                                | 通过                                        | 通过                                        | 仅宿主浏览器，不是 WKWebView 或 Android WebView。              |
| 原生 iOS / Android WebView      | 已实现的源码                                        | 已实现的源码                                | 已实现的源码                                | 设备运行时/上传验证待做。不声称原生一致性。                    |

## 证据账本

所有证据都是任务自有的，在 `/tmp/rx75-delivery-v2/` 下。`run.py TAG ...` 用净化过的环境和任务专属的一次性 PostgreSQL（`rx75-v2-4627f708-pg`、`task=rx75-v2`、库 `rx75_v2_disposable`、端口 32845）、本地存储和生成源 `http://127.0.0.1:65031` 执行 `rtk proxy mise exec node@24 -- pnpm ...`。当前单测调用用 `NODE_ENV=test`；较早的仅 API 运行用生产模式。浏览器/服务端调用使用生产构建。不需要服务商或 SMTP。环境值以 0600 模式存储，从不进入受版本控制的源码。

最新一轮主单测/集成运行：

| 日志 / `run.py TAG` 后的确切参数                                                                                                                                                                                                                                                                                         | 结果                                                                                                                                                                   |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `final-api-rerender`: `--filter @zhiye/api test src/features/career/service.integration.test.ts src/features/applications/packet-router.test.ts src/features/auth/export.test.ts src/features/documents/exports.test.ts`                                                                                                 | 86 passed / 4 文件；真实 PostgreSQL 的源/证据变更屏障、被拒渲染时零数据包版本、私有投影、命名版本和账号级联。PDF 渲染器此处被 mock；真实渲染见下面的 HTTP/浏览器证据。 |
| `affected-owners`: `--filter @zhiye/api test src/features/resume/service.test.ts src/features/resume/crud.test.ts src/features/resume/version-history.test.ts src/features/cover-letters/service.integration.test.ts src/features/application-profile/router.test.ts src/features/documents/service.integration.test.ts` | 101 passed / 6 文件。                                                                                                                                                  |
| `final-web-owners-clean`: `--filter web test src/features/career/workspace/workspace.test.tsx src/features/career/workspace/shell.test.tsx src/features/settings/account/export.test.ts`                                                                                                                                 | 26 passed / 3 文件。包含 ZIP 历史、旧服务端兼容性和现有 workspace 生命周期。                                                                                           |
| `final-mcp`: `--filter @zhiye/mcp test src/parity.test.ts`                                                                                                                                                                                                                                                               | 8 passed / 1 文件。                                                                                                                                                    |
| `final-capture-tests`: `--filter @zhiye/tooling test capture/content.test.ts capture/popup.test.ts`                                                                                                                                                                                                                      | 4 passed / 2 文件。                                                                                                                                                    |

这五次运行合计 **16 个文件中 225 个测试**，重复尝试不重复计数。原生脚本测试通过 62 个用例（`packet-share-after.log`），包括共享可用性期间的账号切换和文件写入。最终 iOS 和 Android Hermes 导出通过（`packet-native-ios.log`、`packet-native-android.log`）；CocoaPods/autolinking 和未签名 arm64 模拟器编译通过（`pod-install-2.log`、`native-arm64-build-2.log`）。Debug 原生可执行程序用 Metro；单独的 Hermes 产物带候选 JavaScript。`native-evidence.json` 记录可执行程序/包哈希。这些都不证明设备执行。最终浏览器/检查凭据记在单独的交付账本里。较早实验室的 13 个测试被重跑（`final-capture.log`，含三个采集测试共 16 个）；它们仍是历史实验室证据，不计为新的引擎/产品支持。

最新浏览器证据使用真实生产 HTTP API、真实 PostgreSQL 和真实 Forme PDF。`application-packet.spec.ts` 覆盖资料选择加入、范围限定的回答、键盘批准、命名版本、独立解析 PDF 内容、确切上传字节、只读/匿名/外部拒绝、陈旧/不可用错误、账号导出、MCP 排除、390 px 溢出、页面不匹配、实际 MV3 导入/批准/填充、仅 origin 的扩展存储和 SQL 无提交。`form-fill-engine.spec.ts` 覆盖每种宿主引擎的三种候选形态、损坏文件、框架/字段上限/人工控件、保留值和哈希期间导航。`application-preparation.spec.ts` 保留人工/无 AI 准备和已提交快照。浏览器运行和尝试失败分开保留；最终结果见交付账本。

有意义的失败前证据：`packet-share-before.log` 复现了账号在共享可用性期间切换后写入私人数据包的问题；归属方修复后 62 个原生脚本用例全通过。`hidden-ancestor-before.log` 在 Chromium 和宿主 WebKit 都失败，因为 opacity 为零的祖先中的 textarea 收到了工作经历。共享引擎现在检查祖先渲染/opacity；`hidden-ancestor-after.log` 在两个引擎都通过。`baseline-product-test-2.log` 用 v1 构建的产品，在缺失的 packet-review 路由收到 404。`account-zip-before.log` 因 `document-versions.json` 缺失而没通过新的归档历史断言；它还暴露了一个既有的空 catalog 测试配置问题。修复后，完整的五项导出套件通过。这些不是从源码检查推断出来的失败。

保留的失败/配置尝试：初始服务端启动竞态/EADDRINUSE；在 Lingui 提取前构建的数据包 UI；错误的 PDF.js 清理（`document.destroy` 而不是 loading task 清理）；根测试命令顺序错误；规范日期期望缺少空格；首次动态导入超过 5 秒测试超时；遗漏 fixture 的 `inlineLink`；Drizzle 生成的历史 JSON 类型；生产模式的 React 单测配置；一个格式问题；extension-popup 发现/渲染器选择和间歇性空白 bootstrap。popup 诊断被保留；真实 popup 成功运行并不声称这套宿主自动化无 flake。修复和后续通过的运行都保留，不隐藏失败。原生双架构构建在确认固定的 Forme XCFramework 只含 arm64 后停止。第一次 arm64 尝试与关闭过程重叠，撞上任务自有的构建数据库锁；后续隔离尝试有单独日志。

V1 冻结补丁的 SHA-256 仍是 `10a618c1ea023b0b4e9f9c38d2d1d9ea67b0468abb23311cf8f359f4bd586c2d`。`v1-preservation.json` 对照原始结果树校验原报告、截图、实验室/测试源码。V1 的宿主 WebKit 测量只作为其旧实验室的继承证据，绝不作为 v2 的证据。V2 独立重跑真实的共享引擎。原分享补丁哈希仍是 `8456aa9a9bea3614ac5861384035eadcbf9a4d5d57fa51eff1b1915567a75975`；它的物理模式和 `pnpm-workspace.yaml` 保持 0600。Main95 迁移/触发器、main91 依赖/knip、main76 接收方/来源以及 main72/main74 归属方保持完好。

## 精确的剩余外部关卡

1. **设备 WebView 运行时验收**：受管的 `device_list`/`device_open` 返回了绑定命令，但 `open me.rxresu` 返回 `DEVICE_IN_USE`；限制在 1000 ms 的重试也失败。外部会话既未复用也未关闭。较早 v1 中 iPhone 18 Pro 被占用是继承证据；v2 独立观察到 iPhone Duo 被占用。没有安装/启动当前候选，也没有伪造原生截图。`device-gate.json` 记录了这一区分。受管设备失败后没有操作 Android 设备 UI。必须有空闲的 iOS 和 Android 会话来验证页面批准/撤销、主世界执行、确切文件字节、WebCrypto/DataTransfer 能力、上传/人工路径以及无自主提交/状态写入。
2. **原生二进制/发布**：WebView 改动了原生兼容性。Hermes 产物、autolinking、未签名编译、已安装指纹比对、签名和商店发布都是独立关卡。只声称交付账本中完成的阶段。需要新的商店构建；仅 OTA 无法加入这个模块。
3. **兼容性/无障碍/locale 广度**：没有认证任何现行雇主 ATS 控件/上传接受度、框架/自定义控件或多页自动化。人工接管是有意的。目标语言翻译和全面的屏幕阅读器/设备无障碍证据仍不完整。

## 最终候选验证

- `accepted-build.log`：强制生产构建，3 个任务通过，零缓存命中。
- `delivery-typechecks.log`：7 个受影响包全通过，零缓存命中；含最终的原生账号分享修复。
- `delivery-lint.log`、`delivery-format-check.log`、`delivery-boundaries.log`：必需检查通过；边界检查覆盖 23 个包中的 1712 个文件。
- `packet-share-after.log`：62 个原生 Node 用例通过，零跳过。`packet-native-ios.log` 和 `packet-native-android.log`：最终 Hermes 导出通过。
- `native-arm64-build-2.log`：未签名 arm64 iOS 模拟器原生编译通过，含 WebView。Debug 应用用 Metro；单独的 Hermes 产物带候选 JavaScript。
- `accepted-product-browser.log`：最新引擎/生产人工准备/采集用例通过（4 个）；数据包尝试停在宿主 popup bootstrap。`packet-popup-diagnostic.log` 随后通过了完整的数据包/实际 MV3/HTTP/SQL 用例。最终配对的数据包/采集运行两例都通过（`final-review-browser.log`：2 passed，零跳过）。加上上面三个不重复的手动/共享引擎用例，最终运行时源码上共有五个不同的浏览器用例通过。
- Popup bootstrap 检测有间歇性的空白状态失败。诊断和失败尝试保留。实际 popup 通过测试证明的是已执行的行为，不声称宿主自动化无 flake。
- 没有运行 Android 原生编译：宿主 `/usr/libexec/java_home -V` 报告没有 Java 运行时；SDK 和 Forme JNI 产物存在。确切的常规 JDK 探测记录在 `android-build-prerequisites.json`。没有改动全局工具链。Android Hermes 导出独立通过。

没有其他账号/资料/文档/产品集成被归类为因设备占用而阻断。剩余的运行时关卡专属于新的原生执行界面。
