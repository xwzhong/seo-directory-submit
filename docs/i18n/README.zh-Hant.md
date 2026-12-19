<h1 align="center"><a href="https://github.com/xwzhong/seo-directory-submit">SEO Directory Submit</a></h1>

<p align="center">
  <a href="../../README.md">🇺🇸&nbsp;English</a> | <a href="../../README.zh-CN.md">🇨🇳&nbsp;简体中文</a> | <strong>🇭🇰&nbsp;繁體中文</strong> | <a href="README.ja.md">🇯🇵&nbsp;日本語</a> | <a href="README.es.md">🇪🇸&nbsp;Español</a> | <a href="README.de.md">🇩🇪&nbsp;Deutsch</a><br>
  <a href="README.fr.md">🇫🇷&nbsp;Français</a> | <a href="README.pt.md">🇧🇷&nbsp;Português</a> | <a href="README.ru.md">🇷🇺&nbsp;Русский</a> | <a href="README.it.md">🇮🇹&nbsp;Italiano</a> | <a href="README.nl.md">🇳🇱&nbsp;Nederlands</a> | <a href="README.pl.md">🇵🇱&nbsp;Polski</a>
</p>

<p align="center">
  <a href="../../skills/seo-directory-submit/references/directories.md"><img src="https://img.shields.io/badge/directories-62-087F71" alt="目錄數量"></a>
  <a href="https://github.com/xwzhong/seo-directory-submit/releases/tag/v1.0.2"><img src="https://img.shields.io/badge/version-1.0.2-4C6380" alt="版本"></a>
  <a href="https://github.com/xwzhong/seo-directory-submit/actions/workflows/ci.yml"><img src="https://github.com/xwzhong/seo-directory-submit/actions/workflows/ci.yml/badge.svg" alt="測試"></a>
  <a href="../../LICENSE"><img src="https://img.shields.io/badge/license-MIT-475569" alt="授權條款"></a>
</p>

**只要提供網域名稱，就能向免費網站目錄提交資料，並取得可核對的收錄連結。**

網站剛上線？告訴 Codex、Claude Code 或 Cursor 你的網域，AI 助理就會從 [62 個網站目錄](../../skills/seo-directory-submit/references/directories.md)中找出合適的選項，根據公開首頁填寫表單，並追蹤每次提交的結果。

無須註冊目錄帳戶、提供電郵地址或 API 金鑰。進度會儲存在本機，方便你隨時繼續。

## 快速開始

