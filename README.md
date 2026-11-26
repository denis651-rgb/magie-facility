# MAGIE FACILITY SERVICE C&D

Sitio corporativo para una empresa de limpieza y mantenimiento en Suiza. La primera versión contempla catálogo, trabajos, páginas corporativas en español y alemán y presupuestos por WhatsApp.

La base técnica utiliza Next.js, Payload CMS y PostgreSQL. El panel en español está en `/admin`. El alcance editorial y las páginas públicas están descritos en [los requisitos](docs/requirements.md).

## Arranque local en Windows

Requisitos: Docker Desktop, Git, npm y Node.js compatible con `package.json` (22.23.4 o posterior de la rama 22, o 24.22.1 o posterior). Inicia Docker Desktop antes de ejecutar los comandos.

1. Copia `.env.example` a `.env.local`. Pon la misma contraseña alfanumérica en `POSTGRES_PASSWORD` y dentro de `DATABASE_URL`. Genera un valor independiente para `PAYLOAD_SECRET`. Puedes generar cada valor con `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`.
2. Desde la raíz del proyecto, ejecuta:

   ```powershell
   npm.cmd ci
   docker compose --env-file .env.local up -d --wait
   npm.cmd run payload -- migrate
   npm.cmd run pages:import
   npm.cmd run dev
   ```

3. Abre [el panel local](http://localhost:3000/admin) y crea tu cuenta de Administrador desde el formulario inicial.

PostgreSQL escucha en `127.0.0.1:55432`. Docker conserva los datos en un volumen local al detener e iniciar el servicio. Mantén los valores de `.env.local` para volver a conectar con la base existente.

Las migraciones inicializan la página **Servicios** en las bases que aún no tienen esa página. Ábrela en `/es/paginas/servicios` y edita sus textos e imagen principal en **Admin → Contenido → Páginas → Servicios**. Ahí encontrarás las pestañas de portada, presentación, catálogo y presupuesto. Las categorías y fichas se gestionan desde **Catálogo**.

## Compartir la estructura de páginas

Cada desarrollador guarda sus páginas en Payload y exporta únicamente las que le corresponden. Usa el último segmento de la URL en español, incluso si ya editaste el título visible.

```powershell
npm.cmd run pages:export -- servicios sobre-nosotros
```

Incluye los dos archivos generados en `page-structures/` en tu PR. Si tu diseño usa componentes, estilos o campos nuevos, incluye también sus cambios de código y las migraciones de esquema correspondientes.

Después de descargar cambios, con PostgreSQL encendido, ejecuta:

```powershell
npm.cmd run payload -- migrate
npm.cmd run pages:import
```

También puedes importar páginas concretas con `npm.cmd run pages:import -- servicios sobre-nosotros`. La importación busca cada página por su URL en español. Si ya existe, aplica el diseño y la opción de catálogo, completa las traducciones que falten y conserva sus títulos, URLs, contenido e imágenes locales. Si el último cambio local es un borrador, los cambios se guardan en ese borrador para que puedas revisarlos y publicarlos desde Payload. Las páginas nuevas se crean publicadas para que puedas abrir su estructura.

Los archivos contienen el diseño, la opción de catálogo y los títulos e identificadores de URL por idioma. El contenido editorial, las imágenes, el SEO y las asignaciones del menú se gestionan en cada entorno desde Payload.

El [registro de decisiones](docs/decisions.md) y la [guía técnica](docs/next-steps.md) describen el alcance y los pasos pendientes.
