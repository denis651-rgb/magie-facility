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

Payload guarda los archivos multimedia en `media/` por defecto. Para moverlos a otro directorio, detén la aplicación, copia los archivos existentes a la nueva ubicación, configura `MEDIA_STORAGE_PATH` en `.env.local` y vuelve a iniciarla. PostgreSQL conserva sus referencias. El respaldo requiere la base y ese directorio.

## Entorno de pruebas en AWS Amplify

Conecta `prueba-dev` a una aplicación de pruebas en **AWS Amplify Gen 3** con el plan Basic. El archivo `amplify.jsonc` configura el adaptador genérico de Next.js para el despliegue SSR. En Git, integra primero los cambios del equipo en `prueba-dev` y promueve a `main` los que superen las pruebas.

Configura `DATABASE_URL` y `PAYLOAD_SECRET` como secretos del entorno de Amplify. Usa una base PostgreSQL de pruebas accesible desde el servicio. Restaura una copia de los datos que quieras probar y aplica las migraciones pendientes con `npm run payload -- migrate`, apuntando a esa base. Configura `NEXT_PUBLIC_SERVER_URL` con la URL HTTPS asignada al sitio de pruebas.

Los registros de Payload conservan los nombres de los archivos multimedia y las fotos locales se mantienen fuera de Git. Para reproducir las fotos y videos del sitio, prepara una copia de los archivos y un mecanismo de almacenamiento compatible con Amplify antes de validar el despliegue. El almacenamiento local que usa Payload en este repositorio requiere una adaptación para guardar archivos de forma persistente en Amplify.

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

Para recibir el avance actualizado de **codex/nuevas-mejoras**, consulta [la guía del paquete del 9 de diciembre](docs/compartir-nuevas-mejoras.md). La [guía de mejoras-necesarias](docs/compartir-mejoras-necesarias.md) conserva las instrucciones del avance anterior. Después de integrar el código, instalar dependencias y levantar PostgreSQL, `npm.cmd run team:import` aplica las migraciones y carga páginas, catálogo, trabajos de texto y configuración pública. `npm.cmd run team:export` vuelve a exportar el contenido local para compartirlo. Este paquete utiliza `catalog-text.json` y `projects-text.json` y conserva las fotografías locales; los comandos tradicionales de catálogo y trabajos con imágenes siguen disponibles por separado.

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

Los textos y tarjetas de Inicio se guardan en `home[0]`; las etiquetas adicionales de enlaces se guardan en `homeContent`. La exportación de páginas omite los IDs y las imágenes. Al importar Inicio se conservan las fotos de comparación y los IDs locales de las filas según su posición: si se cambia el orden de los casos, revisa sus fotografías. Las galerías de trabajos usan el mecanismo separado `projects.json` + `projects-media/`.

Las ramas de Inicio y del editor visual tienen migraciones independientes. La migración combinada del 5 de diciembre registra su esquema conjunto sin recrear tablas. La copia histórica de Contacto prepara primero los campos necesarios para que Payload también pueda ejecutarla al instalar desde una base vacía.

## Compartir categorías y fichas de servicios

Ejecuta `npm.cmd run catalog:export` en la base que tiene el catálogo y sube `catalog.json` junto con `catalog-media/` a Git. La exportación incluye los textos, el orden y las relaciones del catálogo, las imágenes de categorías, las portadas y galerías de las fichas publicadas, y la imagen principal de la página Servicios.

Después de descargar los cambios, aplicar las migraciones e importar las páginas, ejecuta `npm.cmd run catalog:import`. El comando busca los registros por su identificador en español y restaura las imágenes exportadas en campos vacíos o con archivos faltantes. Conserva las imágenes locales disponibles y los enlaces multimedia. Si hay un borrador de la ficha o de la página, aplica los cambios correspondientes al borrador. Los catálogos anteriores siguen siendo compatibles. Para respaldar todos los datos de Payload, guarda también PostgreSQL y el directorio `media/` juntos.

## Compartir fichas de trabajos realizados

Ejecuta `npm.cmd run projects:export` en la base que tiene los trabajos y sube `projects.json` junto con `projects-media/` a Git. El archivo guarda las fichas publicadas, sus textos por idioma, la marca de destacado, los servicios vinculados y las fotografías de galería.

Después de descargar los cambios y aplicar las migraciones, ejecuta `npm.cmd run projects:import` para crear o actualizar los trabajos realizados e incorporar sus fotografías en `media/` sin duplicar archivos locales existentes.

El [registro de decisiones](docs/decisions.md) y la [guía técnica](docs/next-steps.md) describen el alcance y los pasos pendientes.
