<h1 align="center"><a href="https://github.com/xwzhong/seo-directory-submit">SEO Directory Submit</a></h1>

<p align="center">
  <a href="README.md">🇺🇸&nbsp;English</a> | <strong>🇨🇳&nbsp;简体中文</strong> | <a href="docs/i18n/README.zh-Hant.md">🇭🇰&nbsp;繁體中文</a> | <a href="docs/i18n/README.ja.md">🇯🇵&nbsp;日本語</a> | <a href="docs/i18n/README.es.md">🇪🇸&nbsp;Español</a> | <a href="docs/i18n/README.de.md">🇩🇪&nbsp;Deutsch</a><br>
  <a href="docs/i18n/README.fr.md">🇫🇷&nbsp;Français</a> | <a href="docs/i18n/README.pt.md">🇧🇷&nbsp;Português</a> | <a href="docs/i18n/README.ru.md">🇷🇺&nbsp;Русский</a> | <a href="docs/i18n/README.it.md">🇮🇹&nbsp;Italiano</a> | <a href="docs/i18n/README.nl.md">🇳🇱&nbsp;Nederlands</a> | <a href="docs/i18n/README.pl.md">🇵🇱&nbsp;Polski</a>
</p>

<p align="center">
  <a href="skills/seo-directory-submit/references/directories.md"><img src="https://img.shields.io/badge/directories-62-087F71" alt="目录数量"></a>
  <a href="https://github.com/xwzhong/seo-directory-submit/releases/tag/v1.0.2"><img src="https://img.shields.io/badge/version-1.0.2-4C6380" alt="版本"></a>
  <a href="https://github.com/xwzhong/seo-directory-submit/actions/workflows/ci.yml"><img src="https://github.com/xwzhong/seo-directory-submit/actions/workflows/ci.yml/badge.svg" alt="测试"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-475569" alt="许可证"></a>
</p>

**只给一个域名，自动投稿到免费导航站，拿到可核对的收录链接。**

网站刚上线？在 Codex、Claude Code 或 Cursor 里说一句话，智能体就会从 [62 家导航站](skills/seo-directory-submit/references/directories.md)中筛选合适的目录，根据公开首页填写资料，并跟踪每次投稿。

无需注册导航站账号、提供邮箱或 API Key，也不用自己维护投稿表。

## 快速开始

