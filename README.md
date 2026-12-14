<div align="center">
  <a href="https://zhiye.example">
    <img src="apps/web/public/opengraph/banner.png" alt="职页" />
  </a>

  <h1>职页</h1>

  <p>职页是一款免费的简历制作和职业生涯管理工具：写简历、检查简历、跟踪求职申请。</p>

  <p>
    <a href="https://zhiye.example"><strong>立即开始</strong></a>
  </p>
</div>

---

注册一个免费账号，导入已有简历或从空白开始，边写边看成品页面。可以下载 PDF、Word、Markdown 或 JSON 文件。

数据属于你。没有追踪、没有广告，也没有付费版本。可选的 AI 功能使用你自己接入的服务商。

## 功能

**撰写、设计、检查**

- 重新设计的编辑器：正文内直接编辑，页面上点击即可选中
- 由 Forme 驱动的实时 PDF 预览与浏览器端下载，渲染在后台 worker 中完成
- 富文本、自定义分区、拖拽排序，以及格式统一的结构化日期
- 自动保存、未保存草稿的本地恢复，最多 200 步撤销
- 适配手机与平板，支持键盘快捷键和可搜索的命令栏

**模板与定制**

- 18 套模板，包括新增的「极简」与「画廊」，都用手上的内容实时预览
- 单栏、双栏与 ATS 友好的模板筛选
- 字体预设、自定义字体、颜色、间距、A4 与 Letter 纸张，以及左右侧栏
- 内容溢出时，通过调整密度、页边距和字号来适配合适的页数
- 用语义化 CSS 编写自定义样式，并可在页面上直接挑选元素

**简历检查**

