# Compartir el avance de nuevas mejoras

Este paquete comparte el trabajo de `codex/nuevas-mejoras`, actualizado con el PR 10 del equipo y los textos exportados del administrador local el 9 de diciembre de 2026. Incluye código, migraciones y archivos de contenido para que cada compañero lo aplique en su propia base.

## Aplicar en otra computadora

Guarda los cambios de tu rama antes de integrar. Desde la raíz del proyecto:

```powershell
git fetch origin
git merge origin/codex/nuevas-mejoras
npm.cmd ci
docker compose --env-file .env.local up -d --wait
npm.cmd run team:import
npm.cmd run dev
```

Usa Node compatible con `package.json`, Docker Desktop iniciado y tu propio `.env.local`. Si la rama ya se fusionó en `main`, puedes integrar `origin/main` en lugar de `origin/codex/nuevas-mejoras`.

Abre [la web local](http://127.0.0.1:3000/es) y [el administrador](http://127.0.0.1:3000/admin). Cada desarrollador utiliza su propia cuenta.

`team:import` es el script de instalación del contenido. Ejecuta las migraciones pendientes, importa el catálogo, los trabajos en modo texto, las páginas y la configuración pública, enlaza las páginas al menú y genera el mapa de componentes del administrador. Descargar el código de Git no actualiza por sí solo el contenido de PostgreSQL.

## Qué trabajo incluye

- Google Maps mediante enlace compartido, con apertura de Maps desde el administrador, vista previa y opción de mostrar solo el mapa o también la dirección revisada. La dirección escrita y el punto del mapa se gestionan de forma independiente.
- Preguntas frecuentes de Contacto editables y cerradas al entrar.
- Mensaje de solicitud de presupuesto organizado, con el nombre completo de la empresa en el saludo y los datos del formulario separados por líneas.
- Banner de Contacto con fotografía y cambio de imagen desde el editor visual.
- Tarjetas de Por qué elegirnos con iconos renovados y efectos al pasar el cursor, proceso en pasos y sección de compromisos.
- Avances del equipo ya integrados: portada y cifras de Nuestra Empresa, tarjetas de vista previa en el administrador, vídeos de portada de Inicio y gestor de fotografías y vídeos de Trabajos realizados.

Los editores visuales de páginas, servicios y trabajos se mantienen disponibles. El formulario completo permite administrar las listas y opciones que no se cambian directamente sobre la vista previa.

## Contenido exportado

| Archivo | Contenido |
| --- | --- |
| `page-structures/*.json`, excepto `contact-settings.json` | Las 6 páginas y sus textos por idioma: Inicio, Servicios, Trabajos, Nuestra Empresa, Contacto y Por qué elegirnos. |
| `page-structures/contact-settings.json` | Datos públicos de empresa, configuración de mapa y dirección y textos compartidos existentes. |
| `content-backups/catalog/catalog-text.json` | 3 categorías y 14 servicios publicados, sin imágenes. |
| `content-backups/projects/projects-text.json` | 5 trabajos publicados, textos y vínculos a servicios. |

Se exportan las traducciones existentes en español, alemán, francés e italiano. Las páginas usan su versión más reciente; el catálogo y los trabajos exportan sus fichas publicadas.

La exportación de contenido excluye archivos multimedia, IDs de otras bases, cuentas, contraseñas, archivos de entorno y respaldos. Se conserva la multimedia que cada compañero ya tenga asignada. Los archivos estáticos del diseño que forman parte del frontend sí viajan con Git, incluida `public/images/contact-phone-v1.webp`; esta imagen no se importa a la colección de archivos de la base.

`team:export` y `team:import` usan `catalog:export -- --text-only` y `catalog:import -- --text-only`. Así el catálogo tampoco importa imágenes aunque alguien las añada manualmente al JSON de texto. Los comandos tradicionales de catálogo usan `content-backups/catalog/catalog.json` y `content-backups/catalog/media/` cuando se quiera compartir multimedia expresamente.

Los vídeos que solo estén subidos al administrador de otra computadora requieren compartir el archivo por separado y seleccionarlo en destino. Los enlaces públicos de vídeo incluidos en los textos sí se conservan como configuración.

## Actualización de una base existente

Antes de importar, conserva un respaldo de tu base y sus archivos. Los importadores identifican las fichas por sus URL en español; no reutilizan sus IDs de origen.

Los textos y listas presentes en el paquete actualizan el contenido del destinatario. Los campos omitidos y las fotografías existentes se conservan. Si una página o ficha tiene un borrador, el contenido recibido queda en ese borrador para revisarlo antes de publicarlo.

Los datos públicos de contacto, mapa y dirección ya completados en destino se conservan por defecto. Para sustituirlos expresamente por los del paquete:

```powershell
npm.cmd run contact:import -- --replace
```

Revisa el mapa y el texto de dirección en Datos de la empresa antes de publicarlos. `team:import` puede repetirse sin duplicar páginas, servicios ni trabajos.

## Volver a exportar

Después de editar y revisar el contenido local:

```powershell
npm.cmd run team:export
```

Incluye los JSON generados en el mismo avance que los cambios de código y las migraciones. No incluyas `.env.local`, el directorio de archivos subidos ni los respaldos.

## Verificación del paquete

El paquete se comprobó en PostgreSQL temporal con las 36 migraciones, importación y comparación de los textos en los cuatro idiomas. También se comprobó una segunda importación conservando imágenes locales, configuración propia y un borrador.

Se corrigió la migración antigua `20261130_212100_copy_contact_to_pages`: ahora copia el contacto y su versión publicada usando las columnas existentes en ese punto del historial, sin depender de campos de Inicio, Nuestra Empresa o FAQ que se crean después. Las bases que ya la tenían aplicada no vuelven a ejecutarla.

La regresión está cubierta por `tests/contact-legacy-migration.integration.ts`, que solo admite bases temporales `magie_team_share_test_*`. Verifica conservación de textos, saltos de línea, opciones y versiones en los cuatro idiomas.
