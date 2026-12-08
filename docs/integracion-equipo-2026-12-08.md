# Integración del equipo en mejoras-necesarias — 8 de diciembre de 2026

Se incorporó `origin/main` hasta `7f8c3f6` en la rama `mejoras-necesarias`, conservando el avance local previamente guardado en `fd88f42`. Esta entrega publica la rama de trabajo; no fusiona automáticamente su contenido en `main`.

## Avance recibido

- Integración de DENIS mediante el PR #6: portada, títulos animados, efectos de luz, tipografías, iconos, cabecera, pie compartido y ajustes de las páginas públicas.
- Actualización de `catalog.json`: tres categorías y catorce servicios con traducciones.
- Actualización de los textos de presentación, catálogo y presupuesto de `page-structures/servicios.json`.
- Nuevas dependencias de tipografías, iconos y animación, y un vídeo versionado por el compañero.
- Archivos de la herramienta Impeccable y su configuración aportados por el equipo. No fue necesario ejecutar esa herramienta para integrar el avance.

No llegaron migraciones nuevas desde esta actualización de main. Las 25 migraciones existentes estaban aplicadas en la base local.

## Conflictos y correcciones

La fusión encontró conflictos en 17 archivos de componentes. Se combinó el diseño recibido con los componentes compartidos por el sitio público y los editores visuales de páginas, servicios y trabajos.

Se conservaron los controles de edición, los saltos de línea, el formulario compartido entre Inicio y Contacto, los enlaces para editar fichas y la exclusión de la animación de entrada en las vistas de edición. Se incorporaron las nuevas acciones de Servicios, su presentación con fotografía cuando existe y el nuevo pie compartido. Se retiraron los pies antiguos de Contacto y ¿Por qué elegirnos? para evitar duplicarlos.

Se corrigió el destino del botón «Explorar servicios» para que alcance el catálogo. Los títulos y textos de Servicios continúan editándose desde su vista visual; cada ficha se gestiona desde Servicios.

La importación detectó dos cambios de identificador de categoría:

| Identificador anterior | Identificador actual |
| --- | --- |
| limpiezas-puntuales-y-especializados | limpiezas-puntuales-y-especializadas |
| mantenimiento-y-consergeria | mantenimiento-y-conserjeria |

Se consolidaron sus registros locales manteniendo los IDs originales y sus archivos, y se reasignaron las fichas a esos registros. El importador ahora reconoce los identificadores anteriores para que otras instalaciones puedan actualizarse sin duplicar esas categorías.

## Base local y paquete compartido

Se aplicaron el catálogo y la página Servicios recibidos. Las demás páginas locales se conservaron y se volvió a exportar el conjunto mediante `team:export`.

El paquete reconstruye seis páginas, tres categorías, catorce servicios y cinco trabajos. Los JSON contienen los textos, el orden y las relaciones portables; no transportan los archivos subidos al administrador. Las imágenes existentes en cada instalación se conservan durante la importación. Los recursos que el equipo ya versionó en el repositorio siguen formando parte del código recibido.

Los respaldos de PostgreSQL y las herramientas temporales están en `.local/share-20261208/`, excluido de Git. No se publican cuentas de administrador, contraseñas ni archivos de entorno.

## Validación

- Comprobación de TypeScript y compilación de producción.
- Pruebas de validación del formulario, permisos de campos editables, editores de páginas y fichas e importación de Inicio.
- Reconstrucción desde una base temporal vacía: 25 migraciones y todos los textos de las páginas y fichas, sin crear imágenes ni vídeos.
- Segunda importación sin duplicar páginas, servicios ni trabajos; conservación de fotos locales, borradores y configuración propia.
- Prueba de actualización desde los identificadores antiguos de categoría, conservando sus fotografías.
- Respuesta HTTP correcta en Inicio, Contacto, Servicios, Nuestra Empresa, Trabajos, ¿Por qué elegirnos?, una ficha nueva y el administrador.
- Revisión en navegador de Servicios, su acceso al catálogo, Nuestra Empresa, el inicio de sesión y el editor visual de Servicios.

Tras actualizar dependencias se regeneró la caché de desarrollo porque el administrador intentaba reutilizar módulos antiguos. El servidor de desarrollo y PostgreSQL quedan iniciados al finalizar.

## Observaciones pendientes

`npm audit` informó 12 alertas de dependencias: una crítica, cinco altas, cinco moderadas y una baja. Entre los paquetes afectados figuran Next.js, sharp y dependencias del editor Lexical. No se aplicó `audit fix --force`: la propuesta incluye cambios de versión de Payload que requieren una revisión y pruebas específicas. No debe confundirse una compilación correcta con la resolución de estas alertas.

Las fotografías o vídeos que otro compañero guardó únicamente en su base y carpeta de archivos no pueden aparecer por descargar Git o importar los textos. Para replicar su instalación exactamente también debe compartir esos archivos o un almacenamiento común.

## Cómo recibir esta rama

Después de guardar los cambios propios, con Node compatible, Docker y `.env.local` configurados:

```powershell
git fetch origin
git switch mejoras-necesarias
git pull --ff-only origin mejoras-necesarias
npm.cmd ci
docker compose --env-file .env.local up -d --wait
npm.cmd run team:import
npm.cmd run dev
```

Si la rama todavía no existe localmente, se crea con `git switch --track origin/mejoras-necesarias`. Para integrar el avance en otra rama propia se usa `git merge origin/mejoras-necesarias`. No se necesita ejecutar `team:export` para recibir el contenido; ese comando vuelve a generar los JSON a partir de la base de quien lo ejecuta.

La importación actualiza el contenido incluido en el paquete. Conviene respaldar la base antes de aplicarla si contiene textos diferentes que se desean conservar. Los datos públicos de empresa tienen su política de conservación descrita en [la guía de entrega](compartir-mejoras-necesarias.md).
