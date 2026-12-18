# MAGIE FACILITY SERVICE C&D

Sitio corporativo para una empresa de limpieza y mantenimiento en Suiza. La primera versión contempla catálogo, trabajos, páginas corporativas en español y alemán y cotizaciones por WhatsApp.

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

Payload guarda las imágenes cargadas desde el administrador en `media/` por defecto. Esa carpeta local está excluida de Git y debe persistirse junto con PostgreSQL; en un servidor configura `MEDIA_STORAGE_PATH` para apuntarla a un volumen persistente. Las imágenes estáticas del sitio viven en `public/images/`, `public/icons/` y `public/videos/` y sí forman parte del despliegue. Los respaldos exportables de contenido están en `content-backups/`; no son almacenamiento de producción y Next.js los excluye del trazado del servidor.

## Entorno de pruebas en AWS Amplify

### Activar el PostgreSQL integrado

1. En **AWS Amplify Gen 3**, crea la aplicación `magie-prueba-dev` con el plan **Basic**. Conecta el repositorio y elige la rama Git `prueba-dev`. Mantén `amplify.jsonc` como configuración de compilación.
2. Marca **Add a database and authentication**. Si ya creaste la aplicación sin backend, puedes agregarlo con `aws amplifygen3 app edit --app magie-prueba-dev --backend add --region us-east-1`. Usa la región y el nombre reales de tu aplicación.
3. Agrega `PAYLOAD_SECRET` como secreto de Amplify para el entorno donde se despliega la rama. Genera un valor nuevo y mantenlo estable entre despliegues. Para generar uno en local, ejecuta `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`.
4. Despliega `prueba-dev`. Amplify proporciona los datos de conexión del backend al servidor. El conector de AWS obtiene los tokens de PostgreSQL y renueva las credenciales para conexiones nuevas. En local, Payload sigue leyendo `DATABASE_URL`. Los usuarios de `/admin` se gestionan desde Payload.
5. Si necesitas fijar el origen, configura `NEXT_PUBLIC_SERVER_URL` con la URL HTTPS de Amplify y vuelve a desplegar. La app usa `AMPLIFY_APP_URL` como origen cuando AWS la proporciona y no hay un valor explícito.

### Enviar correos de recuperación de Payload

En **Environment variables** de Amplify, agrega `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD` y `SMTP_FROM_ADDRESS` al entorno que despliega `prueba-dev`. Usa el servidor SMTP de tu proveedor y una dirección remitente que ese proveedor haya autorizado. Configura `SMTP_PASSWORD` como **Secret** con alcance **All** para que esté disponible en el servidor Next.js. Usa el puerto 587 con STARTTLS o el 465 con TLS directo. Si omites el puerto, se usa el 587.

Vuelve a desplegar y prueba **¿Olvidaste tu contraseña?** con una cuenta administradora de pruebas. Confirma que el correo llega y que el enlace abre el formulario de restablecimiento en la URL de Amplify. `NEXT_PUBLIC_SERVER_URL` puede fijar esa dirección si usas un dominio personalizado.

### Llevar los datos locales a Amplify

Usa AWS CLI v2 con el comando `amplifygen3`, Docker y los clientes de PostgreSQL 17 o posteriores (`psql` y `pg_restore`). Haz la primera restauración sobre una base de pruebas nueva. Si el primer despliegue ya está listo y el esquema todavía está vacío, espera para crear usuarios en `/admin` hasta terminar la importación.

Desde PowerShell en el proyecto, genera un respaldo de la base local fuera del repositorio. El archivo incluye usuarios y hashes de contraseñas, así que guárdalo en un lugar privado.

```powershell
$magieDump = Join-Path $env:TEMP 'magie-prueba-dev.dump'
docker compose --env-file .env.local exec -T postgres pg_dump -U magie -d magie_facility --format=custom --schema=public --no-privileges --file=/tmp/magie-prueba-dev.dump
docker compose --env-file .env.local cp postgres:/tmp/magie-prueba-dev.dump "$magieDump"
```

