<h1 align="center"><a href="https://github.com/xwzhong/seo-directory-submit">SEO Directory Submit</a></h1>

<p align="center">
  <a href="../../README.md">🇺🇸&nbsp;English</a> | <a href="../../README.zh-CN.md">🇨🇳&nbsp;简体中文</a> | <a href="README.zh-Hant.md">🇭🇰&nbsp;繁體中文</a> | <a href="README.ja.md">🇯🇵&nbsp;日本語</a> | <strong>🇪🇸&nbsp;Español</strong> | <a href="README.de.md">🇩🇪&nbsp;Deutsch</a><br>
  <a href="README.fr.md">🇫🇷&nbsp;Français</a> | <a href="README.pt.md">🇧🇷&nbsp;Português</a> | <a href="README.ru.md">🇷🇺&nbsp;Русский</a> | <a href="README.it.md">🇮🇹&nbsp;Italiano</a> | <a href="README.nl.md">🇳🇱&nbsp;Nederlands</a> | <a href="README.pl.md">🇵🇱&nbsp;Polski</a>
</p>

<p align="center">
  <a href="../../skills/seo-directory-submit/references/directories.md"><img src="https://img.shields.io/badge/directories-62-087F71" alt="Directorios"></a>
  <a href="https://github.com/xwzhong/seo-directory-submit/releases/tag/v1.0.2"><img src="https://img.shields.io/badge/version-1.0.2-4C6380" alt="Versión"></a>
  <a href="https://github.com/xwzhong/seo-directory-submit/actions/workflows/ci.yml"><img src="https://github.com/xwzhong/seo-directory-submit/actions/workflows/ci.yml/badge.svg" alt="Pruebas"></a>
  <a href="../../LICENSE"><img src="https://img.shields.io/badge/license-MIT-475569" alt="Licencia"></a>
</p>

**Envía tu sitio a directorios gratuitos con una sola petición y comprueba dónde aparece publicado.**

Dale tu dominio a Codex, Claude Code o Cursor. El agente elige entre [62 directorios](../../skills/seo-directory-submit/references/directories.md) los más adecuados, completa los formularios con información de tu página de inicio pública y te devuelve enlaces que puedes comprobar.

No necesitas cuentas en los directorios, correo electrónico ni claves de API. Puedes retomar el trabajo sin llevar una hoja de cálculo.

## Inicio rápido

