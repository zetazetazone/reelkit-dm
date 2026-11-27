# Reelkit DM

[English](README.md) · **Español**

**Automatiza los DMs de Instagram con tu propia herramienta.** Alguien comenta una palabra clave en tu reel y recibe tu DM con el link en un segundo. También tienes respuestas a historias, palabras clave en DMs, un editor visual de flujos, una bandeja de entrada en vivo y tus números.

Es de código abierto y funciona en tu propia cuenta de Cloudflare con la API oficial de Instagram. Tus contactos y conversaciones quedan en tu propia base de datos, y no pagas por contacto: 1.000 DMs automáticos gratis y luego un solo pago de 29,99 USD, para siempre. Si usaste Manychat para Instagram, te vas a sentir en casa: Reelkit DM es una alternativa que instalas tú, para una cuenta de Instagram.

**No necesitas saber programar.** Un comando lo instala y te dice qué tocar.

La consola está en español o en inglés. La instalación te pregunta el idioma.

![Inicio de Reelkit DM: mensajes, alcance, tasa de respuesta y automatizaciones principales](assets/screenshots/home.png)

<sub>Las capturas muestran datos de ejemplo inventados. Puedes abrir la misma consola en tu computadora con `npm run preview`.</sub>

## Qué hace

- **Comentario a DM.** Alguien comenta tu palabra clave en una publicación o reel y recibe tu DM, más una respuesta pública opcional bajo su comentario. Funciona en una publicación, en todas o en la próxima que publiques.
- **Automatizaciones de historias y DMs.** Se activan con una respuesta a tu historia, una mención en una historia, una palabra clave en un DM o el primer mensaje de alguien.
- **Un editor visual de flujos.** Mensajes con botones y respuestas rápidas, esperas, condiciones, pruebas A/B y etiquetas, dibujados como tarjetas en un lienzo. Los borradores se guardan solos; Publicar los activa.
- **Bandeja de entrada.** Todas las conversaciones en vivo en un solo lugar, con fotos, notas de voz y reacciones. Responde a mano cuando quieras.
- **Contactos y etiquetas.** Todas las personas que te escribieron o comentaron, con buscador.
- **Métricas.** Mensajes, personas alcanzadas, tasa de respuesta, tasa de clics y tus mejores automatizaciones.
- **Envíos seguros.** Los mensajes esperan en una cola bajo el límite por hora de Instagram y se reintentan, los comentarios perdidos se recuperan, y tu teléfono puede recibir un aviso si algo falla seguido.
- **Respuestas con IA (beta, opcional).** Un asistente que contesta DMs con tu voz. Está apagado al inicio. Todo lo anterior funciona sin él.

| Tus automatizaciones | Una automatización, con sus números |
| --- | --- |
| ![La lista de automatizaciones con sus ejecuciones y tasas de clics](assets/screenshots/automations.png) | ![Una automatización publicada: el disparador, el mensaje y sus métricas](assets/screenshots/automation.png) |

![La bandeja de entrada: todas las conversaciones, con etiquetas y la ventana para responder](assets/screenshots/inbox.png)

## Qué necesitas

