# SDR Studio — Generador de Dossieres de Venta

Aplicación web para generar dossieres de venta personalizados para Salud Dental Rural (SDR).

## Cómo subirla a Render (paso a paso)

### Paso 1: Subir a GitHub

1. Ve a [github.com](https://github.com) e inicia sesión (o crea una cuenta gratis)
2. Pulsa el botón verde **"New"** para crear un repositorio nuevo
3. Ponle de nombre: `sdr-studio`
4. Selecciona **"Private"** (privado)
5. Pulsa **"Create repository"**
6. En la página siguiente, pulsa **"uploading an existing file"**
7. Arrastra los 3 archivos/carpetas de esta carpeta:
   - `server.js`
   - `package.json`
   - carpeta `public/` (con `index.html` dentro)
8. Pulsa **"Commit changes"**

### Paso 2: Desplegar en Render

1. Ve a [render.com](https://render.com) e inicia sesión con tu cuenta de GitHub
2. Pulsa **"New +"** → **"Web Service"**
3. Conecta el repositorio `sdr-studio`
4. Configura así:
   - **Name:** `sdr-studio`
   - **Region:** Frankfurt (más cerca de España)
   - **Branch:** `main`
   - **Runtime:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance Type:** Free
5. Baja hasta **"Environment Variables"** y añade:
   - **Key:** `ANTHROPIC_API_KEY`
   - **Value:** tu API key (empieza por `sk-ant-...`)
6. Pulsa **"Create Web Service"**

Render tardará 2-3 minutos en desplegar. Tendrás una URL como:
`https://sdr-studio.onrender.com`

### Uso

1. Abre la URL en cualquier navegador
2. Rellena el formulario: entidad, provincia, contexto y presupuesto
3. Pulsa **"Generar dossier con IA"**
4. La IA genera el dossier completo en 30-60 segundos
5. Descarga el **HTML** o imprime como **PDF**

### Notas

- La cuenta gratuita de Render "duerme" si no se usa en 15 min. El primer acceso tarda ~30s en arrancar.
- Para que no duerma, actualiza al plan Starter ($7/mes) o usa un servicio de ping como [cron-job.org](https://cron-job.org).
- La API key de Anthropic cobra por uso (~0,01€ por dossier generado).