Instala la herramienta con [Skills CLI](https://github.com/vercel-labs/skills), Node.js 22.20 o posterior y npm.

```sh
npx skills add xwzhong/seo-directory-submit -g
```

Sustituye `example.com` por un dominio que tengas autorización para promocionar y pídele al agente lo siguiente.

```text
Envía example.com a directorios web gratuitos.
```

**¿Prefieres ver las opciones primero?** Pide «Muéstrame los directorios adecuados para example.com sin enviar nada». El agente consulta tu página de inicio sin enviar solicitudes.

[Codex, Claude Code y Cursor](../../docs/guide.md#installation) · [ZIP para WorkBuddy](../../docs/guide.md#workbuddy) · [Otros agentes (guía en inglés)](../../docs/guide.md#agent-support)

> **Requisitos** · El agente necesita acceso a la terminal y a la red. Los formularios web también requieren un navegador.

## Qué resultados obtienes

**Informe de ejemplo** · `example.com` · 8 directorios seleccionados · Datos ilustrativos

| Resultado | Cantidad | Detalle |
|---|---:|---|
| Envíos confirmados | **5** | 2 fichas publicadas y 3 en revisión. |
| Sin envío confirmado | **3** | 1 ficha ya existía, 1 directorio exigía iniciar sesión y 1 solicitud agotó el tiempo de espera. |
| Fichas verificadas | **3** | 2 publicadas tras el envío y 1 que ya existía. |

Abre los enlaces del informe para comprobar las fichas. Un acuse de recibo confirma el envío. Solo cuentan como publicadas las fichas públicas. Si hay dudas sobre la entrega, el agente guarda el intento y evita repetirlo automáticamente.

## Qué más puedes pedir

| Objetivo | Petición |
|---|---|
| Probar con uno | Envía example.com solo a TechTools Launchpad. |
| Reanudar | Continúa enviando example.com a los demás directorios que cumplan los requisitos. |
| Ver el progreso | Muéstrame el informe guardado de example.com. |
| Comprobar publicaciones | ¿Qué directorios ya incluyen example.com? Dame los enlaces. |
| Revisar a diario | Revisa a diario las solicitudes pendientes de example.com. |
| Pausar | Pausa la revisión diaria de example.com. |
| Compartir | Exporta el informe de example.com en CSV. |

La revisión diaria es opcional. A las **10 de la mañana, hora local**, consulta los envíos pendientes o inciertos que toque revisar. No repite los envíos. [Programación y comandos (en inglés)](../../docs/guide.md#daily-checks)

## ¿Dónde puede aparecer mi sitio?

El agente compara idioma, temática y funciones. Pulsa el nombre del directorio para consultar sus requisitos y el método de verificación.

| Tipo de sitio | Posibles directorios |
|---|---|
| Herramienta web gratuita | [PromoteIndex](../../skills/seo-directory-submit/references/directories.md#promoteindex), [The Free Tools Directory](../../skills/seo-directory-submit/references/directories.md#the-free-tools-directory), [Gratistack](../../skills/seo-directory-submit/references/directories.md#gratistack) |
| Producto de IA | [CHAAAM](../../skills/seo-directory-submit/references/directories.md#chaaam), [RecoPilotAI](../../skills/seo-directory-submit/references/directories.md#recopilotai), [AI Tools Free Today](../../skills/seo-directory-submit/references/directories.md#ai-tools-free-today) |
| Servidor MCP público | [MCPALL](../../skills/seo-directory-submit/references/directories.md#mcpall), [MCPVault](../../skills/seo-directory-submit/references/directories.md#mcpvault), [mcp.tc](../../skills/seo-directory-submit/references/directories.md#mcptc) |
| Sitio en chino | [中文导航](../../skills/seo-directory-submit/references/directories.md#中文导航), [35 导航](../../skills/seo-directory-submit/references/directories.md#35-导航), [星云导航](../../skills/seo-directory-submit/references/directories.md#星云导航) |
| Diseño web | [Navbar Gallery](../../skills/seo-directory-submit/references/directories.md#navbar-gallery), [Footer](../../skills/seo-directory-submit/references/directories.md#footer), [HOVERSTAT.ES](../../skills/seo-directory-submit/references/directories.md#hoverstates) |

[Ver los 62 directorios](../../skills/seo-directory-submit/references/directories.md) · [Criterios de selección (en inglés)](../../docs/guide.md#directory-selection)

El catálogo incluye **4 API**, **17 formularios con Playwright** y **41 formularios gestionados desde el navegador del agente**. Las opciones dependen de tu sitio, las normas vigentes y las herramientas disponibles.

## Privacidad y límites

- **Solo opciones gratuitas.** Se omiten los directorios que exigen pago, registro, datos de contacto, enlaces recíprocos o verificación humana. Usa solo material que puedas compartir legalmente.
- **Historial local.** Los recibos y las pruebas de publicación se guardan en `~/.seo-directory-submit/`. Las consultas pueden revelar tu dominio. Cada solicitud se envía directamente al directorio elegido.
- **Reanuda en el mismo equipo.** El agente comprueba el historial y las fichas públicas para evitar duplicados. Conserva el historial si cambias de equipo. [Seguimiento (en inglés)](../../docs/guide.md#tracking)
- **Publicación, indexación y posicionamiento son resultados distintos.** No se garantizan publicaciones ni mejoras de posición. Respeta las [políticas de spam de Google](https://developers.google.com/search/docs/essentials/spam-policies).

## Contribuir

[Proponer un directorio gratuito](https://github.com/xwzhong/seo-directory-submit/issues/new?template=directory.md) · [Informar de un problema](https://github.com/xwzhong/seo-directory-submit/issues/new?template=bug.md) · [Guía de contribución](../../CONTRIBUTING.md) · [Seguridad](../../SECURITY.md)

## Licencia

[MIT](../../LICENSE)

## Patrocinadores

[sitesontop.com](https://sitesontop.com)
