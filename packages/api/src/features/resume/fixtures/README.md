# PDF 导入回归

这些虚构简历是 2026 年 10 月产品审计期间由职页导出的。原始文件来自审计的证据集，归档在仓库之外。

- `senior.pdf`：RX-93 原始的三页单栏源文件。十个职位，每个职位三条折行要点。公司/地点占页眉第一行，职位/日期占第二行。
- `freelancer-azurill.pdf`：同次审计的双栏 Azurill 导出。四个职位，每个职位三条折行要点。全宽联系信息页眉之后，侧栏是 Skills/Languages，主栏是 Summary/Education/Experience。最后一个职位延续到第二页。

`imports.test.ts` 通过 PDF.js、共享的版式/文本解析器、schema 校验、认证导入和 create-service 边界读取真实字节。只 mock 认证/数据库查询和持久化；PDF 提取与解析是真实的。Web 适配器的覆盖在 `apps/web/src/features/resume/import/pdf-text.test.ts`，它在 worker 边界提供原始提取结果。

扩展后的套件还把十个不同职位通过全部 18 套现有模板渲染；`import-layouts.test.ts` 用同一个认证 handler 导入每套已发布的模板 PDF。它检查经历的公司、职位、地点、日期和每条要点的完整文本；两份审计 fixture 还额外断言所有技能文本值，包括 Research。它不声称能精确重建教育、语言或分组技能。这些既有缺陷和具体的后续验收标准记在 RX-93 的 Linear issue 上。

V4 新增三份来自独立评审的冻结虚构 PDF：

- `custom-only.pdf`：Onyx，含 SELECTED TALKS，没有标准英文分区。完整的 summary 必须保留。
- `ditto-short.pdf`：居中的姓名/邮箱，下面是一个很短的职位。页眉联系信息和对齐的地点/日期片段不能据此判定为侧栏。
- `bullet-prose-page.pdf`：普通 A4 Onyx。一条写完的要点结束第一页；另起缩进的段落从第二页开始，必须留在列表之外。

该套件还把六个边界变体通过全部 18 套模板导出：英文/本地化的 custom-only 分区、短/空职位、A4/小页面上的要点加段落。它断言每个经历页眉字段和完整描述，或完整的自定义标题/内容。精确 basics 检查针对正常页面尺寸下居中的 Ditto 页眉。折行姓名的重建是另一个既有局限；这些断言并不证明每种版式下所有 basics 字段都正确。v4 的真实 PostgreSQL 和真实 Web 采集证据在 `/tmp/rx93-rework-v4/proof.md`。

V5 新增下一轮独立评审中四份未改动的虚构 PDF：`custom-flat.pdf`、`custom-no-name.pdf`、`indented-prose.pdf` 和 `glalie-rail.pdf`。rail fixture 断言全部四个职位、每个公司/职位/地点/日期以及每个职位的两条完整要点，而不只是检查 Experience 存在。另有 180 份真实导出覆盖全部 18 套模板的十种变体：自定义标题配匹配字体、空姓名、空身份、标题式大小写和 Unicode 标签；短要点与折行要点后接缩进段落，行高分别为 1.5、2 和 2.5。标题断言保留所有显示的标签字符；模板可以有意识地把标签转成大写。

V5 证据是 `/tmp/rx93-rework-v5/proof.md`。其中包含真实 PostgreSQL 回读、已失败用例中逐字段的 base/v4 对比，以及对剩余栏位/页眉局限的明确分类。适配器之间的 PDF 相等性与源保真度分开报告。

V6 新增 `external-word-runs.pdf`，这是一份非 Forme 的虚构 PDF，用普通 Helvetica/Helvetica-Bold/Helvetica-Oblique 内容流写成。显式空格分隔 `Built Important Systems for customers.`；相邻的字体片段把 `Inter` + `operable` 拆开且没有空格。认证导入测试断言完整措辞和记录字段。共享提取测试还会打乱原始条目、保留显式分隔符、保持真正被拆开的词合并、对齐混合字号的基线，并防止空白矩形跨过栏间距。

V6 的导出/导入用例用 Inline、Compact、Date column、Eyebrow 和 role-first 页眉覆盖全部 18 套模板：两/三列条目和四条记录；空的地点字段；本地列表项行高 2/2.5 和 14pt 正文；丰富的字体片段措辞；匹配字体的自定义日期/URL/多 URL 正文、空身份、Experience 之后的自定义分区、更大的正文字号、数字标题和句子标题。期望的断言保留完整职位字段和要点归属。Eyebrow 显示的大写措辞被显式检查，因为该 PDF 文本层没有原始大小写。PostgreSQL、全字段对比、反例、遗漏和清理凭据在 `/tmp/rx93-rework-v6/proof.md`。

V7 把完整功能集成到 main `ed8c13624d257326f5b0b4413e493c792e937f96`。`import-layouts.test.ts` 检查完整身份（姓名、headline、邮箱、电话、地点、链接的网站和自定义字段），以及全部 18 份已发布 PDF 中每个公司、职位、地点、时间和完整描述。`shipped-import.json` 是独立转录：源 PDF 文本用 Poppler bbox 提取核对，完整的联系信息目标对照 PDF 链接注释检查。它不是解析器快照。

