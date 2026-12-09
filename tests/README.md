# Estrategia de pruebas

- `unit`: lógica de enlace WhatsApp, roles, validaciones de slugs.
- `integration`: acceso a colecciones, permisos y publicación con Postgres temporal.
- `e2e`: navegación, idioma, catálogo, panel y CTA WhatsApp.

Framework y runners: seleccionar tras inicializar la app (por ejemplo Vitest y Playwright).

## Importación del paquete compartido

`team-content.integration.ts` compara los JSON con los registros importados por idioma, comprueba que no se dupliquen y permite preparar y verificar la conservación de archivos y borradores. Solo admite una base independiente con nombre `magie_team_share_test_*` y un directorio de archivos de prueba dentro de `.local`.

`contact-legacy-migration.integration.ts` cubre la copia del antiguo global Contacto a Páginas. El modo `prepare` se ejecuta tras `20261130_211952_contact_in_pages` y antes de la migración de copia, en una base temporal: crea textos en cuatro idiomas y opciones de prueba sin las columnas de migraciones posteriores. Tras completar las migraciones, el modo predeterminado `verify` comprueba la página y su versión publicada, incluidos los saltos de línea y las opciones anteriores. La misma restricción de nombre de base impide ejecutarlo en una base de trabajo.
