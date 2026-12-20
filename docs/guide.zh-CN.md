# SEO Directory Submit 使用指南

[返回项目首页](../README.zh-CN.md) · [English](guide.md) · **简体中文**

[安装](#安装) · [客户端支持](#客户端支持) · [如何筛选导航站](#如何筛选导航站) · [进度与收录](#进度与收录) · [每日复查](#每日复查) · [命令行](#命令行) · [常见问题](#常见问题)

## 安装

请准备 Node.js 22.20 或更高版本、npm 和允许运行命令的客户端。技能首次联网时会通过 `npm ci --ignore-scripts` 将锁定版本的依赖安装到 `~/.seo-directory-submit/` 下。Playwright 使用本机已有的 Chrome、Edge 或兼容 Chromium，不会自动下载浏览器。

以下安装方式**任选一种**。安装完成后重新加载客户端。

### Skills CLI

通过 [Skills CLI](https://github.com/vercel-labs/skills) 全局安装，按提示选择客户端。

```sh
npx skills add xwzhong/seo-directory-submit -g
```

只安装到一个客户端时，使用对应的命令。

| 客户端 | 全局安装命令 |
|---|---|
| Codex | `npx skills add xwzhong/seo-directory-submit -g -a codex` |
| Claude Code | `npx skills add xwzhong/seo-directory-submit -g -a claude-code` |
| Cursor | `npx skills add xwzhong/seo-directory-submit -g -a cursor` |

有本地源码时，也可以在仓库根目录运行 `npx skills add . -g`。

### WorkBuddy

1. 下载 [v1.0.2 正式版技能 ZIP](https://github.com/xwzhong/seo-directory-submit/releases/download/v1.0.2/seo-directory-submit-v1.0.2.zip) 和 [SHA-256 校验文件](https://github.com/xwzhong/seo-directory-submit/releases/download/v1.0.2/seo-directory-submit-v1.0.2.zip.sha256)。
2. 导入前核对摘要，确认压缩包根目录有 `SKILL.md`。如需从当前源码构建 v1.0.11，在仓库根目录使用 Python 3.10 或更高版本运行 `python scripts/package.py`，即可生成 `dist/seo-directory-submit-v1.0.11.zip` 和对应的 `.sha256` 校验文件。
3. 在 WorkBuddy 中进入 **技能 → 添加技能 → 上传技能**，选择生成的技能包。详见 [WorkBuddy 官方上传说明](https://www.codebuddy.cn/docs/workbuddy/From-Beginner-to-Expert-Guide/Function-Description/Skills-Market)。

### 手动复制

将完整的[技能文件夹](../skills/seo-directory-submit)复制到客户端支持的路径，例如 `~/.agents/skills/seo-directory-submit/` 或 `~/.claude/skills/seo-directory-submit/`。保留脚本、参考资料和依赖锁定文件。

## 客户端支持

本项目遵循 [Agent Skills 开放标准](https://agentskills.io/specification)。客户端标识和安装路径见 [Skills CLI 兼容清单](https://github.com/vercel-labs/skills/blob/main/docs/agents.md)。

| 客户端 | v1.0.2 验证范围 |
|---|---|
| Codex | 已在 Windows 验证 Skills CLI 安装和客户端识别。 |
| Cursor | 已验证 Skills CLI 安装，尚未验证编辑器内执行。 |
| Claude Code | 已检查 Skills CLI 安装，尚未验证登录后的执行。 |
| WorkBuddy | 已检查 ZIP 内容和命令行启动，尚未验证客户端导入与执行。 |
| 其他兼容目标 | GitHub Copilot、Gemini CLI、OpenCode、Windsurf、Cline、Antigravity、Kiro CLI |
| 更多兼容目标 | CodeBuddy、Qwen Code、Kimi Code CLI、Qoder、Trae、OpenClaw、Roo Code、Amp、Goose |

实投后已核实 Sites on Top、Listicle、Listed Startups、Canopy Launches、Yesaas、NETCITY LINK、built.indie 和 1st.com.tr 的公开条目。Site Stumble、Startup Alternatives、巴中信息港、デザインのこと、The Vibing Library、四好导航、AI Web Directory、Linki.hu、Best-Links.ru、Morfeo.cz、Surf.sk、Lisää linkki 和 Waslat 均已确认受理，公开收录还需复查。实投未覆盖全部 82 家目录。客户端识别技能后，还需允许运行 Node.js、访问 HTTPS、保存本地记录。部分渠道要求浏览器操作权限，开启定时复查还需要本机调度权限。如果 Windows 账户无法创建计划任务，可以手动执行只读复查。

初次使用可以说“预览 example.com 适合哪些免费导航站，不投稿”。把示例域名换成你的网站。预览会根据首页和本地规则筛选，能否提交还取决于实际表单和现行条款。

## 如何筛选导航站

[清单](../skills/seo-directory-submit/references/directories.md)中，**50 家**有既往免费投稿路径记录，另有 **32 家**在公开页面明确提供免费选项。部分平台另有付费加速服务，智能体只使用免费渠道。

[Listed Startups](https://listedstartups.com/docs/agents) 可以即时发布产品。技能会在发布前校验产品网址，再通过条目标识核对公开记录。[Canopy Launches](https://canopystack.dev/launches) 只保留最新 500 条记录，要求搜索引擎不索引目录，并为外链添加 nofollow 标记。已确认的条目也可能过期。

[built.indie](https://built.indie.pit.world/help) 可即时公开产品。预览和发布时均只发送首页网址。公开搜索与产品接口均确认条目已上线并指向该首页后，才会计为收录。无需添加徽章或认领所有权。

[Surf.sk](https://www.surf.sk/pridaj-stranku)、[Lisää linkki](https://lisaalinkki.fi/ohjeet/) 和 [1st.com.tr](https://1st.com.tr/oner) 分别优先选择斯洛伐克语、芬兰语和土耳其语首页。提交前确认页面对当地读者有用。Surf.sk 需要标题、网址和分类。Lisää linkki 在网址确认后需要标题、标签和简短介绍。1st.com.tr 只需网址。分别核验公开搜索结果、目录链接和详情页官网链接。[Waslat](https://waslat.com/user/create-sites) 接受阿拉伯语推荐。查重时同时搜索公开站名和域名，并核对详情页的官网链接。

[Linki.hu](https://linki.hu/ajanlas) 只需域名，适合对匈牙利读者有用的网站。[Best-Links.ru](https://best-links.ru/add/) 接受网址和简短的俄语推荐。[Morfeo.cz](https://www.morfeo.cz/pridat-projekt/nova) 会生成捷克语草稿。提交前核实对应语言页面，按名称和域名查重。Linki.hu 和 Best-Links.ru 的条目离开最新列表后，可用公开分类页举证。Morfeo.cz 需同时核实目录卡片和项目详情页的官网链接。

[AI Web Directory](https://aiwebdir.com/submit) 会自动生成预览。仅在标题、简介和识别语言均与网站相符时提交。多语言网站需核对对应语言的实际页面。收到审核回执后仍记为待审核，直到目录网站地图和公开详情页的主链接共同证实收录。

[四好导航](https://www.4hao.com/submit) 适合提供中文界面的网站。用中文说明用途，将查询凭证保存在操作系统的安全存储中，再通过[网站地图](https://www.4hao.com/sitemap)独立检查是否已公开链接到首页。

[NETCITY LINK](https://link.netcity.co.kr/submit.php) 会自动生成网站缩略图。截图任务回执只能证明登记成功，技能会另行核对公开详情页中的网站主链接。

[The Vibing Library](https://vibing.inc/for-agents) 人工审核创意网页工具和社区推荐。技能在投稿前按域名和项目名查重，只有公开搜索结果与详情记录指向同一首页和目录条目时才计为收录。

[Yesaas](https://yesaas.com/submit/) 会把子域名合并到同一条目。技能只处理 example.org 这类由两段组成的域名，也接受带 www 的写法。投稿前先检查详情页并搜索完整域名，投稿后独立核验公开页面。[平台条款](https://yesaas.com/terms/)禁止自动批量投稿。每次只添加一个网站，不评分、不写评论。

1. 技能检查公开 HTTPS 首页、跳转、规范网址和索引指令，提取站名、简介、语言与网站功能。
2. 根据目录要求判断是否匹配。例如免费工具可以考虑 PromoteIndex，投向 MCPVault 则需要官网公开链接的 MCP 服务代码仓库。
3. 发送前核对本地记录与公开收录证据。如果需要由智能体操作表单，还会在浏览器中确认免费条件、适用范围与授权要求。
4. 每次发送前先在 SQLite 中登记本次尝试，防止并发重投。取得回执后单独核实公开条目。

| 渠道 | 数量 | 如何执行 |
|---|---:|---|
| 官方 API | 8 | Node.js 向对应平台发送必要的公开信息。 |
| Playwright 表单 | 20 | 使用独立的临时浏览器会话填写适配的表单。 |
| 客户端浏览器 | 54 | 由智能体通过浏览器工具核对并提交。单独运行命令行时，这些渠道会标为等待客户端处理。 |

### 投稿授权与素材

仅提交你有权推广的网站。智能体可以同意目录为收录而展示、排版或编辑你有权提供的资料。平台对自动化另有规定时也必须遵守，例如 [TuringLinks 条款](https://turinglinks.com/terms)禁止自动批量投稿。无法满足要求时跳过该站。

选填联系方式和图片留空。必须提供图片时，只使用来源明确、有权使用且符合格式和大小限制的公开素材。图片可以公开访问，并不代表可以转载。涉及私人截图、无法核实的声明、额外营销授权或版权转让时跳过。要求 CC0 的渠道只使用已有相应授权的资料。

### Sites on Top

只指定这个目录时，Skill 仅发送域名，由目录直接读取公开首页。先请求 `GET /api/v1/sites/{domain}`。只有 JSON `404 not_found` 且 `next=submit` 才允许新投稿。HTML 错误页或接口关闭时不会发送 `POST /api/v1/submissions`。

`201` 且 `created=true` 表示新增受理，`200` 且 `created=false` 表示已有记录。两者都要独立核验公开详情页和外链。公开查询会隐藏非公开记录，所以查无公开条目后仍可能收到 `403` 拒绝。遵守拒绝和限流结果，超时或审核未完成时只复查，不自动重投，也不切换到网页表单。

## 进度与收录

本地数据库位于 `~/.seo-directory-submit/submissions.sqlite`。完整域名与目录 ID 共同确定一条当前记录，并保留历史事件。子域名分别记录。`status` 显示整份清单的进度，使用 `--only` 时只汇报所选目录的结果。

| 指标 | 统计口径 |
|---|---|
| 已提交 | 收到平台明确受理的回执，可能仍在审核。 |
| 未提交 | 暂无确认回执，包括跳过、投稿前已有条目和送达不明。 |
| 已收录 | 公开条目或已发布的目录 API 记录与该网站匹配。HTTP 200、草稿和回执本身都不能作为收录证明。 |
| 审核中 | 平台已受理，尚未发现公开记录或最终决定。 |
| 送达待确认 | 无法确认是否送达，保留记录等待复查。 |

**已提交 + 未提交 = 本次所选目录总数。** 已收录单独统计，区分投稿前已有、投稿后发现、无法归因三种情况。之前已确认的链接若无法打开，请同时查看最近一次核验结果。

CSV 导出到同一个私有目录。换设备前请保留原有记录，并核对过去的投稿。部分目录的公开搜索可能不完整。平台返回的管理密钥通过 Windows DPAPI、macOS 钥匙串或 Linux Secret Service 保存。安全存储失败时会丢弃密钥并显示提示。详见[安全说明](../SECURITY.md)。

## 每日复查

对智能体说“开启 example.com 每日收录复查”。任务在当地时间**每天上午 10 点**运行，只查询已到复查时间的待审核和送达不明记录，不会重新投稿。

| Windows | macOS | Linux |
|---|---|---|
| 任务计划程序 | LaunchAgent | 用户级 systemd timer |

可以随时要求查看、暂停、恢复或删除指定域名的复查任务。恢复任务或移动安装目录后，使用 `enable` 更新。卸载技能前请先删除定时任务。

## 命令行

在[安装后的技能目录](../skills/seo-directory-submit)运行以下命令，并将 `example.com` 换成自己的域名。

**查看和导出** · `list`、`status` 和 `export` 只读写本机资料。`dry-run` 会读取首页，`verify` 会访问导航站。

```sh
node scripts/cli.mjs list
node scripts/cli.mjs dry-run example.com
node scripts/cli.mjs status example.com
node scripts/cli.mjs verify example.com
node scripts/cli.mjs export example.com
```

**投稿** · 以下命令可能公开网站信息。使用 `--only` 限定清单中的目录 ID，省略该参数时会考虑整个清单。预览和复查也支持这一参数。

```sh
node scripts/cli.mjs submit example.com --only sitesontop
node scripts/cli.mjs submit example.com --only sitesontop,vellum
```

**管理定时任务** · 按需选择一项。

| 操作 | 命令 |
|---|---|
| 开启或恢复 | `node scripts/cli.mjs schedule example.com enable` |
| 查看 | `node scripts/cli.mjs schedule example.com status` |
| 暂停 | `node scripts/cli.mjs schedule example.com pause` |
| 删除 | `node scripts/cli.mjs schedule example.com remove` |

## 常见问题

**为什么预览时能匹配，最后却没提交？** 在线表单可能有变化。遇到付费、登录、必填邮箱、强制回链、验证码或浏览器权限不足时，技能会跳过并记录原因。

**投稿途中退出了怎么办？** 发送前的登记会保留。让智能体先复查再继续，已受理或送达不明的尝试都不会自动重投。

**能一次提交一串域名吗？** 每次只处理一个有权推广的网站。请选择相关目录并遵守平台规则。目录公开收录不保证搜索引擎索引或排名。
