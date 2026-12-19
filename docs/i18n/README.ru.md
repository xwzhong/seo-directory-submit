<h1 align="center"><a href="https://github.com/xwzhong/seo-directory-submit">SEO Directory Submit</a></h1>

<p align="center">
  <a href="../../README.md">🇺🇸&nbsp;English</a> | <a href="../../README.zh-CN.md">🇨🇳&nbsp;简体中文</a> | <a href="README.zh-Hant.md">🇭🇰&nbsp;繁體中文</a> | <a href="README.ja.md">🇯🇵&nbsp;日本語</a> | <a href="README.es.md">🇪🇸&nbsp;Español</a> | <a href="README.de.md">🇩🇪&nbsp;Deutsch</a><br>
  <a href="README.fr.md">🇫🇷&nbsp;Français</a> | <a href="README.pt.md">🇧🇷&nbsp;Português</a> | <strong>🇷🇺&nbsp;Русский</strong> | <a href="README.it.md">🇮🇹&nbsp;Italiano</a> | <a href="README.nl.md">🇳🇱&nbsp;Nederlands</a> | <a href="README.pl.md">🇵🇱&nbsp;Polski</a>
</p>

<p align="center">
  <a href="../../skills/seo-directory-submit/references/directories.md"><img src="https://img.shields.io/badge/directories-62-087F71" alt="Каталоги"></a>
  <a href="https://github.com/xwzhong/seo-directory-submit/releases/tag/v1.0.2"><img src="https://img.shields.io/badge/version-1.0.2-4C6380" alt="Версия"></a>
  <a href="https://github.com/xwzhong/seo-directory-submit/actions/workflows/ci.yml"><img src="https://github.com/xwzhong/seo-directory-submit/actions/workflows/ci.yml/badge.svg" alt="Тесты"></a>
  <a href="../../LICENSE"><img src="https://img.shields.io/badge/license-MIT-475569" alt="Лицензия"></a>
</p>

**Отправьте сайт в бесплатные каталоги одной командой и узнайте, где он уже опубликован.**

Укажите домен в Codex, Claude Code или Cursor. Агент выберет подходящие варианты из [62 каталога](../../skills/seo-directory-submit/references/directories.md), заполнит формы по данным с общедоступной главной страницы и вернёт ссылки для проверки.

Не нужны аккаунты в каталогах, адрес электронной почты или ключи API. Прогресс сохраняется автоматически, отдельную таблицу вести не придётся.

## Быстрый старт

