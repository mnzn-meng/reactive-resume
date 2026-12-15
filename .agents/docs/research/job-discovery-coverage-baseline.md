# RX-78：职位发现覆盖率基线与 ATS 直连决策

2026 年 11 月 1 日基于 `main` 的 `6a595ebf2` 测量。Linear：RX-78（计划项 APP-09）。

## 决策

**否决雇主 ATS 直连适配器。** 搜索服务商为大多数定向查询找到了确切的开放职位，且它返回的每条招聘系统职位都仍开放。最大的实测损失不是搜索覆盖率，而是 `packages/api/src/features/applications/posting.ts` 中的启事校验：它拒绝了很多搜索确实找到的、由雇主自己托管的启事副本。修复这个校验比做数据源适配器便宜，而且仍在现有启事归属方范围内。

只有后续基线出现启事校验无法解释的覆盖或新鲜度缺口时，才重新审视数据源适配器。

## 测量内容

- **基准真值**：Greenhouse（`boards-api.greenhouse.io`）、Lever（`api.lever.co`）和 Ashby（`api.ashbyhq.com`）的公开招聘板 API。每家公司的开放职位按 ID 排序，取三分之一和三分之二处的职位。共得到 14 家公司的 26 条职位（Greenhouse：GitLab、Airbnb、Stripe、Figma、Cloudflare、Databricks；Lever：Spotify、Palantir、Zoox；Ashby：Ramp、Notion、Linear、Supabase）。Vercel 和 Deel 的开放职位少于三条，跳过。
- **搜索**：Firecrawl search，一种受支持的联网连接，每次查询 10 条结果。查询后缀与 `searchJobPostings` 相同，会在用户输入后追加 `job posting`：
  - **定向**：`{公司} {职位} job posting`，模拟用户查找已知职位。
  - **发现**：`{职位} {首个列出的地点} job posting`，不带公司名，模拟定时发现搜索。
- **精确命中**：结果地址带有该职位的 ID（Spotify 自有站点则用标题 slug）。
- **被接受**：精确命中与 `posting.ts` 中的 `POSTING_URLS` 列表匹配，排除 LinkedIn。列表之外的页面只有在恰好带一条 JobPosting 记录时才被接受。
- **新鲜度**：任何查询返回的每条 Greenhouse、Lever 或 Ashby 职位地址，都用同一公开 API 复核。

## 结果

| 查询 | 完成数 | 找到确切职位 | 精确命中被认可的职位地址 | 找到 LinkedIn 副本 |
| ---- | -----: | -----------: | -----------------------: | -----------------: |
| 定向 |     26 |    21（81%） |                13（50%） |          19（73%） |
| 发现 |     25 |    12（48%） |                 8（32%） |          10（40%） |

一条发现查询在重试后触发服务商限流，已排除。

- **新鲜度**：所有查询返回的 22 个不同 Greenhouse、Lever 和 Ashby 职位地址都仍然开放。没有返回过期职位。
- **找到却被拒**：8 条定向精确命中位于雇主招聘站点（Airbnb、Stripe、Databricks、Spotify、Linear），而不是招聘系统自己的地址。抓取的页面 HTML 中只有 Stripe 带 JobPosting 记录。Airbnb、Databricks、Linear 和 Spotify 没有，所以 `readOpenPosting` 会把这些页面视为不是单条启事。其中几个地址仍带招聘系统 ID：Databricks 把 Greenhouse ID 放在路径末尾，Linear 把 Ashby 职位 UUID 放在 `linear.app/careers/{uuid}`。
- **未找到**：5 条定向查询没有找到职位副本：Cloudflare（孟买客户经理）、Databricks（墨尔本解决方案架构师）、Palantir 的两条职位（发布于 2021 和 2025 年），以及 Ramp（商业客户经理经理）。不带公司名的发现查询大多返回招聘板搜索页，现有列表过滤器已经丢弃它们。

## 数据源适配器会带来的成本

每个适配器都需要雇主发现（哪个 board slug 属于哪家雇主）、三种以上载荷格式的规范化、与搜索结果和 LinkedIn 副本的重复处理、关闭职位检测、限流，以及 API 变化时的持续维护。它还必须留在现有联网访问和启事边界之后，并在 Web 和移动端表现一致。上面的基线没有显示出足以证明这些成本合理的大缺口。

## 建议的后续（未开始）

在 `posting.ts` 中，当雇主托管页面地址带有可识别的招聘系统 ID，或通过读取该招聘系统的公开启事确认时，把它当作一条启事接受。在本样本中，这最多能把 21 条定向精确命中中的 8 条从被拒变为被接受。它不需要新服务商、schema 或用户可见流程。

## 局限

- 只测了一个搜索服务商。Exa、Tavily 和 SearXNG 因本环境没有凭据或实例而未测。
- 26 条职位、14 家公司、英文标题、多为美国和欧洲地点，且在一天内测量。百分比应视为需要重复的基线，不是发布阈值。
- JobPosting 检测用的是普通请求返回的原始 HTML。会渲染 JavaScript 的服务商可能看到本次检查漏掉的记录。
- 没有使用账号数据、凭据或真实申请。

## 复现

1. 从公开招聘板 API 抓取每家公司的开放职位，取按 ID 排序列表中三分之一和三分之二处的职位。
2. 用联网连接的搜索分别跑两种查询，每次 10 条结果。
3. 用 `posting.ts` 的 `POSTING_URLS` 模式给精确命中和被认可地址打分。
4. 用招聘板 API 复核每条返回的 Greenhouse、Lever 和 Ashby 地址。
