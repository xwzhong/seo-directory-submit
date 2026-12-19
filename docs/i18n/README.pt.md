<h1 align="center"><a href="https://github.com/xwzhong/seo-directory-submit">SEO Directory Submit</a></h1>

<p align="center">
  <a href="../../README.md">🇺🇸&nbsp;English</a> | <a href="../../README.zh-CN.md">🇨🇳&nbsp;简体中文</a> | <a href="README.zh-Hant.md">🇭🇰&nbsp;繁體中文</a> | <a href="README.ja.md">🇯🇵&nbsp;日本語</a> | <a href="README.es.md">🇪🇸&nbsp;Español</a> | <a href="README.de.md">🇩🇪&nbsp;Deutsch</a><br>
  <a href="README.fr.md">🇫🇷&nbsp;Français</a> | <strong>🇧🇷&nbsp;Português</strong> | <a href="README.ru.md">🇷🇺&nbsp;Русский</a> | <a href="README.it.md">🇮🇹&nbsp;Italiano</a> | <a href="README.nl.md">🇳🇱&nbsp;Nederlands</a> | <a href="README.pl.md">🇵🇱&nbsp;Polski</a>
</p>

<p align="center">
  <a href="../../skills/seo-directory-submit/references/directories.md"><img src="https://img.shields.io/badge/directories-62-087F71" alt="Diretórios"></a>
  <a href="https://github.com/xwzhong/seo-directory-submit/releases/tag/v1.0.2"><img src="https://img.shields.io/badge/version-1.0.2-4C6380" alt="Versão"></a>
  <a href="https://github.com/xwzhong/seo-directory-submit/actions/workflows/ci.yml"><img src="https://github.com/xwzhong/seo-directory-submit/actions/workflows/ci.yml/badge.svg" alt="Testes"></a>
  <a href="../../LICENSE"><img src="https://img.shields.io/badge/license-MIT-475569" alt="Licença"></a>
</p>

**Envie seu site a diretórios gratuitos com um único pedido e acompanhe quais páginas foram publicadas.**

Informe seu domínio ao Codex, Claude Code ou Cursor. O agente seleciona os diretórios mais adequados entre [62 opções](../../skills/seo-directory-submit/references/directories.md), preenche os formulários com os dados da página inicial pública e traz os links para você conferir.

Não é preciso criar contas nos diretórios, fornecer e-mail ou usar chaves de API. Retome o trabalho sem manter uma planilha.

## Início rápido