En AWS, abre el despliegue de `prueba-dev` y localiza el **ARN de la rama del backend**. Seleccionar el ARN evita restaurar la copia en otra base. Inicia sesión con tu perfil de AWS y confirma que apunta a la base de pruebas. Genera un token nuevo justo antes de restaurar.

```powershell
$magieBackend = 'ARN_DE_LA_RAMA_DEL_BACKEND'
$magieToc = Join-Path $env:TEMP 'magie-prueba-dev.toc'
pg_restore --list "$magieDump" |
  Where-Object { $_ -notmatch '^\d+;\s+\d+\s+\d+\s+(SCHEMA\s+-\s+public|COMMENT\s+-\s+SCHEMA\s+public)(\s|$)' } |
  Set-Content -LiteralPath "$magieToc" -Encoding utf8

$magieDbUrl = aws amplifygen3 db token --branch-arn "$magieBackend" --output text --query uri
if ($LASTEXITCODE -ne 0 -or -not $magieDbUrl) { throw 'No se pudo obtener la conexión de pruebas.' }
try {
  $magieExisting = psql --dbname="$magieDbUrl" -X -At -v ON_ERROR_STOP=1 -c "SELECT count(*) FROM pg_tables WHERE schemaname = 'public' AND tablename IN ('pages', 'services', 'users', 'payload_migrations');"
  if ($LASTEXITCODE -ne 0) { throw 'No se pudo verificar la base de destino.' }
  if ($magieExisting -ne '0') { throw 'La base de destino ya contiene tablas de Payload.' }
  pg_restore --dbname="$magieDbUrl" --single-transaction --no-owner --no-privileges --use-list="$magieToc" "$magieDump"
  if ($LASTEXITCODE -ne 0) { throw 'La restauración no se completó.' }
} finally {
  Remove-Variable magieDbUrl
}
```

El respaldo lleva el esquema de Payload y su historial de migraciones. Para este primer traslado, restaura el respaldo en la base vacía antes de intentar inicializar las tablas. Después, comprueba `/admin`, los cuatro idiomas y las páginas de Servicios y Sobre nosotros desde la URL de Amplify.

En `magie-prueba-dev`, Payload guarda y lee las fotos de la colección Media en `magie_preview.images` en PostgreSQL usando el nombre de archivo. El esquema queda fuera de la API pública de datos de Amplify. El sitio sigue aplicando los controles de acceso de cada ruta. Los videos de portada gestionados en la colección de videos requieren su propio almacenamiento persistente.

En el administrador, cambia el logotipo en **Configuración → Datos de la empresa → Logotipo** y el favicon en **Configuración → Configuración del sitio → Ícono del sitio**. Ambas selecciones se aplican al sitio y al panel. Al eliminar archivos, Payload comprueba también si están vinculados en versiones anteriores.

Las migraciones inicializan la página **Servicios** en las bases que aún no tienen esa página. Ábrela en `/es/paginas/servicios` y edita sus textos e imagen principal en **Admin → Contenido → Páginas → Servicios**. Ahí encontrarás las pestañas de portada, presentación, catálogo y cotización. Las categorías y fichas se gestionan desde **Catálogo**.

## Editor visual de páginas

En **Páginas → ¿Por qué elegirnos?**, el editor visual abre la página con su diseño público. Haz clic sobre los títulos y textos para escribir directamente; utiliza **Cambiar fotografía del banner** para elegir o subir una imagen. Los cambios se ven antes de guardarlos. **Guardar borrador** conserva el trabajo sin cambiar la versión pública; **Publicar cambios** aplica el contenido para los visitantes.

En **Páginas → Contacto**, también puedes editar sobre el diseño público: títulos, descripciones, etiquetas, textos de ayuda de los campos y el texto del botón. Los campos de la vista previa editan esas ayudas; no sirven para rellenar ni enviar una solicitud. Los teléfonos, WhatsApp, correo, dirección del mapa y perfiles sociales siguen en **Datos de la empresa**, con un acceso directo desde el editor. Para cambiar el canal de solicitud, el saludo o mostrar u ocultar las redes, utiliza **Ver formulario completo**.

