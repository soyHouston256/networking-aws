# Sala de Cableado v8

Herramienta de estudio en español para el examen AWS SAA-C03: repaso espaciado de preguntas falladas, simulacro con cronómetro, escenarios de redes y costos, constructor de VPC con tráfico animado, flujos de red y tablas comparativas.

Es un sitio estático: HTML, CSS y JavaScript sin paso de compilación.

## Estructura

```
index.html            La aplicación completa (copia fiel del original)
js/runtime-shim.js    Reemplazo local del runtime (base de datos, usuario, descargas)
data/seed.json        Datos iniciales; se cargan la primera vez que el navegador abre el sitio
CNAME                 Dominio personalizado para GitHub Pages (soyhouston.com)
```

Vistas (navegación por hash): `#errores`, `#simulacro`, `#escenarios`, `#constructor`, `#flujos`, `#comparar`.
Por ejemplo: `https://soyhouston.com/#constructor`.

## Diseño

Sala de Cableado es una submarca de [soyhouston.com](https://soyhouston.com): comparte su tipografía, su paleta y su modo oscuro, pero mantiene la densidad de una herramienta de estudio.

- **Marca:** la cabecera muestra `>_ SoyHouston.com / Sala de Cableado`; el wordmark enlaza a `/`. El favicon es el `>_` menta sobre grafito, en SVG dentro del propio `index.html`.
- **Tipografía:** Inter (texto y títulos, 600 con `letter-spacing:-0.02em`) y Geist Mono (etiquetas, CIDR, IP y números, con `tabular-nums`).
- **Tokens:** todos los colores viven en dos bloques `:root` al inicio del `<style>` (claro y `:root[data-theme="dark"]`). Los principales: `--bg`, `--panel`, `--panel2`, `--ink`, `--muted`, `--line`, `--accent` (menta `#8ef0de` en oscuro, `#08796f` en claro), `--on-accent`, `--lavender`, `--packet`, `--pub`/`--pub-line`, `--priv`/`--priv-line`, `--ok`, `--bad`, `--warn` y sus variantes `-soft`, más `--shadow`, `--shadow-pop`, `--ease` y `--dur`. Los diagramas SVG, el confeti y la exportación del constructor leen estos mismos tokens.
- **Modo oscuro:** igual que el sitio principal, un script en el `<head>` aplica `data-theme` en `<html>` antes de pintar, leyendo `localStorage.getItem("theme")` y usando `dark` si no hay valor. El botón sol/luna (`#theme-toggle`) alterna el tema y lo guarda en la misma clave, así que la preferencia se comparte con soyhouston.com (mismo dominio).
- **Movimiento:** transiciones de 0,2 s con `cubic-bezier(.22,1,.36,1)`; con `prefers-reduced-motion` se desactivan animaciones y transiciones.

## Cómo se guardan los datos

Todo el avance se guarda en el `localStorage` del navegador (clave `sala-cableado-v8` y las claves `sala-cableado-v8:db:*`). No hay servidor ni cuentas: cada navegador tiene su propio avance y no se sincroniza entre dispositivos. La página lo indica con el mensaje "Avance guardado solo en este navegador."

Para empezar de cero, borra los datos del sitio desde las herramientas del navegador.

## Ejecutar en local

Hace falta servirlo por HTTP (no abrir el archivo con doble clic), porque el shim carga `data/seed.json` con `fetch`.

```bash
npx serve .
# o bien
python3 -m http.server 8000
```

Luego abre `http://localhost:3000` (serve) o `http://localhost:8000` (Python).

## Desplegar en soyhouston.com

El sitio se publica tal cual: directorio raíz `.`, sin comando de build.

### Netlify

1. Sube el repositorio a GitHub y en Netlify elige "Add new site" > "Import an existing project".
2. Build command: vacío. Publish directory: `.`
3. En "Domain management" agrega `soyhouston.com` y sigue las instrucciones de DNS (registro `A` a la IP de Netlify o usar los nameservers de Netlify).

Alternativa sin Git: `npx netlify-cli deploy --prod --dir .`

### Vercel

1. Importa el repositorio en Vercel. Framework preset: "Other". Build command: vacío. Output directory: `.`
2. En "Settings" > "Domains" agrega `soyhouston.com` y configura el DNS que indique Vercel.

Alternativa sin Git: `npx vercel --prod`

### Cloudflare Pages

1. En Cloudflare > Workers & Pages > Create > Pages, conecta el repositorio.
2. Framework preset: "None". Build command: vacío. Build output directory: `/`
3. En "Custom domains" agrega `soyhouston.com` (si el dominio ya está en Cloudflare, el DNS se configura solo).

Alternativa sin Git: `npx wrangler pages deploy . --project-name sala-cableado`

### GitHub Pages

1. Sube el repositorio a GitHub (rama `main`).
2. En "Settings" > "Pages": Source "Deploy from a branch", rama `main`, carpeta `/ (root)`.
3. El archivo `CNAME` ya contiene `soyhouston.com`. En tu proveedor DNS crea:
   - Registros `A` para `soyhouston.com` apuntando a `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`.
   - (Opcional) `CNAME` de `www` a `<tu-usuario>.github.io`.
4. Activa "Enforce HTTPS" cuando el certificado esté listo.

El archivo `CNAME` solo lo usa GitHub Pages; en los demás servicios no estorba.

## Limitaciones frente al original

- Sin sincronización entre dispositivos: el original guardaba el repaso en la cuenta del usuario; aquí queda solo en el navegador.
- Las descargas (SVG animado y PNG del constructor de VPC) usan la descarga normal del navegador.
- Las fuentes Inter y Geist Mono se cargan desde Google Fonts; sin conexión (y en el SVG/PNG exportado) se usan fuentes del sistema.