| | Costo | Notas |
| --- | --- | --- |
| Una cuenta **profesional** de Instagram | Gratis | Empresa o Creador. Cámbiala en la app de Instagram: Configuración → Tipo de cuenta y herramientas. |
| Una cuenta de Facebook | Gratis | Se usa una vez, para registrar tu propia app en Meta. Instagram lo pide para cualquier herramienta de DMs. |
| Una cuenta de Cloudflare | Gratis para empezar | Aquí funciona Reelkit DM. La instalación la crea contigo. Una cuenta con mucho movimiento debería pasar a Workers Paid, 5 USD al mes. |
| Una computadora con Node.js 22 o más nuevo | Gratis | Mac, Windows o Linux. Descárgalo de [nodejs.org](https://nodejs.org) (el botón grande "LTS"). |

Reserva unos 45 minutos. Casi todo es hacer clic en el sitio de desarrolladores de Meta, y la instalación te da una página con cada clic y tus propios datos ya puestos.

## Instálalo

La guía completa paso a paso, para personas y para agentes de IA: [docs/GUIA.md](docs/GUIA.md).

### 1. Descarga el código

Abre una terminal. En Mac es la app **Terminal**; en Windows, **PowerShell**. Luego pega:

```bash
git clone https://github.com/zetazetazone/reelkit-dm.git
```

```bash
cd reelkit-dm
```

¿No tienes `git`? Instálalo desde [git-scm.com](https://git-scm.com) y vuelve a correr las dos líneas. (El botón verde **Code** → **Download ZIP** también sirve, pero `npm run update` necesita git para traer versiones nuevas).

### 2. Corre la instalación

**La forma más fácil** es con [Claude Code](https://claude.com/claude-code). Ábrelo en la carpeta y di lo que quieres:

```bash
claude
```

Luego escribe **instálalo**. Claude corre todo, explica cada paso con palabras simples y te guía en las partes que necesitan tus manos.

**O hazlo tú.** Te hace unas preguntas (el idioma de la consola, tu usuario de Instagram, tu nombre o negocio y un email de contacto) y hace el resto:

```bash
npm run setup
```

En los dos casos puedes parar cuando quieras. Vuelve a correrlo y sigue donde quedó.

### Qué hace la instalación y qué haces tú

| La instalación hace esto por ti | Tú haces esto |
| --- | --- |
| Instala las herramientas de Reelkit DM | Responder las preguntas: idioma, usuario de Instagram, tu nombre o negocio, un email de contacto |
| Crea tu base de datos y tu cola de mensajes en Cloudflare | Hacer clic en **Allow** cuando Cloudflare se abra en tu navegador |
| Crea todas las tablas de la base de datos | |
| Crea tus contraseñas y las guarda seguras | |
| Pone Reelkit DM en línea en tu propia dirección | |
| Escribe **MY-SETUP.md**: la dirección y la contraseña de tu consola, y cada clic en Meta con tus datos ya puestos | Seguir sus 9 pasos en el sitio de Meta (unos 15 minutos) y luego pegar dos valores |
| Revisa que Instagram llegue a tu Reelkit DM | Hacer clic en **Iniciar sesión con Instagram** en tu consola nueva |
| Espera tu primer mensaje de prueba | Mandarle un DM a tu cuenta desde otra cuenta |

### 3. Revísalo

```bash
npm run check
```

Mira tu instalación en línea y te dice, con palabras simples, qué funciona y qué arreglar.

## Tu primera automatización

1. Abre tu consola (la dirección está en `MY-SETUP.md`) y haz clic en **Automatización** → **Nueva automatización**.
2. Elige la plantilla **Palabra clave en comentario → enlace por DM** (o **Empezar de cero** y el disparador **El usuario comenta en tu publicación o reel**). Elige la publicación y escribe una palabra clave, por ejemplo `GUIA`.
3. Haz clic en la tarjeta del mensaje y escribe el DM. Pon tu link en su botón.
4. Haz clic en **Probar**. Te da un código de 3 cifras: mándale ese código por DM a tu cuenta desde otra cuenta para ver todo el flujo, las veces que quieras.
5. Haz clic en **Publicar**. Desde ahora, todos los que comenten la palabra clave reciben el DM.

## Cómo funciona, con palabras simples

```mermaid
flowchart LR
  A["Alguien comenta o manda un DM<br/>en Instagram"] -->|"Instagram avisa<br/>a tu Reelkit DM"| B["Tu Reelkit DM<br/>(funciona en Cloudflare)"]
  B -->|"manda tu respuesta"| A
  B <--> C[("Tu base de datos")]
  D["Tú, en la consola"] <--> B
```

- **Instagram avisa a tu Reelkit DM** en cuanto alguien comenta o escribe. Ese aviso se llama *webhook*.
- **Tu Reelkit DM** es un programa pequeño que funciona en Cloudflare (lo llaman *Worker*). Siempre está encendido. Tu computadora puede estar apagada.
- Busca una automatización que coincida y **manda tu respuesta** con la API oficial de Instagram.
- Todo se guarda en **tu base de datos**, también en tu cuenta de Cloudflare.
- **La consola** es el sitio web donde creas automatizaciones, lees tu bandeja de entrada y ves tus números.

El recorrido largo, con un glosario (en inglés): [docs/HOW-IT-WORKS.md](docs/HOW-IT-WORKS.md).

## Comandos de todos los días

Córrelos en la carpeta `reelkit-dm`.

| Comando | Qué hace |
| --- | --- |
| `npm run check` | ¿Funciona todo? Dice qué está mal y cómo arreglarlo. |
| `npm run update` | Trae la versión más nueva de Reelkit DM y la pone en línea. Tus ajustes no se tocan. |
| `npm run setup` | Córrelo otra vez después de cambiar un ajuste o agregar una clave. Siempre es seguro. |
| `npm run preview` | Abre una consola de práctica en tu computadora con datos de ejemplo inventados. No se manda nada. |

## Dónde están tus cosas

Estos archivos son tuyos. Git los ignora, así que las actualizaciones nunca los pisan y nunca se suben por error.

| Archivo | Qué tiene |
| --- | --- |
| `reelkit-dm.config.json` | Tus respuestas: idioma, usuario de Instagram, nombre del negocio, tu link |
| `.env` | Tus contraseñas y claves. Nunca lo compartas. |
| `MY-SETUP.md` | La dirección de tu consola, tu contraseña y tus pasos en Meta. Nunca lo compartas. |
| `src/prompt.ts`, `src/knowledge.ts` | El guion de la IA, si la activas |

Para cambiar el idioma de la consola, cambia `"language"` a `"es"` o `"en"` en `reelkit-dm.config.json` y corre `npm run setup`.

## Actualizaciones

```bash
npm run update
```

Trae la versión más nueva de Reelkit DM, aplica los cambios de base de datos que traiga y pone la versión nueva en línea. Los archivos de arriba no se tocan.

**¿Hiciste un fork en GitHub?** Tu carpeta recibe las actualizaciones de tu fork, no de este repo. Abre tu fork en GitHub y haz clic en **Sync fork** primero, luego corre `npm run update`.

**¿Cambiaste el código tú?** Si una actualización cambia un archivo que editaste, `npm run update` se detiene antes de cambiar nada. Tu Reelkit DM en línea sigue con la versión que tienes. Para juntar tus cambios con la actualización:

```bash
git add -A && git commit -m "Mis cambios"
```

```bash
git pull --no-rebase
```

Luego corre `npm run update` otra vez. Con Claude Code u otro agente de IA, solo pídele "junta la última actualización de Reelkit DM y mantén mis cambios".

## Preguntas

**¿Necesito programar?** No. La instalación es un comando, y las automatizaciones se crean con clics en la consola.

**¿Cuánto cuesta?** Tus primeros 1.000 DMs automáticos son gratis. Después, un solo pago de 29,99 USD lo desbloquea para siempre, con todas las actualizaciones (Desbloquear, en la consola). Tus respuestas en la bandeja de entrada, las de la IA y las pruebas nunca cuentan. El plan gratis de Cloudflare alcanza para empezar; una cuenta con mucho movimiento debería usar su plan de 5 USD al mes. Las respuestas con IA (opcionales) cuestan unos centavos por conversación, que se pagan a Anthropic.

**¿Instagram lo permite?** Usa solo la API oficial de Instagram, la misma que usan otras herramientas de DMs, y sigue sus reglas (mira abajo). Igual, respetarlas es tu responsabilidad.

**¿Dónde están mis datos?** En una base de datos en tu propia cuenta de Cloudflare. Nadie más los ve, tampoco quienes hicimos Reelkit DM.

**¿Puede manejar más de una cuenta de Instagram?** Una cuenta por instalación. Para una segunda cuenta, instálalo otra vez en otra carpeta con `npm run setup -- --name=reelkit-dm-dos`.

**¿Puede mandar DM a mis seguidores nuevos?** No. Instagram no avisa a las apps de afuera cuando alguien te sigue.

**Algo no funciona.** Corre `npm run check` y luego mira [docs/TROUBLESHOOTING.md](docs/TROUBLESHOOTING.md) (en inglés).

## Respuestas con IA (beta)

Un asistente opcional puede contestar DMs con tu voz usando Claude, a partir de un guion y datos que escribes tú. Está apagado al inicio, no se puede encender hasta que su guion esté escrito, y todavía está en desarrollo. Cómo encenderlo (en inglés): [docs/AI.md](docs/AI.md).

## Las reglas de Instagram

- Los mensajes automáticos solo salen dentro de las 24 horas desde el último mensaje, comentario o toque de botón de la persona. Siempre puedes responder a mano desde la app de Instagram.
- Para una cuenta tuya, el acceso estándar de Meta alcanza. No necesitas App Review, pero tu app de Meta tiene que estar en modo **Live**.
- Los botones y las respuestas rápidas se ven en la app de Instagram del teléfono, no en la computadora.
- En algunos lugares hay que avisar que responde un bot. Si activas las respuestas con IA, ajusta `DISCLOSE` en `src/autonomy.ts` donde eso aplique.
- Las fotos, notas de voz y videos se traen cuando los miras y nunca se guardan, como piden los términos de la plataforma de Meta.

## Para desarrolladores

Mira la [versión en inglés](README.md#for-developers) y [docs/SPANISH.md](docs/SPANISH.md) (cómo se traduce la consola).

## Licencia y marcas

[MIT](LICENSE). Reelkit DM lo hace [Reelkit](https://reelkit.video). Está basado en [FewChat](https://github.com/jasonc00person/fewchat) de Jason Cooperson ([@jasoncooperson](https://www.instagram.com/jasoncooperson/)), también MIT. Gracias, Jason.

Reelkit DM es un proyecto independiente. No está afiliado, respaldado ni patrocinado por Manychat, Meta, Instagram, Cloudflare, Anthropic ni Skool. Sus nombres son marcas de sus dueños y se usan aquí solo para decir con qué funciona Reelkit DM o de qué es una alternativa.