Instale com a [Skills CLI](https://github.com/vercel-labs/skills) usando Node.js 22.20 ou superior e npm.

```sh
npx skills add xwzhong/seo-directory-submit -g
```

Substitua `example.com` por um domínio que você tenha autorização para divulgar e faça o pedido ao agente.

```text
Envie example.com para diretórios de sites gratuitos.
```

**Quer ver as opções primeiro?** Peça “Mostre os diretórios adequados para example.com sem enviar nada”. O agente consulta a página inicial sem fazer envios.

[Codex, Claude Code e Cursor](../../docs/guide.md#installation) · [ZIP para WorkBuddy](../../docs/guide.md#workbuddy) · [Outros agentes (guia em inglês)](../../docs/guide.md#agent-support)

> **Requisitos** · O agente precisa de acesso ao terminal e à rede. Os formulários também exigem um navegador.

## O que você recebe

**Exemplo de relatório** · `example.com` · 8 diretórios selecionados · Dados ilustrativos

| Resultado | Quantidade | Detalhes |
|---|---:|---|
| Envios confirmados | **5** | 2 páginas publicadas e 3 solicitações em análise. |
| Sem envio confirmado | **3** | 1 página já existia, 1 diretório exigia login e 1 envio ficou sem confirmação por tempo esgotado. |
| Publicações verificadas | **3** | 2 publicadas após o envio e 1 que já existia. |

Abra os links públicos do relatório para conferir. O recibo confirma o envio. Só uma página pública conta como publicação. Se houver dúvida sobre a entrega, o agente registra a tentativa e não repete o envio automaticamente.

## O que mais você pode pedir

| Objetivo | Pedido |
|---|---|
| Testar um diretório | Envie example.com apenas ao TechTools Launchpad. |
| Retomar | Continue enviando example.com aos demais diretórios adequados. |
| Ver o progresso | Mostre o relatório salvo de example.com. |
| Consultar publicações | Quais diretórios já listam example.com? Mostre os links. |
| Acompanhar diariamente | Confira todos os dias os envios pendentes de example.com. |
| Pausar | Pause a verificação diária de example.com. |
| Compartilhar | Exporte o relatório de example.com em CSV. |

A verificação diária é opcional. Às **10h no horário local**, o agente consulta os envios pendentes ou incertos que já podem ser revistos. Ele não reenvia solicitações. [Agendamento e comandos (em inglês)](../../docs/guide.md#daily-checks)

## Onde meu site pode aparecer?

O agente considera idioma, tema e funcionalidades. Clique no nome de um diretório para ver as regras de envio e verificação.

| Seu site | Possíveis diretórios |
|---|---|
| Ferramenta online gratuita | [PromoteIndex](../../skills/seo-directory-submit/references/directories.md#promoteindex), [The Free Tools Directory](../../skills/seo-directory-submit/references/directories.md#the-free-tools-directory), [Gratistack](../../skills/seo-directory-submit/references/directories.md#gratistack) |
| Produto de IA | [CHAAAM](../../skills/seo-directory-submit/references/directories.md#chaaam), [RecoPilotAI](../../skills/seo-directory-submit/references/directories.md#recopilotai), [AI Tools Free Today](../../skills/seo-directory-submit/references/directories.md#ai-tools-free-today) |
| Servidor MCP público | [MCPALL](../../skills/seo-directory-submit/references/directories.md#mcpall), [MCPVault](../../skills/seo-directory-submit/references/directories.md#mcpvault), [mcp.tc](../../skills/seo-directory-submit/references/directories.md#mcptc) |
| Site em chinês | [中文导航](../../skills/seo-directory-submit/references/directories.md#中文导航), [35 导航](../../skills/seo-directory-submit/references/directories.md#35-导航), [星云导航](../../skills/seo-directory-submit/references/directories.md#星云导航) |
| Projeto de web design | [Navbar Gallery](../../skills/seo-directory-submit/references/directories.md#navbar-gallery), [Footer](../../skills/seo-directory-submit/references/directories.md#footer), [HOVERSTAT.ES](../../skills/seo-directory-submit/references/directories.md#hoverstates) |

[Ver os 62 diretórios](../../skills/seo-directory-submit/references/directories.md) · [Critérios de seleção (em inglês)](../../docs/guide.md#directory-selection)

O catálogo inclui **4 APIs**, **17 formulários via Playwright** e **41 formulários tratados pelo navegador do agente**. A disponibilidade depende do seu site, das regras atuais e das ferramentas do agente.

## Privacidade e limites

- **Apenas opções gratuitas.** O agente ignora diretórios que exigem pagamento, cadastro, dados de contato, link de retorno ou verificação humana. Use apenas materiais que você tem permissão para compartilhar.
- **Histórico local.** Os recibos e comprovantes ficam em `~/.seo-directory-submit/`. As consultas podem revelar seu domínio. Cada envio vai direto ao diretório escolhido.
- **Continue no mesmo dispositivo.** O agente compara o histórico com os registros públicos para evitar duplicações. Preserve o histórico ao trocar de dispositivo. [Como funciona o acompanhamento (em inglês)](../../docs/guide.md#tracking)
- **Publicação em diretórios, indexação e posição nas buscas são resultados distintos.** Não há garantia de publicação ou de melhora na classificação. Siga as [políticas de spam do Google](https://developers.google.com/search/docs/essentials/spam-policies).

## Contribua

[Sugerir um diretório gratuito](https://github.com/xwzhong/seo-directory-submit/issues/new?template=directory.md) · [Relatar um problema](https://github.com/xwzhong/seo-directory-submit/issues/new?template=bug.md) · [Guia de contribuição](../../CONTRIBUTING.md) · [Segurança](../../SECURITY.md)

## Licença

[MIT](../../LICENSE)

## Apoiadores

[sitesontop.com](https://sitesontop.com)