En **Páginas → Nuestra Empresa** (diseño **Nosotros**), puedes editar el banner, la presentación, los valores existentes, misión, visión y el botón de cotización. Los párrafos, el subtítulo y el título destacado de misión y visión conservan sus saltos de línea en el editor y en la web. Cambia las fotos con **Cambiar fotografía del banner**, **Añadir/Cambiar primera fotografía** y **Añadir/Cambiar segunda fotografía**. Los espacios pendientes solo son controles del editor; **Ver sin marcas** muestra la disposición pública. Para añadir, ordenar o eliminar valores y aprobar los textos corporativos, abre **Ver formulario completo**. La animación de limpieza y las entradas al desplazarse no se ejecutan en esta vista de edición; la web pública conserva sus animaciones.

En **Inicio**, **Servicios** y **Trabajos realizados**, puedes editar los textos de la página sobre su diseño y seleccionar la imagen de portada. Los títulos y párrafos conservan sus saltos de línea. Cada tarjeta de servicio o trabajo tiene un acceso **Editar este servicio/trabajo**, que abre su ficha original en otra pestaña. En Inicio, misión y visión usan los textos compartidos de Nuestra Empresa; el formulario usa la configuración de Contacto. Los controles junto a los bloques de Inicio permiten administrar comparativas, fotografías, pilares, sectores, ventajas, testimonios, pasos y zonas. Tras añadir, ordenar o eliminar tarjetas, guarda y vuelve a abrir la página para actualizar toda la estructura. Las fotografías de las comparativas sí se previsualizan inmediatamente.

En **Catálogo → Servicios → una ficha**, la edición visual permite escribir el título, resumen y beneficios; los controles abren categoría, descripción con formato, portada, galería y enlaces multimedia. **Destacar en el sitio**, en el formulario completo, controla su aparición en los destacados de Inicio; cuando Inicio muestra el catálogo completo aparecen todos los servicios publicados.

En **Contenido → Trabajos realizados → una ficha**, puedes editar su título y resumen sobre el mismo bloque que se muestra en la web, elegir fotografías, asociar servicios y administrar enlaces multimedia. El estado **Destacado** controla su aparición en Inicio. Los vínculos con servicios se eligen expresamente: no se deducen por el texto del trabajo.

Las páginas de diseño **Página de contenido** también tienen editor visual para título, imagen, contenido con formato y visibilidad del catálogo. Los textos con formato se editan en un panel que conserva títulos, listas y enlaces.

El selector de idioma del administrador determina qué traducción editas. **Móvil** ajusta el ancho de la vista previa y **Ver sin marcas** permite revisar el diseño. **Ver formulario completo** mantiene disponibles las opciones de Google, los iconos y las acciones para añadir, ordenar o eliminar tarjetas. La cabecera, el pie y los datos compartidos se gestionan en sus ajustes habituales. La edición visual está disponible para los siete diseños de página, servicios individuales y trabajos individuales; conserva la estructura existente y no permite crear bloques arbitrarios. Las rutas de edición no ejecutan la animación de limpieza.

La vista previa editable requiere una sesión de administrador activo y reutiliza los permisos, validaciones y versiones de Payload. Aplica las migraciones al integrar cambios: Inicio incorpora campos propios y etiquetas de enlaces localizadas. Los editores individuales incorporados el 5 de diciembre reutilizan los campos existentes y no añaden una migración. Las pruebas de límites de campos se ejecutan con `npm.cmd run payload -- run tests/visual-editor.test.ts`, `npm.cmd run payload -- run tests/contact-visual-editor.test.ts`, `npm.cmd run payload -- run tests/about-visual-editor.test.ts`, `npm.cmd run payload -- run tests/home-native-visual.test.ts` y `npm.cmd run payload -- run tests/record-visual-editor.test.ts`. El formulario de visitantes se comprueba con `node --test tests/contact-form.test.mjs`.