- 可读性检查，每条问题都标在对应的那一行
- 招聘启事关键词匹配，并展示筛选软件实际读到的文本
- 对导出的 PDF 做检查，另可选 AI 写作评审
- 公开的 [ATS 检查器](https://zhiye.example/ats-checker)，在浏览器内读取 PDF，无需账号

**文档**

- 一个可搜索的简历库，支持标签、排序以及网格或列表视图
- 把简历关联到某次申请，相关细节集中在一处
- 自动版本与命名版本，都可预览和恢复
- 回收站支持撤销，保留 30 天

**求职申请**

- 列表、看板、洞察和日历四种视图，跟踪从「已收藏」到「Offer」的全过程
- 从链接或粘贴的招聘启事保存职位；可选通过 Firecrawl、Tavily 或 Exa 做关键词搜索
- 针对已保存的职位定制简历
- 记录联系人、笔记、跟进、申请结果以及投出去的文档
- 安排面试、导出日历事件，以 CSV 导入或导出申请

**AI 助手**

- 助手就在简历或求职信旁边，对话与当前文档绑定
- 拟修改会说明改了什么、为什么改；每条建议都可接受或拒绝
- 改进选中文字、评审写作，或根据简历与招聘启事起草求职信
- 可接入 OpenAI、Anthropic、Google Gemini、OpenRouter、Ollama 等服务商及兼容端点
- 可选的联网搜索与页面阅读；自托管者可配置共享的 AI 与联网服务

**导入、导出与分享**

- 导入职页 JSON、JSON Resume、LinkedIn 数据导出、PDF 与 Word 文件
- JSON、LinkedIn 与可读 PDF 的导入不依赖 AI；Word 导入需要已接入的服务商
- 简历与求职信可导出为 PDF、Word（DOCX）、Markdown 或 JSON
- REST API，覆盖文档管理、导入、导出、检查与申请流程

**隐私与掌控**

- 没有追踪和广告；可导出账号数据或删除账号
- 支持通行密钥（passkey）与关联的第三方登录
- 英文与简体中文界面、浅色/深色/跟随系统主题，以及减少动态效果

## 模板

<table>
  <tr>
    <td align="center">
      <img src="apps/web/public/templates/jpg/azurill.jpg" alt="侧栏" width="150" />
      <br /><sub><b>侧栏</b></sub>
    </td>
    <td align="center">
      <img src="apps/web/public/templates/jpg/bronzor.jpg" alt="账页" width="150" />
      <br /><sub><b>账页</b></sub>
    </td>
    <td align="center">
      <img src="apps/web/public/templates/jpg/chikorita.jpg" alt="页边" width="150" />
      <br /><sub><b>页边</b></sub>
    </td>
    <td align="center">
      <img src="apps/web/public/templates/jpg/ditto.jpg" alt="紧凑" width="150" />
      <br /><sub><b>紧凑</b></sub>
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="apps/web/public/templates/jpg/gengar.jpg" alt="午夜" width="150" />
      <br /><sub><b>午夜</b></sub>
    </td>
    <td align="center">
      <img src="apps/web/public/templates/jpg/glalie.jpg" alt="霜白" width="150" />
      <br /><sub><b>霜白</b></sub>
    </td>
    <td align="center">
      <img src="apps/web/public/templates/jpg/kakuna.jpg" alt="经典" width="150" />
      <br /><sub><b>经典</b></sub>
    </td>
    <td align="center">
      <img src="apps/web/public/templates/jpg/lapras.jpg" alt="清爽" width="150" />
      <br /><sub><b>清爽</b></sub>
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="apps/web/public/templates/jpg/leafish.jpg" alt="双列" width="150" />
      <br /><sub><b>双列</b></sub>
    </td>
    <td align="center">
      <img src="apps/web/public/templates/jpg/onyx.jpg" alt="标准" width="150" />
      <br /><sub><b>标准</b></sub>
    </td>
    <td align="center">
      <img src="apps/web/public/templates/jpg/persian.jpg" alt="编辑风" width="150" />
      <br /><sub><b>编辑风</b></sub>
    </td>
    <td align="center">
      <img src="apps/web/public/templates/jpg/pikachu.jpg" alt="星火" width="150" />
      <br /><sub><b>星火</b></sub>
    </td>
    <td align="center">
      <img src="apps/web/public/templates/jpg/rhyhorn.jpg" alt="学术" width="150" />
      <br /><sub><b>学术</b></sub>
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="apps/web/public/templates/jpg/ditgar.jpg" alt="肖像" width="150" />
      <br /><sub><b>肖像</b></sub>
    </td>
    <td align="center">
      <img src="apps/web/public/templates/jpg/meowth.jpg" alt="利落" width="150" />
      <br /><sub><b>利落</b></sub>
    </td>
    <td align="center">
      <img src="apps/web/public/templates/jpg/scizor.jpg" alt="商务" width="150" />
      <br /><sub><b>商务</b></sub>
    </td>
    <td align="center">
      <img src="apps/web/public/templates/jpg/porygon.jpg" alt="极简" width="150" />
      <br /><sub><b>极简</b></sub>
    </td>
    <td align="center">
      <img src="apps/web/public/templates/jpg/smeargle.jpg" alt="画廊" width="150" />
      <br /><sub><b>画廊</b></sub>
    </td>
  </tr>
</table>

## 快速开始

想马上开始写，用[线上版本](https://zhiye.example)；想在本地跑这份代码，用 Docker 与 Docker Compose：

```bash
# 克隆仓库
git clone --depth=1 https://github.com/mnzn-meng/zhiye.git zhiye
cd zhiye

# 生成本地配置
cp .env.example .env
# 编辑 .env：设置 AUTH_SECRET 和一个单独的 ENCRYPTION_SECRET。
# 每个密钥可以这样生成：openssl rand -hex 32

# 构建应用，并启动 PostgreSQL、Redis 与 SeaweedFS
docker compose up -d --build

# 在浏览器中打开 http://localhost:3000
```

这样构建的是当前检出的源码。

## 技术栈

| 类别     | 技术                                       |
| -------- | ------------------------------------------ |
| Web 应用 | React 19 SPA、TanStack Router 与 Vite      |
| 服务端   | Node.js 26 或 Cloudflare Workers 上的 Hono |
| 语言     | TypeScript                                 |
| 单体仓库 | pnpm 与 Turborepo                          |
| 数据库   | PostgreSQL 配合 Drizzle ORM                |
| API      | oRPC 与 OpenAPI REST                       |
| 认证     | Better Auth                                |
| 样式     | Tailwind CSS                               |
| UI 组件  | Base UI + 共享 UI 包                       |
| 状态管理 | Zustand + TanStack Query                   |
| PDF 渲染 | Forme，查看器使用 PDF.js                   |
| 富文本   | TipTap                                     |
| 本地化   | Lingui                                     |

## 参与贡献

每一份贡献都有价值，改一个错别字或做一个新功能都算。

1. Fork 本仓库
2. 新建功能分支（`git checkout -b feature/amazing-feature`）
3. 用 Conventional Commits 提交改动（`git commit -m 'feat: add amazing feature'`）
4. 推送分支（`git push origin feature/amazing-feature`）
5. 发起 Pull Request

## 许可证

[MIT](./LICENSE) —— 随你怎么用。
