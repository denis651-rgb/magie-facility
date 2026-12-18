# Compartir el avance de mejoras-necesarias

Este paquete contiene el código del panel profesional, los editores visuales de los siete diseños de página y de las fichas de servicios y trabajos, las correcciones de formularios y botones y las migraciones de la rama. Los textos del administrador se exportaron desde la base local el 8 de diciembre de 2026.

## Recibir el avance

Para probar la rama antes de fusionarla con main:

```powershell
git fetch origin
git switch --track origin/mejoras-necesarias
```

Si ya tienes esa rama local, cambia a ella y actualízala con `git pull --ff-only`. Para incorporar el avance a otra rama de trabajo, usa `git merge origin/mejoras-necesarias` después de guardar tus cambios. Git puede requerir resolver los cambios que coincidan con los tuyos.

Con Node compatible con package.json, Docker Desktop encendido y tu archivo .env.local configurado:

```powershell
npm.cmd ci
docker compose --env-file .env.local up -d --wait
npm.cmd run team:import
npm.cmd run dev
```

`team:import` ejecuta, en orden:

1. Las migraciones pendientes de la base.
2. El catálogo de categorías y servicios.
3. Los textos y vínculos de servicios de los trabajos, sin importar archivos.
4. Todas las páginas exportadas.
5. Los datos públicos de empresa, contacto y textos compartidos.
6. La vinculación de Inicio y las páginas al menú.
7. La generación del mapa de componentes del administrador.

Abre la web en http://127.0.0.1:3000/es y el panel en http://127.0.0.1:3000/admin. Cada desarrollador conserva o crea su propia cuenta de administrador.

## Qué contenido está incluido

| Archivo | Contenido |
| --- | --- |
| page-structures/inicio.json | Textos de Inicio, orden de sus tarjetas, comparativas y etiquetas de enlaces |
| page-structures/servicios.json | Presentación, textos del catálogo y presupuesto |
| page-structures/trabajos.json | Portada y textos generales de Trabajos realizados |
| page-structures/sobre-nosotros.json | Textos corporativos, misión, visión y valores |
| page-structures/por-que-elegirnos.json | Presentación, beneficios, proceso y compromisos |
| page-structures/contacto.json | Presentación, textos y ayudas del formulario, redes y opciones de envío |
| page-structures/contact-settings.json | Contactos públicos, dirección, redes, textos compartidos y pie |
| content-backups/catalog/catalog.json | Tres categorías, catorce servicios y sus traducciones existentes |
| content-backups/projects/projects-text.json | Cinco trabajos publicados y sus traducciones existentes |

El código y las migraciones viajan en los commits de Git; los JSON cargan el contenido en PostgreSQL. Descargar la rama por sí solo no importa los textos.

Las fotografías y vídeos de esta exportación quedan pendientes de selección en el administrador. Los archivos multimedia que ya aportó el equipo permanecen en el repositorio y en las bases locales existentes; `team:import` conserva las fotos que tenga asignadas el destinatario. El comando de trabajos usa `--text-only` incluso si el JSON dentro de `content-backups/projects/` se modifica manualmente.

## Comportamiento sobre una base existente

Antes de aplicar un paquete, conserva un respaldo de tu base y tus archivos locales. Los registros se buscan por identificadores de texto, sin reutilizar IDs de otra computadora.

Los campos editoriales presentes en los JSON actualizan sus textos y listas. Las fotos locales y los campos omitidos se conservan. Los títulos y las URL de páginas ya existentes se completan cuando faltan. Si una página o ficha tiene un borrador, el importador conserva ese estado y coloca allí el contenido recibido; revísalo antes de publicarlo.

Los contactos, dirección y configuración pública ya completados en destino se conservan por defecto. Para sustituir expresamente esos valores por los del paquete:

```powershell
npm.cmd run contact:import -- --replace
```

El código del editor se aplica a todas las fichas, incluidas las que se creen después. Este paquete conserva las traducciones existentes; Limpieza básica aún necesita completar alemán, francés e italiano. Los trabajos necesitan asociarse a los servicios que realmente les correspondan.

## Volver a compartir contenido editado

Después de editar y revisar el contenido local:

```powershell
npm.cmd run team:export
```

El comando exporta todas las páginas con identificador español, el catálogo publicado, los trabajos publicados en modo texto y la configuración pública. Las páginas utilizan su versión más reciente, por lo que conviene revisar los borradores antes de exportar. Incluye los JSON generados junto con los cambios de código de tu rama.

La exportación excluye cuentas, contraseñas, archivos de entorno, conexiones de base, respaldos, IDs de filas e imágenes o vídeos nuevos. Los recursos de trabajos ya versionados se gestionan con los comandos tradicionales projects:export y projects:import cuando se quiera compartir multimedia.

## Verificación del paquete

La prueba de integración `tests/team-content.integration.ts` exige una base independiente cuyo nombre comience por `magie_team_share_test_`. Comprueba páginas y textos por idioma, catálogo, trabajos, importación sin archivos, repetición sin duplicados y conservación de fotos, borradores y configuración local. La preparación de fotos de prueba también exige un directorio MEDIA_STORAGE_PATH dentro de .local.
