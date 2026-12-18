# SEO Directory Submit

[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Version](https://img.shields.io/badge/v1.0.0-unreleased-lightgrey)](CHANGELOG.md)
[![Tests](https://github.com/xwzhong/seo-directory-submit/actions/workflows/ci.yml/badge.svg)](https://github.com/xwzhong/seo-directory-submit/actions/workflows/ci.yml)

[English](README.md) · [简体中文](README.zh-CN.md)

只需一个域名，即可向匹配的免费导航网站投稿。技能从公开首页提取资料，按目录规则筛选和查重，在本机分别记录投稿进度与公开收录证据。

**开发预览版。** 初版包含 61 家有免费投稿依据的目录。客户端安装和真实投稿仍待验收。

## 快速开始

安装后，把示例域名换成你有权推广的公开网站，直接告诉客户端。

```text
提交 example.com 到导航网站
```

无需提供邮箱、电话、账号、简介、分类、API Key 或图片。遇到无法可靠获取的必填信息，技能会跳过该目录。只想看匹配结果时，可以先说“仅预览，不投稿”。

## 安装

需要 Node.js 22.20 或更高版本、npm，以及允许运行命令和联网的客户端。首次联网操作会执行 `npm ci --ignore-scripts`，将锁定版本的依赖放到用户目录。自动表单使用本机已有的 Chrome、Edge 或兼容 Chromium，不会下载浏览器。

### Skills CLI

通过 [Vercel Skills CLI](https://github.com/vercel-labs/skills) 全局安装。

```sh
npx skills add xwzhong/seo-directory-submit -g
```

也可以按客户端选择下列一条命令。

```sh
npx skills add xwzhong/seo-directory-submit -g -a codex
npx skills add xwzhong/seo-directory-submit -g -a claude-code
npx skills add xwzhong/seo-directory-submit -g -a cursor
```

有本地源码时，在仓库根目录运行 `npx skills add . -g`。手动安装时，将[技能目录](skills/seo-directory-submit)完整复制到客户端支持的位置，例如 `~/.agents/skills/seo-directory-submit/` 或 `~/.claude/skills/seo-directory-submit/`，然后重新加载客户端。

### WorkBuddy

从源码运行 `python scripts/package.py`，或在正式发布后下载对应版本的 ZIP 和 SHA-256 文件。核对摘要后，按[官方上传技能说明](https://www.codebuddy.cn/docs/workbuddy/From-Beginner-to-Expert-Guide/Function-Description/Skills-Market)导入 `dist/seo-directory-submit-v1.0.0.zip`。压缩包根目录包含 `SKILL.md`。也可将完整技能目录复制到客户端的技能目录下。

## 支持的客户端

本项目遵循 [Agent Skills 开放标准](https://agentskills.io/specification)。客户端标识和安装路径请查阅 [Skills CLI 兼容清单](https://github.com/vercel-labs/skills/blob/main/docs/agents.md)。

| 适配状态 | 客户端 |
|---|---|
| 已完成端到端实测 | 待验收 |
| 首批适配目标 | Codex、Claude Code、Cursor、WorkBuddy |
| 其他兼容目标 | GitHub Copilot、Gemini CLI、OpenCode、Windsurf、Cline、Antigravity、Kiro CLI |
| 更多客户端 | CodeBuddy、Qwen Code、Kimi Code CLI、Qoder、Trae、OpenClaw、Roo Code、Amp、Goose |

客户端识别到技能后，调用 API 还需要运行环境和 HTTPS 访问权限，网页投稿另需浏览器。部分目录依赖客户端自带的浏览器工具。沙箱、授权方式和定时任务权限因客户端而异。

## 使用示例

| 目的 | 自然语言指令 |
|---|---|
| 预览匹配 | 预览 example.com 能投哪些免费导航网站，不投稿 |
| 查看进度 | 查看 example.com 的导航网站提交进度 |
| 复查收录 | 检查 example.com 已经被哪些导航站收录 |
| 继续投稿 | 继续提交 example.com 到尚未提交的导航网站 |
| 限定范围 | 只把 example.com 提交到 TechTools Launchpad |
| 导出记录 | 导出 example.com 的导航投稿 CSV |
| 开启复查 | 开启 example.com 每日收录复查 |
| 停止复查 | 停止 example.com 每日收录复查 |

在安装后的技能目录中，也可直接运行以下命令。下列命令中只有 `submit` 会投稿。预览会读取网站首页，复查会访问目录服务。

```sh
node scripts/cli.mjs list
node scripts/cli.mjs dry-run example.com
node scripts/cli.mjs submit example.com --only techtools,sharely
node scripts/cli.mjs verify example.com
node scripts/cli.mjs status example.com
node scripts/cli.mjs export example.com
```

## 工作原理

1. 规范化单个完整主机名，检查 HTTPS 跳转、规范网址、索引指令和首页资料。
2. 按语言、主题和功能筛选目录，排除自投或不符合范围的网站。
3. 查询本地记录和目录公开信息，发送前先在 SQLite 中登记尝试。
4. 按清单顺序调用官方接口或使用隔离的浏览器会话。有相应工具时，客户端可完成需要浏览器操作的表单。
5. 分别保存回执与公开证据，关闭临时会话，汇报统计、公开链接和跳过原因。

## 支持的导航网站

[目录清单](skills/seo-directory-submit/references/directories.md)列出 **61 家目录**的适用范围、必填字段、查重入口、回执特征、收录证据和复查间隔。

| 渠道 | 数量 | 示例 |
|---|---:|---|
| API | 3 | TechTools Launchpad、PromoteIndex、Seventh Feed |
| Playwright 表单 | 18 | Sharely、LinkWith、The Free Tools Directory |
| 客户端浏览器 | 40 | RecoPilotAI、MCPVault、Gratistack |

其中 **32 家**有既往免费投稿路径记录，另有 **29 家**在公开页面明确提供免费选项。投稿前还会核对现行要求。部分目录只接受特定语言或类型的网站，实际可投数量取决于具体域名。

### 投稿授权与素材

投稿仅限你有权推广的网站。智能体可以接受目录展示、排版和编辑收录资料的普通授权，例如 [The Free Tools Directory 的条款](https://thefreetoolsdirectory.com/terms)。需要额外营销授权、版权转让、无法核实的个人声明或尚未取得的平台许可时跳过。

目录必须上传图片时，客户端可使用从公开网站取得且确认有权使用的图标、封面或公开界面截图。无法核实来源、授权或隐私时跳过。选填联系方式和图片均留空。代码仓库、文档和订阅源须有官网公开链接。

单独使用命令行时，客户端浏览器渠道会留给智能体处理。智能体确认免费路径、资料、授权和查重结果后，才会登记并提交一次。实际可投数量取决于网站类型、现行条款、表单变化和浏览器权限。[TuringLinks 条款](https://turinglinks.com/terms)禁止自动批量投稿，仅考虑单个相关网址。

## 投稿与收录记录

SQLite 文件位于 `~/.seo-directory-submit/submissions.sqlite`。完整域名与目录 ID 共同确定一条当前记录，同时保留事件历史。CSV 导出到同一私有目录。指定范围执行时只汇报所选目录，`status` 展示全清单。

- **已提交**需要明确受理回执。**未提交**包括投稿前已存在且无本次回执的条目、跳过、拒绝和送达不明。两项相加等于目录总数。
- **已收录**按曾核实的公开条目独立统计，区分投稿前已有、受理后首次发现、来源未明。最近一次复查失败时会保留历史证据，需参考最近结果。
- **审核中**指已受理、尚未核实公开且无最终拒绝的项目。送达不明的项目只待复查。继续投稿时不会重投已受理或送达不明的项目。

HTTP 200、审核回执、私有预览或草稿均不足以确认公开收录。

## 定时复查

默认关闭。开启后，每天当地时间上午 10 点通过 Windows 任务计划程序、macOS LaunchAgent 或 Linux 用户级 systemd 定时器，只复查到期且结果未定的记录，不会自动重投。需要用户级调度权限。暂停后或移动安装路径后可再次运行 `enable`。卸载前请移除定时任务。

```sh
node scripts/cli.mjs schedule example.com enable
node scripts/cli.mjs schedule example.com status
node scripts/cli.mjs schedule example.com pause
node scripts/cli.mjs schedule example.com remove
```

## 隐私与安全

目录查重可能向相应平台披露域名。每次投稿由本机直连所选目录。技能不会集中上传投稿历史。目录可能公开展示提交的网站资料。

平台返回的管理密钥通过 Windows DPAPI、macOS 钥匙串或 Linux Secret Service 的 `secret-tool` 保存。安全存储失败时会丢弃密钥并在报告中提示。请妥善保管导出文件，详见[安全说明](SECURITY.md)。

## 限制与常见问题

**为什么跳过某个目录？** 可能是网站不符合主题，表单有变化，或目录要求登录、人工验证、回链或付款。技能会记录原因，不会绕过限制。

**能查到以往所有投稿吗？** 目录的公开查询可能不完整。请保留本地记录，在新设备上投稿前核对原项目台账。送达结果不明时请先复查。

**能提升排名吗？** 目录收录、搜索引擎索引和搜索排名是不同指标。项目不承诺固定收录数量或排名提升。只向相关目录投稿，遵循 [Google 搜索垃圾内容政策](https://developers.google.com/search/docs/essentials/spam-policies)。

## 参与贡献

[贡献指南](CONTRIBUTING.md)说明目录规则、离线用例和打包方式。版本进度见[更新日志](CHANGELOG.md)。

## 许可证

[MIT](LICENSE)

## 支持者

[sitesontop.com](https://sitesontop.com)