Установите навык через [Skills CLI](https://github.com/vercel-labs/skills). Понадобятся Node.js версии 22.20 или новее и npm.

```sh
npx skills add xwzhong/seo-directory-submit -g
```

Замените `example.com` на домен, который вы вправе продвигать, и попросите агента выполнить задачу.

```text
Отправь example.com в бесплатные каталоги сайтов.
```

**Хотите сначала посмотреть список?** Попросите «Покажи подходящие каталоги для example.com без отправки заявок». Агент прочитает главную страницу и покажет варианты.

[Codex, Claude Code и Cursor](../../docs/guide.md#installation) · [ZIP для WorkBuddy](../../docs/guide.md#workbuddy) · [Другие агенты (руководство на английском)](../../docs/guide.md#agent-support)

> **Требования** · Агенту нужен доступ к командной строке и сети, а для веб-форм также к браузеру.

## Что будет в отчёте

**Пример отчёта** · `example.com` · Выбрано 8 каталогов · Условные данные

| Результат | Количество | Подробности |
|---|---:|---|
| Заявки отправлены | **5** | 2 записи опубликованы, 3 проходят проверку. |
| Отправка не подтверждена | **3** | 1 запись уже существовала, 1 каталог потребовал входа, 1 запрос завершился по тайм-ауту. |
| Публикации подтверждены | **3** | 2 записи появились после подачи заявок, 1 существовала ранее. |

Откройте ссылки в отчёте и проверьте публикации. Квитанция подтверждает приём заявки. Для подтверждения публикации нужна общедоступная запись. Если результат отправки неизвестен, агент сохранит попытку без автоматической повторной отправки.

## Другие команды

| Задача | Что сказать агенту |
|---|---|
| Попробовать один каталог | Отправь example.com только в TechTools Launchpad. |
| Продолжить | Продолжи отправку example.com в остальные подходящие каталоги. |
| Посмотреть прогресс | Покажи сохранённый отчёт по example.com. |
| Найти публикации | В каких каталогах уже есть example.com? Покажи ссылки. |
| Включить проверку | Каждый день проверяй заявки по example.com, по которым ещё нет ответа. |
| Приостановить | Приостанови ежедневную проверку example.com. |
| Экспортировать | Экспортируй отчёт по example.com в CSV. |

Ежедневная проверка включается по запросу. В **10 утра по местному времени** агент проверяет ожидающие и неопределённые заявки, для которых наступил срок проверки. Повторных отправок нет. [Расписание и команды (на английском)](../../docs/guide.md#daily-checks)

## Где может появиться мой сайт?

Агент учитывает язык, тематику и функции сайта. Нажмите на название каталога, чтобы узнать правила подачи и проверки заявок.

| Тип сайта | Подходящие каталоги |
|---|---|
| Бесплатный веб-инструмент | [PromoteIndex](../../skills/seo-directory-submit/references/directories.md#promoteindex), [The Free Tools Directory](../../skills/seo-directory-submit/references/directories.md#the-free-tools-directory), [Gratistack](../../skills/seo-directory-submit/references/directories.md#gratistack) |
| Продукт на основе ИИ | [CHAAAM](../../skills/seo-directory-submit/references/directories.md#chaaam), [RecoPilotAI](../../skills/seo-directory-submit/references/directories.md#recopilotai), [AI Tools Free Today](../../skills/seo-directory-submit/references/directories.md#ai-tools-free-today) |
| Публичный MCP-сервер | [MCPALL](../../skills/seo-directory-submit/references/directories.md#mcpall), [MCPVault](../../skills/seo-directory-submit/references/directories.md#mcpvault), [mcp.tc](../../skills/seo-directory-submit/references/directories.md#mcptc) |
| Сайт на китайском языке | [中文导航](../../skills/seo-directory-submit/references/directories.md#中文导航), [35 导航](../../skills/seo-directory-submit/references/directories.md#35-导航), [星云导航](../../skills/seo-directory-submit/references/directories.md#星云导航) |
| Примеры веб-дизайна | [Navbar Gallery](../../skills/seo-directory-submit/references/directories.md#navbar-gallery), [Footer](../../skills/seo-directory-submit/references/directories.md#footer), [HOVERSTAT.ES](../../skills/seo-directory-submit/references/directories.md#hoverstates) |

[Все 62 каталог](../../skills/seo-directory-submit/references/directories.md) · [Критерии отбора (на английском)](../../docs/guide.md#directory-selection)

В списке **4 API**, **17 форм для Playwright** и **41 форма для браузера агента**. Доступность зависит от сайта, действующих правил каталогов и инструментов агента.

## Конфиденциальность и ограничения

- **Только бесплатные варианты.** Агент пропускает каталоги, требующие оплаты, регистрации, контактных данных, обратной ссылки или проверки человеком. Используйте только разрешённые к публикации материалы.
- **Локальная история.** Квитанции и подтверждения хранятся в `~/.seo-directory-submit/`. При проверке каталог может получить ваш домен. Заявка отправляется напрямую в выбранный каталог.
- **Продолжение на том же устройстве.** Агент сверяет историю с публичными записями, чтобы избежать повторов. Сохраните историю при смене устройства. [Как работает учёт (на английском)](../../docs/guide.md#tracking)
- **Публикация в каталоге, индексация и позиции в поиске — разные показатели.** Гарантий публикации и роста позиций нет. Соблюдайте [правила Google в отношении спама](https://developers.google.com/search/docs/essentials/spam-policies).

## Участие в проекте

[Предложить бесплатный каталог](https://github.com/xwzhong/seo-directory-submit/issues/new?template=directory.md) · [Сообщить о проблеме](https://github.com/xwzhong/seo-directory-submit/issues/new?template=bug.md) · [Руководство для участников](../../CONTRIBUTING.md) · [Безопасность](../../SECURITY.md)

## Лицензия

[MIT](../../LICENSE)

## Поддержка проекта

[sitesontop.com](https://sitesontop.com)