## Compartir diseños y textos de páginas

Para recibir el avance actualizado de **codex/nuevas-mejoras**, consulta [la entrega del 15 de diciembre a prueba-dev](docs/entrega-prueba-dev-2026-12-15.md) y [la guía del paquete compartido](docs/compartir-nuevas-mejoras.md). La [guía de mejoras-necesarias](docs/compartir-mejoras-necesarias.md) conserva las instrucciones del avance anterior. Después de integrar el código, instalar dependencias y levantar PostgreSQL, `npm.cmd run team:import` aplica las migraciones y carga páginas, catálogo, trabajos de texto y configuración pública. `npm.cmd run team:export` vuelve a exportar el contenido local para compartirlo. Este paquete utiliza `catalog-text.json` y `projects-text.json` y conserva las fotografías locales; los comandos tradicionales de catálogo y trabajos con imágenes siguen disponibles por separado.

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

## Compartir Inicio y Trabajos realizados

Después de integrar el código y aplicar `npm.cmd run payload -- migrate`, ejecuta `npm.cmd run inicio-trabajos:import`. Importa los textos de ambas páginas, las fichas de trabajos y enlaza Inicio y el menú conservando las opciones existentes. `npm.cmd run inicio-trabajos:export` prepara los archivos para compartirlos. Revisa el JSON antes de importar: los campos presentes actualizan los textos del destino; no sincroniza automáticamente las bases al descargar Git.

Los textos y tarjetas de Inicio se guardan en `home[0]`; las etiquetas adicionales de enlaces se guardan en `homeContent`. La exportación de páginas omite los IDs y las imágenes. Al importar Inicio se conservan las fotos de comparación y los IDs locales de las filas según su posición: si se cambia el orden de los casos, revisa sus fotografías. Las galerías de trabajos usan `content-backups/projects/projects.json` y la carpeta `media/` dentro de ese directorio.

Las ramas de Inicio y del editor visual tienen migraciones independientes. La migración combinada del 5 de diciembre registra su esquema conjunto sin recrear tablas. La copia histórica de Contacto prepara primero los campos necesarios para que Payload también pueda ejecutarla al instalar desde una base vacía.

## Compartir categorías y fichas de servicios

Ejecuta `npm.cmd run catalog:export` en la base que tiene el catálogo. La exportación guarda los JSON y las imágenes en `content-backups/catalog/`. Incluye los textos, el orden y las relaciones del catálogo, las imágenes de categorías, las portadas y galerías de las fichas publicadas, y la imagen principal de la página Servicios.

Después de descargar los cambios, aplicar las migraciones e importar las páginas, ejecuta `npm.cmd run catalog:import`. El comando busca los registros por su identificador en español y restaura las imágenes exportadas en campos vacíos o con archivos faltantes. Conserva las imágenes locales disponibles y los enlaces multimedia. Si hay un borrador de la ficha o de la página, aplica los cambios correspondientes al borrador. Los catálogos anteriores siguen siendo compatibles. Para respaldar todos los datos de Payload, guarda también PostgreSQL y el directorio `media/` juntos.

## Compartir fichas de trabajos realizados

Ejecuta `npm.cmd run projects:export` en la base que tiene los trabajos. La exportación guarda los JSON y las imágenes en `content-backups/projects/`. El archivo guarda las fichas publicadas, sus textos por idioma, la marca de destacado, los servicios vinculados y las fotografías de galería.

Después de descargar los cambios y aplicar las migraciones, ejecuta `npm.cmd run projects:import` para crear o actualizar los trabajos realizados e incorporar sus fotografías en `media/` sin duplicar archivos locales existentes.

El [registro de decisiones](docs/decisions.md) y la [guía técnica](docs/next-steps.md) describen el alcance y los pasos pendientes.
