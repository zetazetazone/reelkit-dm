# Spanish in Reelkit DM

The console speaks Spanish or English. One install runs for one Instagram account, so the language is one setting for
the whole install: `language` in `reelkit-dm.config.json` (`"es"` or `"en"`). `npm run setup` asks it (new installs
default to Spanish) and builds it into `src/brand.ts` as `LANG`.

## How a text gets translated

- Write the text in English and wrap it: `tl("Messages received")`. Import with `import { tl } from "./i18n";`.
- Put the Spanish in the dictionary file for that part of the console, keyed by the exact English:
  `src/i18n/es_shell.ts` (sidebar, login, public pages, Home, Contacts, Settings), `src/i18n/es_pages.ts` (Inbox,
  AI, automations list, Basic automations, server messages), `src/i18n/es_editor.ts` (the flow editor in the browser).
- A value that changes goes in braces: `tl("{n} contacts", { n })`. The Spanish keeps the same `{n}`.
- Plurals: use two keys (`"1 contact"` / `"{n} contacts"`), chosen in code.
- Always double quotes inside `tl("...")`: `test/i18n.test.ts` finds every `tl("...")` in `src/` and fails if one has no
  Spanish entry or the placeholders differ.
- The flow editor (`src/flow_editor.ts`) runs in the browser. It has its own `tl()` with the same rules, and its
  Spanish lives in `es_editor.ts`.
- Dates and numbers shown in the browser use the browser's own language. On the server, use `LOCALE` from `src/i18n.ts`.

## What never gets translated

- What Instagram users receive: DMs, public comment replies, button titles the owner wrote. That is the owner's text.
- The AI's prompts and anything sent to Claude.
- Log lines, error codes, database values, URLs, CSS class names, and any string the code compares against.

## Words

Neutral Spanish, "tú", short sentences, plain words. Use Instagram's own Spanish words.

| English | Spanish |
|---|---|
| automation | automatización |
| trigger | disparador |
| flow | flujo |
| Publish / Published / Draft / Live | Publicar / Publicada / Borrador / Activa |
| Inbox | Bandeja de entrada |
| Contacts | Contactos |
| Settings | Ajustes |
| Home | Inicio |
| post / reel / story | publicación / reel / historia |
| comment / reply | comentario / respuesta |
| DM, message | DM, mensaje |
| keyword | palabra clave |
| tag | etiqueta |
| quick reply | respuesta rápida |
| button | botón |
| click-through rate (CTR) | tasa de clics (CTR) |
| reply rate | tasa de respuesta |
| reach | alcance |
| contact (person) | contacto |
| Log in / Log out | Iniciar sesión / Cerrar sesión |
| Save | Guardar |
| Delete / Trash | Eliminar / Papelera |
| Dark mode / Light mode | Modo oscuro / Modo claro |