準備好 Node.js 22.20 或以上版本和 npm，使用 [Skills CLI](https://github.com/vercel-labs/skills) 安裝。

```sh
npx skills add xwzhong/seo-directory-submit -g
```

將 `example.com` 換成你有權推廣的網站網域，然後告訴 AI 助理。

```text
將 example.com 提交到免費網站目錄。
```

**想先看看有哪些合適的目錄？** 說「預覽適合 example.com 的網站目錄，先不要提交」。助理只會讀取首頁和比對目錄。

[Codex、Claude Code 和 Cursor](../../docs/guide.zh-CN.md#安装) · [WorkBuddy 技能套件](../../docs/guide.zh-CN.md#workbuddy) · [其他用戶端（簡體中文指南）](../../docs/guide.zh-CN.md#客户端支持)

> **執行條件** · 助理需要執行命令和連線至網絡的權限，網頁表單還需要瀏覽器。

## 提交後會看到甚麼？

**報告範例** · `example.com` · 選了 8 個目錄，數字僅供示範

| 結果 | 數量 | 詳情 |
|---|---:|---|
| 已提交 | **5** | 2 個已公開收錄，3 個仍在審核。 |
| 未提交 | **3** | 1 個早已收錄，1 個要求登入，1 個因請求逾時而無法確認是否送達。 |
| 已確認收錄 | **3** | 提交後新增 2 個，另有 1 個原本已收錄。 |

你可以開啟報告中的公開連結逐一核對。收到回條代表平台已受理，找到公開條目才算收錄。無法確認是否送達時，助理會保留紀錄，不會自動重送。

## 接下來可以怎樣問？

| 目的 | 告訴 AI 助理 |
|---|---|
| 先試一個目錄 | 只將 example.com 提交到 TechTools Launchpad。 |
| 繼續提交 | 繼續將 example.com 提交到其餘合適的目錄。 |
| 查看已儲存的進度 | 顯示 example.com 的提交報告。 |
| 查閱收錄連結 | 哪些目錄已收錄 example.com？請列出連結。 |
| 每日自動檢查 | 每天檢查 example.com 尚待確認的收錄紀錄。 |
| 暫停檢查 | 暫停 example.com 的每日檢查。 |
| 分享結果 | 將 example.com 的提交紀錄匯出為 CSV。 |

每日檢查預設關閉。啟用後，每天在當地時間**上午 10 點**檢查已到期的待審核和送達不明紀錄，不會自動重送。 [排程與命令列用法（簡體中文）](../../docs/guide.zh-CN.md#每日复查)

## 哪些目錄適合我的網站？

助理會根據語言、主題和功能選擇目錄。點選目錄名稱即可查看提交和核實收錄的規則。

| 網站類型 | 可能合適的目錄 |
|---|---|
| 免費網上工具 | [PromoteIndex](../../skills/seo-directory-submit/references/directories.md#promoteindex)、[The Free Tools Directory](../../skills/seo-directory-submit/references/directories.md#the-free-tools-directory)、[Gratistack](../../skills/seo-directory-submit/references/directories.md#gratistack) |
| AI 產品 | [CHAAAM](../../skills/seo-directory-submit/references/directories.md#chaaam)、[RecoPilotAI](../../skills/seo-directory-submit/references/directories.md#recopilotai)、[AI Tools Free Today](../../skills/seo-directory-submit/references/directories.md#ai-tools-free-today) |
| 公開 MCP 伺服器 | [MCPALL](../../skills/seo-directory-submit/references/directories.md#mcpall)、[MCPVault](../../skills/seo-directory-submit/references/directories.md#mcpvault)、[mcp.tc](../../skills/seo-directory-submit/references/directories.md#mcptc) |
| 中文網站 | [中文导航](../../skills/seo-directory-submit/references/directories.md#中文导航)、[35 导航](../../skills/seo-directory-submit/references/directories.md#35-导航)、[星云导航](../../skills/seo-directory-submit/references/directories.md#星云导航) |
| 網頁設計作品 | [Navbar Gallery](../../skills/seo-directory-submit/references/directories.md#navbar-gallery)、[Footer](../../skills/seo-directory-submit/references/directories.md#footer)、[HOVERSTAT.ES](../../skills/seo-directory-submit/references/directories.md#hoverstates) |

[查看全部 62 個目錄](../../skills/seo-directory-submit/references/directories.md) · [篩選準則（簡體中文）](../../docs/guide.zh-CN.md#如何筛选导航站)

清單涵蓋 **4 個 API**、**17 份 Playwright 表單**和 **41 份由助理透過瀏覽器處理的表單**。實際可用的目錄取決於你的網站、平台現行規則和用戶端功能。

## 私隱與限制

- **只使用免費選項。** 如需付款、註冊、聯絡資料、放置反向連結或人手驗證，助理會略過該目錄。只使用你有權分享的資料。
- **紀錄儲存在本機。** 回條和收錄證據儲存在 `~/.seo-directory-submit/`。查詢時目錄可能收到你的網域，提交資料會直接傳送至所選目錄。
- **可在同一部裝置繼續。** 助理會核對本機紀錄和公開條目，避免重複提交。更換裝置時請保留原有紀錄。 [進度與收錄（簡體中文）](../../docs/guide.zh-CN.md#进度与收录)
- **目錄收錄、搜尋引擎索引和排名是不同的結果。** 本專案不保證收錄或提升排名。請遵守 [Google 垃圾內容政策](https://developers.google.com/search/docs/essentials/spam-policies)。

## 參與貢獻

[推薦免費目錄](https://github.com/xwzhong/seo-directory-submit/issues/new?template=directory.md) · [回報提交問題](https://github.com/xwzhong/seo-directory-submit/issues/new?template=bug.md) · [貢獻指南](../../CONTRIBUTING.md) · [安全說明](../../SECURITY.md)

## 授權條款

[MIT](../../LICENSE)

## 支持者

[sitesontop.com](https://sitesontop.com)
