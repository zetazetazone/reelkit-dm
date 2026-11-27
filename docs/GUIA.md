# Guía de Reelkit DM: de cero a tu primera automatización

[English](GUIDE.md) · **Español**

Esta guía es para ti si nunca usaste una terminal. Al final tendrás tu propio Reelkit DM en línea y una automatización que manda tu link por DM cuando alguien comenta una palabra.

Tienes dos caminos. Elige uno:

- **Camino A: una IA lo hace contigo** (recomendado). Claude Code corre los comandos y te dice qué tocar. Tú solo haces clic donde te pida.
- **Camino B: lo haces tú**, paso a paso, con esta guía.

Tiempo: unos 45 minutos. Casi todo es hacer clic en el sitio de Meta.

---

## Antes de empezar

Necesitas 4 cosas. Todas son gratis.

1. **Una cuenta profesional de Instagram.** En la app de Instagram: Configuración → Tipo de cuenta y herramientas → Cambiar a cuenta profesional. Elige Creador o Empresa.
2. **Una cuenta de Facebook** con la que puedas iniciar sesión. Se usa una vez, para registrar tu app en Meta.
3. **Una computadora** con Windows, Mac o Linux.
4. **Node.js 22 o más nuevo.** Descárgalo de [nodejs.org](https://nodejs.org) (el botón grande "LTS") e instálalo. Para ver si ya lo tienes, abre una terminal y escribe `node -v`.

La cuenta de Cloudflare (donde funciona Reelkit DM) se crea durante la instalación.

**Una cuenta de Instagram = una instalación.** Para una segunda cuenta, repite todo en otra carpeta (ver "Otra cuenta de Instagram" al final).

**Nunca pongas dos herramientas de DMs en la misma cuenta.** Si Manychat u otro bot ya responde en esa cuenta, cada comentario recibe 2 DMs. Apaga la otra herramienta primero.

---

## Paso 1. Descarga Reelkit DM

Abre una terminal. En Windows es **PowerShell**; en Mac es la app **Terminal**. Pega esta línea y presiona Enter:

```
git clone https://github.com/zetazetazone/reelkit-dm.git
```

Luego esta:

```
cd reelkit-dm
```

¿Dice que no conoce `git`? Instálalo desde [git-scm.com](https://git-scm.com), cierra la terminal, ábrela otra vez y repite.

---

## Camino A: una IA lo hace contigo

1. Instala [Claude Code](https://claude.com/claude-code).
2. En la terminal, dentro de la carpeta `reelkit-dm`, escribe `claude` y presiona Enter.
3. Pega este mensaje:

```
Instala Reelkit DM para mi cuenta de Instagram. Sigue SETUP.md paso a paso.
Háblame en español, con palabras simples, una cosa a la vez.
Hazme las preguntas que necesites antes de empezar.
Cuando esté instalado, ayúdame a crear mi primera automatización:
cuando alguien comente una palabra clave en un reel, que reciba mi link por DM.
```

Claude lee `SETUP.md` (la guía para IAs que viene en la carpeta), corre los comandos y te avisa cuándo hacer clic. Nunca le pegues contraseñas ni claves en el chat: cuando haga falta una, te dirá en qué archivo pegarla.

Sigue en "Paso 5. Pruébalo" cuando Claude diga que terminó.

---

## Camino B: lo haces tú

### Paso 2. Corre la instalación

En la terminal, dentro de la carpeta `reelkit-dm`:

```
npm run setup
```

Te hace unas preguntas. Escribe la respuesta y presiona Enter:

1. **Idioma de la consola:** `es` para español.
2. **Tu usuario de Instagram**, sin @.
3. **Tu nombre o el de tu negocio.** Sale en tu página de privacidad, que Meta exige.
4. **Un email de contacto.** También sale en esa página.
5. **Tu sitio web** (puedes dejarlo vacío) y **un link** que tus DMs puedan mandar.

Luego se abre Cloudflare en tu navegador. Inicia sesión o crea una cuenta gratis y haz clic en **Allow**.

La instalación crea tu base de datos, pone Reelkit DM en línea y escribe el archivo **MY-SETUP.md** en la carpeta. Se detiene en "Waiting on the Meta app". Es normal.

Si se detiene antes, lee lo que dice: siempre explica qué hacer. Después de arreglarlo, corre `npm run setup` otra vez. Sigue donde quedó.

### Paso 3. Crea tu app en Meta

Instagram solo deja mandar DMs a apps registradas en Meta. Es gratis.

1. Abre **MY-SETUP.md** (está en la carpeta `reelkit-dm`). Tiene 9 pasos con tus datos ya puestos, listos para copiar y pegar.
2. Ve a [developers.facebook.com/apps](https://developers.facebook.com/apps) y sigue los 9 pasos, uno por uno.
3. En el paso 4 vas a ver el **Instagram app ID** (un número) y el **Instagram app secret** (una clave secreta).
4. Abre el archivo `.env` de la carpeta con el Bloc de notas. Pega el secreto después de `META_APP_SECRET=` y guarda. No lo pegues en ningún otro lugar.
5. En la terminal, corre esto con tu número:

```
npm run setup -- --app-id=TU_NUMERO_DE_APP
```

Meta cambia sus pantallas seguido. Si un botón no está donde dice el paso, busca el nombre más parecido en la misma página.

### Paso 4. Conecta tu Instagram

1. Abre en la computadora la dirección de tu consola (está en MY-SETUP.md) y agrega `/login` al final.
2. Haz clic en **Iniciar sesión con Instagram**.
3. Entra con tu cuenta de Instagram y acepta los permisos.
4. En la terminal, corre:

```
npm run check
```

Todo debe tener ✓, menos "Nothing has ever arrived from Instagram". Eso se arregla en el paso 5.

---

## Paso 5. Pruébalo

Necesitas **otra** cuenta de Instagram (la de un amigo o una de prueba). Un mensaje a ti mismo no cuenta.

1. Desde la otra cuenta, mándale un DM a tu cuenta. En segundos aparece en **Bandeja de entrada** en tu consola.
2. Si no aparece: casi siempre es el paso 9 de Meta (la app no está en **Live**) o el paso 5 (webhooks).

---

## Paso 6. Tu primera automatización

**Comentario → DM con tu link.**

1. En la consola, haz clic en **Automatización** → **Nueva automatización**.
2. Elige la plantilla **Palabra clave en comentario → enlace por DM**.
3. Haz clic en la tarjeta **Cuando...**. Elige el reel (o **Cualquier publicación o reel**) y escribe la palabra clave, por ejemplo `GUIA`.
4. Haz clic en la tarjeta **Enviar mensaje**. Escribe el DM y pon tu link en el botón.
5. Haz clic en **Probar**. Te da un código de 3 cifras. Mándalo por DM desde la otra cuenta y verás el flujo completo.
6. Haz clic en **Publicar**.
7. Comenta `GUIA` en el reel desde la otra cuenta. El DM llega en un segundo.

### Más recetas

| Quieres | Usa la plantilla |
| --- | --- |
| Mandar el link solo a quienes te siguen, y pedir que te sigan a los demás | **Palabra clave en comentario → enlace para seguidores** |
| Que alguien escriba una palabra por DM y reciba el link, con un recordatorio si no responde | **Palabra clave en DM → enlace + seguimiento** |
| Agradecer a quien responde tu historia | **Respuesta a historia → etiquetar y pasar a la IA** |
| Agradecer a quien te menciona en su historia | **Respuesta a mención en historia** |

Las piezas que puedes agregar en el editor:

- **Enviar mensaje**: texto, botones con link, botones que siguen el flujo y respuestas rápidas.
- **Espera inteligente**: espera minutos, horas o días antes del siguiente paso.
- **Condición**: separa por etiqueta, etapa, palabra clave o si te sigue (**Te sigue** / **No te sigue**).
- **Acciones**: poner o quitar etiquetas, cambiar la etapa, iniciar otra automatización.
- **Aleatorizador**: prueba A/B, manda a cada persona por un camino al azar.

**Una regla de Instagram:** los mensajes automáticos solo salen dentro de las 24 horas desde el último mensaje, comentario o toque de botón de la persona.

---

## Todos los días

| Comando | Qué hace |
| --- | --- |
| `npm run check` | Revisa que todo funcione y dice cómo arreglar lo que no. |
| `npm run update` | Trae la versión nueva y la pone en línea. Tus ajustes no se tocan. |
| `npm run preview` | Una consola de práctica en tu computadora, con datos inventados. No manda nada. |

**Avisos en tu teléfono (recomendado):** instala la app gratis **ntfy**, suscríbete a un tema con un nombre largo y raro, pon ese nombre en `.env` después de `ALERT_TOPIC=` y corre `npm run setup`. Te avisa si algo falla seguido.

---

## Otra cuenta de Instagram

Cada cuenta tiene su propia instalación, en su propia carpeta:

```
git clone https://github.com/zetazetazone/reelkit-dm.git reelkit-dm-otra
cd reelkit-dm-otra
npm run setup -- --name=reelkit-dm-otra
```

Y sigue los pasos 3 a 6 con la cuenta nueva. Cada cuenta necesita su propia app en Meta.

---

## Si algo falla

1. Corre `npm run check`. Dice qué está mal y cómo arreglarlo.
2. Mira [TROUBLESHOOTING.md](TROUBLESHOOTING.md) (en inglés).
3. O abre `claude` en la carpeta y escribe: "Corre npm run check y ayúdame a arreglar lo que falle. Háblame en español."

Nunca compartas `.env` ni `MY-SETUP.md`: tienen tus claves y tu contraseña.
