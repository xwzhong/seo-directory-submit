<h1 align="center"><a href="https://github.com/xwzhong/seo-directory-submit">SEO Directory Submit</a></h1>

<p align="center">
  <a href="../../README.md">🇺🇸&nbsp;English</a> | <a href="../../README.zh-CN.md">🇨🇳&nbsp;简体中文</a> | <a href="README.zh-Hant.md">🇭🇰&nbsp;繁體中文</a> | <strong>🇯🇵&nbsp;日本語</strong> | <a href="README.es.md">🇪🇸&nbsp;Español</a> | <a href="README.de.md">🇩🇪&nbsp;Deutsch</a><br>
  <a href="README.fr.md">🇫🇷&nbsp;Français</a> | <a href="README.pt.md">🇧🇷&nbsp;Português</a> | <a href="README.ru.md">🇷🇺&nbsp;Русский</a> | <a href="README.it.md">🇮🇹&nbsp;Italiano</a> | <a href="README.nl.md">🇳🇱&nbsp;Nederlands</a> | <a href="README.pl.md">🇵🇱&nbsp;Polski</a>
</p>

<p align="center">
  <a href="../../skills/seo-directory-submit/references/directories.md"><img src="https://img.shields.io/badge/directories-62-087F71" alt="ディレクトリ"></a>
  <a href="https://github.com/xwzhong/seo-directory-submit/releases/tag/v1.0.2"><img src="https://img.shields.io/badge/version-1.0.2-4C6380" alt="バージョン"></a>
  <a href="https://github.com/xwzhong/seo-directory-submit/actions/workflows/ci.yml"><img src="https://github.com/xwzhong/seo-directory-submit/actions/workflows/ci.yml/badge.svg" alt="テスト"></a>
  <a href="../../LICENSE"><img src="https://img.shields.io/badge/license-MIT-475569" alt="ライセンス"></a>
</p>

**ドメインを伝えるだけで、無料ディレクトリへの登録申請から掲載確認まで。**

Codex、Claude Code、Cursor にドメインを伝えると、エージェントが [62 件のディレクトリ](../../skills/seo-directory-submit/references/directories.md)からサイトに合うものを選びます。公開トップページをもとにフォームを記入し、掲載を確認できたページのリンクを返します。

ディレクトリのアカウント、メールアドレス、API キーは不要です。進捗は端末に保存され、続きから再開できます。

## クイックスタート