准备好 Node.js 22.20 或更高版本和 npm，通过 [Skills CLI](https://github.com/vercel-labs/skills) 安装。

```sh
npx skills add xwzhong/seo-directory-submit -g
```

把 `example.com` 换成你有权推广的网站，直接对智能体说。

```text
提交 example.com 到导航网站
```

**想先看看能投哪些？** 说“看看 example.com 适合哪些导航站，先不投稿”。智能体读取网站首页并匹配目录，不会发出投稿。

[Codex、Claude Code 和 Cursor](docs/guide.zh-CN.md#安装) · [WorkBuddy 技能包](docs/guide.zh-CN.md#workbuddy) · [其他客户端](docs/guide.zh-CN.md#客户端支持)

> **运行条件** · 智能体需要运行命令和联网的权限，网页投稿还需要浏览器。

## 投完能看到什么？

**示例报告** · `example.com` · 本次选择 8 家导航站 · 数字仅作演示

| 结果 | 数量 | 明细 |
|---|---:|---|
| 已提交 | **5** | 2 家已公开收录，3 家仍在审核 |
| 未提交 | **3** | 1 家原本就已收录，1 家要求登录，1 家请求超时、送达待确认 |
| 已确认收录 | **3** | 投稿后新增 2 家，加上原本已收录的 1 家 |

可以点开报告里的链接，逐条核实收录结果。投稿回执只证明平台已受理，查到公开条目才计入收录。送达不明时会保留记录，避免重复投稿。

## 接下来可以怎么问？

| 你想做什么 | 直接对智能体说 |
|---|---|
| 先试一家 | 只把 example.com 提交到 TechTools Launchpad |
| 中断后继续 | 继续提交 example.com 到剩下符合条件的导航站 |
| 查看本地进度 | 查看 example.com 的导航网站提交报告 |
| 查收录链接 | 哪些导航站已经收录了 example.com？列出链接 |
| 每天自动复查 | 开启 example.com 每日收录复查 |
| 暂停复查 | 暂停 example.com 每日收录复查 |
| 导出给团队 | 把 example.com 的投稿记录导出为 CSV |

每日复查默认关闭。开启后，每天上午 10 点（本地时间）只复查到期的待审核和送达不明记录，不会自动重投。[查看定时复查和命令行用法](docs/guide.zh-CN.md#每日复查)

## 我的网站适合投到哪里？

智能体会根据网站语言、主题和功能匹配目录。点击站名可以查看投稿要求和收录核验方式。

| 网站类型 | 可能匹配的导航站 |
|---|---|
| 免费在线工具 | [PromoteIndex](skills/seo-directory-submit/references/directories.md#promoteindex)、[The Free Tools Directory](skills/seo-directory-submit/references/directories.md#the-free-tools-directory)、[Gratistack](skills/seo-directory-submit/references/directories.md#gratistack) |
| AI 产品 | [CHAAAM](skills/seo-directory-submit/references/directories.md#chaaam)、[RecoPilotAI](skills/seo-directory-submit/references/directories.md#recopilotai)、[AI Tools Free Today](skills/seo-directory-submit/references/directories.md#ai-tools-free-today) |
| 公开的 MCP 服务 | [MCPALL](skills/seo-directory-submit/references/directories.md#mcpall)、[MCPVault](skills/seo-directory-submit/references/directories.md#mcpvault)、[mcp.tc](skills/seo-directory-submit/references/directories.md#mcptc) |
| 中文网站 | [中文导航](skills/seo-directory-submit/references/directories.md#中文导航)、[35 导航](skills/seo-directory-submit/references/directories.md#35-导航)、[星云导航](skills/seo-directory-submit/references/directories.md#星云导航) |
| 网页设计作品 | [Navbar Gallery](skills/seo-directory-submit/references/directories.md#navbar-gallery)、[Footer](skills/seo-directory-submit/references/directories.md#footer)、[HOVERSTAT.ES](skills/seo-directory-submit/references/directories.md#hoverstates) |

[查看全部 62 家导航站](skills/seo-directory-submit/references/directories.md) · [了解筛选规则](docs/guide.zh-CN.md#如何筛选导航站)

清单中有 **4 家提供 API**，**17 家支持 Playwright 填表**，**41 家由智能体调用浏览器处理**。实际可投数量取决于网站类型、各站当前规则和客户端能力。

## 隐私与限制

- **只走免费渠道。** 遇到付费、注册、必填联系方式、强制回链或人工验证时跳过。只使用你有权分享的资料。
- **记录留在本机。** 回执和收录证据保存在 `~/.seo-directory-submit/`。查重时可能向对应目录发送域名，投稿由本机直连所选导航站。
- **下次可以继续。** 智能体会核对本机记录和公开条目，避免重复投稿。换设备时请保留原有记录。[了解进度统计](docs/guide.zh-CN.md#进度与收录)
- **导航站收录、搜索引擎索引和搜索排名是三个不同的结果。** 项目不承诺收录数量或排名提升，请遵循 [Google 搜索垃圾内容政策](https://developers.google.com/search/docs/essentials/spam-policies)。

## 参与贡献

[推荐免费导航站](https://github.com/xwzhong/seo-directory-submit/issues/new?template=directory.md) · [反馈投稿失效](https://github.com/xwzhong/seo-directory-submit/issues/new?template=bug.md) · [贡献指南](CONTRIBUTING.md) · [安全说明](SECURITY.md)

## 许可证

[MIT](LICENSE)

## 支持者

[sitesontop.com](https://sitesontop.com)
