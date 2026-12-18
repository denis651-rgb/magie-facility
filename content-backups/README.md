# Respaldos de contenido

Esta carpeta reúne exportaciones que permiten trasladar contenido entre bases de Payload:

- `catalog/`: textos, relaciones e imágenes exportadas del catálogo de servicios.
- `projects/`: textos, relaciones e imágenes exportadas de trabajos realizados.

Actualiza cada respaldo con `npm run catalog:export` o `npm run projects:export`. Las variantes `--text-only` solo actualizan los JSON de texto. Para restaurarlos, usa los comandos `*:import` después de aplicar las migraciones.

Estos archivos son respaldos de transferencia versionados en Git. No son el almacenamiento que usa el sitio en producción. Next.js los excluye del trazado del servidor. Las cargas activas de Payload se guardan en `media/` localmente; en producción configura `MEDIA_STORAGE_PATH` con la ruta de un volumen persistente y respalda ese volumen junto con PostgreSQL.
