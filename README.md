# MAGIE FACILITY SERVICE C&D

Sitio corporativo para una empresa de limpieza y mantenimiento en Suiza. La primera versión contempla catálogo, trabajos, páginas corporativas en español y alemán y presupuestos por WhatsApp.

La base técnica utiliza Next.js, Payload CMS y PostgreSQL. El panel en español está en `/admin`. El alcance editorial y las páginas públicas están descritos en [los requisitos](docs/requirements.md).

## Arranque local en Windows

Requisitos: Docker Desktop, Git, npm y Node.js compatible con `package.json` (22.23.5 o posterior de la rama 22, 24.22.3 o posterior de la rama 24, o 26.13.1 en adelante). Inicia Docker Desktop antes de ejecutar los comandos.

1. Copia `.env.example` a `.env.local`. Pon la misma contraseña alfanumérica en `POSTGRES_PASSWORD` y dentro de `DATABASE_URL`. Genera un valor independiente para `PAYLOAD_SECRET`. Puedes generar cada valor con `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`.
2. Desde la raíz del proyecto, ejecuta:

   ```powershell
   npm.cmd ci
   docker compose --env-file .env.local up -d --wait
   npm.cmd run payload -- migrate
   npm.cmd run pages:import
   npm.cmd run catalog:import
   npm.cmd run projects:import
   npm.cmd run dev
   ```

3. Abre [el panel local](http://localhost:3000/admin) y crea tu cuenta de Administrador desde el formulario inicial.

PostgreSQL escucha en `127.0.0.1:5433`. Docker conserva los datos en un volumen local al detener e iniciar el servicio. Mantén los valores de `.env.local` para volver a conectar con la base existente.

Payload guarda los archivos multimedia en `media/` por defecto. Para moverlos a otro directorio, detén la aplicación, copia los archivos existentes a la nueva ubicación, configura `MEDIA_STORAGE_PATH` en `.env.local` y vuelve a iniciarla. PostgreSQL conserva sus referencias. El respaldo requiere la base y ese directorio.

En el administrador, cambia el logotipo en **Configuración → Datos de la empresa → Logotipo** y el favicon en **Configuración → Configuración del sitio → Ícono del sitio**. Ambas selecciones se aplican al sitio y al panel. Al eliminar archivos, Payload comprueba también si están vinculados en versiones anteriores.

Las migraciones inicializan la página **Servicios** en las bases que aún no tienen esa página. Ábrela en `/es/paginas/servicios` y edita sus textos e imagen principal en **Admin → Contenido → Páginas → Servicios**. Ahí encontrarás las pestañas de portada, presentación, catálogo y presupuesto. Las categorías y fichas se gestionan desde **Catálogo**.

## Compartir diseños y textos de páginas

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

También puedes importar páginas concretas con `npm.cmd run pages:import -- servicios sobre-nosotros`. La importación busca cada página por su URL en español. Si ya existe, aplica el diseño y la opción de catálogo, completa los títulos e identificadores que falten y actualiza los textos que trae el JSON. Un campo editorial ausente conserva su valor local y un valor explícitamente vacío lo limpia. Los archivos antiguos sin contenido editorial siguen funcionando. Si el último cambio local es un borrador, los cambios se guardan en ese borrador para que puedas revisarlos y publicarlos desde Payload. Las páginas nuevas se crean publicadas.

Los archivos incluyen el diseño, la opción de catálogo, los títulos e identificadores por idioma, el contenido con formato, el SEO y los textos específicos de Servicios, Nosotros y Trabajos realizados. Las imágenes asignadas en destino se conservan. Las imágenes y relaciones locales insertadas en el editor quedan fuera del JSON, al igual que las asignaciones del menú y de la página principal.

## Compartir Contacto y ¿Por qué elegirnos?

Para recibir o exportar específicamente **Contacto y ¿Por qué elegirnos?**, consulta [la guía de nuestro avance](docs/compartir-nuestro-avance.md). Después de integrar el código y ejecutar las migraciones, `npm.cmd run our:import` carga sus textos en cuatro idiomas y completa los datos públicos de contacto que estén vacíos, sin imágenes ni videos. Para volver a exportar estas dos páginas desde el administrador local, ejecuta `npm.cmd run our:export`.

## Compartir categorías y fichas de servicios

Ejecuta `npm.cmd run catalog:export` en la base que tiene el catálogo y sube `catalog.json` junto con `catalog-media/` a Git. La exportación incluye los textos, el orden y las relaciones del catálogo, las imágenes de categorías, las portadas y galerías de las fichas publicadas, y la imagen principal de la página Servicios.

Después de descargar los cambios, aplicar las migraciones e importar las páginas, ejecuta `npm.cmd run catalog:import`. El comando busca los registros por su identificador en español y restaura las imágenes exportadas en campos vacíos o con archivos faltantes. Conserva las imágenes locales disponibles y los enlaces multimedia. Si hay un borrador de la ficha o de la página, aplica los cambios correspondientes al borrador. Los catálogos anteriores siguen siendo compatibles. Para respaldar todos los datos de Payload, guarda también PostgreSQL y el directorio `media/` juntos.

## Compartir fichas de trabajos realizados

Ejecuta `npm.cmd run projects:export` en la base que tiene los trabajos y sube `projects.json` junto con `projects-media/` a Git. El archivo guarda las fichas publicadas, sus textos por idioma, la marca de destacado, los servicios vinculados y las fotografías de galería.

Después de descargar los cambios y aplicar las migraciones, ejecuta `npm.cmd run projects:import` para crear o actualizar los trabajos realizados e incorporar sus fotografías en `media/` sin duplicar archivos locales existentes.

El [registro de decisiones](docs/decisions.md) y la [guía técnica](docs/next-steps.md) describen el alcance y los pasos pendientes.