Node.js 22.20 以降と npm を用意し、[Skills CLI](https://github.com/vercel-labs/skills) でインストールします。

```sh
npx skills add xwzhong/seo-directory-submit -g
```

`example.com` を掲載申請の権限があるドメインに置き換えて、エージェントに依頼します。

```text
example.com を無料のウェブディレクトリに登録申請して。
```

**まず候補を確認したい場合**は「example.com に合うディレクトリをプレビューして。申請はしないで」と依頼します。トップページを読み、候補を絞り込むだけです。

[Codex、Claude Code、Cursor](../../docs/guide.md#installation) · [WorkBuddy 用 ZIP](../../docs/guide.md#workbuddy) · [その他のエージェント（英語）](../../docs/guide.md#agent-support)

> **動作要件** · コマンドの実行とネットワーク接続が必要です。フォームの操作にはブラウザも使用します。

## 結果の見方

**レポート例** · `example.com` · 選択した 8 件のディレクトリ。数値は説明用です。

| 結果 | 件数 | 内訳 |
|---|---:|---|
| 申請済み | **5** | 2 件掲載、3 件審査中。 |
| 未申請・送信未確認 | **3** | 1 件は掲載済み、1 件はログイン必須、1 件はタイムアウトで送信結果が不明。 |
| 掲載確認済み | **3** | 申請後に 2 件、申請前から 1 件。 |

レポートのリンクから公開ページを確認できます。受付通知だけでは掲載に数えません。送信結果が不明な場合は記録を残し、自動で再送しません。

## 次にできること

| 目的 | 依頼の例 |
|---|---|
| 1 件だけ試す | example.com を TechTools Launchpad だけに申請して。 |
| 再開する | example.com の申請を、残りの条件に合うディレクトリで続けて。 |
| 進捗を見る | example.com の保存済み申請レポートを見せて。 |
| 掲載先を確認する | example.com を掲載しているディレクトリのリンクを一覧にして。 |
| 毎日確認する | example.com の結果待ちの申請を毎日確認して。 |
| 確認を止める | example.com の毎日の確認を一時停止して。 |
| 結果を共有する | example.com の申請記録を CSV に書き出して。 |

毎日の確認は初期設定では無効です。有効にすると、現地時間の**午前 10 時**に、再確認の期日を迎えた審査中または送信未確認の項目だけを調べます。再申請は行いません。 [スケジュールと CLI（英語）](../../docs/guide.md#daily-checks)

## どんなサイトに使える？

言語、テーマ、機能から候補を選びます。各ディレクトリ名をクリックすると、申請条件と掲載の確認方法を参照できます。

| サイトの種類 | 候補の例 |
|---|---|
| 無料ウェブツール | [PromoteIndex](../../skills/seo-directory-submit/references/directories.md#promoteindex), [The Free Tools Directory](../../skills/seo-directory-submit/references/directories.md#the-free-tools-directory), [Gratistack](../../skills/seo-directory-submit/references/directories.md#gratistack) |
| AI 製品 | [CHAAAM](../../skills/seo-directory-submit/references/directories.md#chaaam), [RecoPilotAI](../../skills/seo-directory-submit/references/directories.md#recopilotai), [AI Tools Free Today](../../skills/seo-directory-submit/references/directories.md#ai-tools-free-today) |
| 公開 MCP サーバー | [MCPALL](../../skills/seo-directory-submit/references/directories.md#mcpall), [MCPVault](../../skills/seo-directory-submit/references/directories.md#mcpvault), [mcp.tc](../../skills/seo-directory-submit/references/directories.md#mcptc) |
| 中国語のサイト | [中文导航](../../skills/seo-directory-submit/references/directories.md#中文导航), [35 导航](../../skills/seo-directory-submit/references/directories.md#35-导航), [星云导航](../../skills/seo-directory-submit/references/directories.md#星云导航) |
| ウェブデザイン作品 | [Navbar Gallery](../../skills/seo-directory-submit/references/directories.md#navbar-gallery), [Footer](../../skills/seo-directory-submit/references/directories.md#footer), [HOVERSTAT.ES](../../skills/seo-directory-submit/references/directories.md#hoverstates) |

[全 62 件を見る](../../skills/seo-directory-submit/references/directories.md) · [選定基準（英語）](../../docs/guide.md#directory-selection)

内訳は **API が 4 件**、**Playwright で操作するフォームが 17 件**、**エージェントのブラウザで操作するフォームが 41 件**です。利用できる範囲はサイトの内容、最新の規約、エージェントの機能によって変わります。

## プライバシーと制限

- **無料の方法のみを使用。** 支払い、会員登録、連絡先、相互リンク、人による認証が必須の場合はスキップします。共有する権利のある素材だけを使います。
- **履歴は端末内に保存。** 受付記録と掲載の証拠は `~/.seo-directory-submit/` に保存されます。照会時にドメインが相手に伝わる場合があります。申請は選択したディレクトリへ直接送信します。
- **同じ端末で再開可能。** 履歴と公開ページを照合し、重複申請を防ぎます。端末を変える際は履歴を引き継いでください。 [進捗管理（英語）](../../docs/guide.md#tracking)
- **掲載、検索エンジンへの登録、検索順位は別の指標です。** 掲載や順位向上の保証はありません。次のポリシーを守ってください。 [Google のスパムに関するポリシー](https://developers.google.com/search/docs/essentials/spam-policies)

## プロジェクトへの参加

[無料ディレクトリの提案](https://github.com/xwzhong/seo-directory-submit/issues/new?template=directory.md) · [申請の不具合を報告](https://github.com/xwzhong/seo-directory-submit/issues/new?template=bug.md) · [貢献ガイド](../../CONTRIBUTING.md) · [セキュリティ](../../SECURITY.md)

## ライセンス

[MIT](../../LICENSE)

## サポーター

[sitesontop.com](https://sitesontop.com)