另有 216 份真实导出覆盖全部 18 套模板：首/中/末单个年份、年-月和空时间；折行的长公司/职位/地点字段配有无日期记录；丰富措辞加完整身份。规范化日期对象也与源文核对。有意的波斯语大写姓名和 Smeargle 字距 headline 是明确的显示文本期望。折行 rail fixture 现在检查每个显示的姓名字符、完整的带注释邮箱、没有虚假自定义分区，以及原有的四个完整职位。没有用词表来决定地点/职位/公司语义。

V7 证据：`/tmp/rx93-rework-v7/proof.md`。包含失败前的复现、对照固定 base/v5/v6 的字段级对比、受保护的导入器和 SQL/getById 回读、实际集成 main 的分页导出、浏览器登录/PDF.js 导入、原生使用的 multipart HTTP、跨所有者/禁止写入保护、精确检查和归属资源清理。剩余的映射/显示局限逐条分类；不声称存在通用的 schema/样式往返。

V8 是在 main `385271cd3ecefbeb1fe0af9b898a50989a90897f` 上只做集成刷新。运行时行为、fixture 字节、独立的已发布 oracle 和永久断言与冻结的 v7 一致。重新运行了导入器套件和全新的 SQL/getById 期望输出检查（含规范化日期、原始审计和所有已发布对照），54 份当前 main 的真实分页导出和 multipart HTTP 也通过。昂贵的 v7 语料重放按所有者/源哈希显式继承，不报告为新执行。证据：`/tmp/rx93-rework-v8/proof.md`。

## V9 归属与有界工作回归

`pdf-ownership.ts` 为全部 18 套已发布模板生成虚构的完整分区源：Education 在 Experience 之前/之后、默认/全宽/双栏、空/分级描述、小/松散排版、长身份和额外身份链接。`import-ownership.test.ts` 渲染真实 PDF，执行认证导入，并比较完整身份、Summary、Education、Projects、完整 Experience、自定义内容及其他分区的受支持字段。归档的外部全字段 oracle 比较每个分区/URL 数据字段；它不证明当前尚未解决的个人资料/熟练度/辅助位置映射。它的投影 helper 留在外部证据一边，不作为未使用的 fixture 导出。

`dense-2p.pdf` 是独立评审生成的合成 Helvetica 6pt 网格，2 页 ×100 行 ×8 单元格。每个单元格是 `w{page}x{row}y{column}`；没有个人数据。来源：`/tmp/rx93-v8-independent-r1/dense/grid-2p-100x8.pdf`。永久的认证导入断言要求有界回退 Summary 中所有 1,600 个单元格。确定性候选预算测试在 `packages/import/src/pdf-geometry.test.ts`；真实 2/3/5/10 页密集成本、HTTP 健康、浏览器 worker 响应性和全字段源/base 对比归档在 `/tmp/rx93-rework-v9/proof.md`。

`glalie-narrow.pdf` 保留之前评审者生成的虚构窄身份栏。大号姓名片段必须仍是姓名文本而不是地点，并保留两个完整职位。来源：`/tmp/rx93-review-v4-ko74ewle/frozen-pdfs/glalie-sidebar-narrow.pdf`。显示词边界有歧义；测试保留每个提取片段，不臆造词合并。

## V10 教育记录归属

`pdf-education.ts` 使用评审者编写的 Berkeley/Imperial 源值，不用解析器输出。核心用例把年-月、仅年份或空的第一段时间放在带区间的第二条记录之前。更多用例覆盖反向顺序、两个单段时间、三条混合/反向记录、松散折行页眉版式和链接恢复的页眉。这些 Education 用例以及 `import-annotations.test.ts` 中的标题/注释边界用例，运行在 `pdf-import.ts` 的 `edgeCaseTemplates` 上：在全部 18 套模板中，尝试过的每种解析器变更都至少在六个之一上失败。`import-education.test.ts` 比较完整 Education 条目，包括日期/学位/领域/成绩/地点/网站/完整描述，以及每个源词。同一断言在修复前的 v9 上会失败。

`packages/import/src/pdf-lines.test.ts` 检查外部几何：未分配的右侧正文文本要保留；后面没有佐证的标题对不做投影；相同排版保持通用解析。这些保护避免歧义块在不支持精确重建时丢字段。没有新增依赖、模板/公司/学位词表或迁移。原有 180 条全分区源断言保持不变。

精确的归档评审 PDF/源重建、全新的 base/v9/当前逐字段对比、受保护的 SQL/owner GET、失败前/通过后 multipart 和真实构建的浏览器读取凭据：`/tmp/rx93-rework-v10/proof.md`。无网站/自定义链接槽位歧义和有界回退时有意重复 Summary 的问题，记在 RX-93 的 Linear issue 上。
