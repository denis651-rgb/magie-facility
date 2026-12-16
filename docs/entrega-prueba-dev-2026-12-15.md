# Entrega del editor y Contacto a prueba-dev

Esta entrega combina `codex/nuevas-mejoras` con `prueba-dev` hasta el commit
`26cf2a3`. La integración conserva los avances del equipo en Servicios, Nuestra
Empresa, fotografías de pruebas, conexión de Amplify y correo SMTP.

## Recibir el trabajo en una computadora

Guarda primero los cambios de tu rama y respalda tu base y los archivos subidos.
Con Docker Desktop iniciado y tu propio `.env.local`, ejecuta desde el proyecto:

```powershell
git fetch origin
git merge origin/codex/nuevas-mejoras
npm.cmd ci
docker compose --env-file .env.local up -d --wait
npm.cmd run team:import
npm.cmd run dev
```

Después de fusionar la solicitud de integración en `prueba-dev`, puedes usar
`git merge origin/prueba-dev` en lugar de la rama de trabajo. No hace falta cambiar
el nombre de tu rama local. Usa una versión de Node compatible con `package.json`.

El comando `team:import` aplica las migraciones, importa catálogo y trabajos en
modo texto, carga las páginas y datos públicos compartidos, enlaza las páginas al
menú y actualiza el mapa de componentes del administrador. Descargar Git por sí
solo no actualiza PostgreSQL.

## Qué incluye

- El menú lateral conserva su posición al navegar en el administrador.
- La cabecera compacta del editor deja más espacio para la página; muestra las
  fechas y versiones directamente y permite ampliar el editor.
- Contacto permite activar por separado la visita al cliente y Google Maps desde
  **Páginas → Contacto → Ajustes → Visita y ubicación**.
- La visita tiene textos editables en español, alemán, francés e italiano y una
  animación breve de un vehículo que llega a una casa. En el editor y con movimiento
  reducido se presenta el estado estático.
- El mapa ocupa ambas columnas debajo del formulario y los datos de contacto.
  Aprovecha el espacio existente hasta la línea de redes sociales.
- La exportación actual de Contacto tiene activadas visita y mapa, como en el
  administrador de origen. Esas opciones se pueden cambiar después de importar.
- Se mantienen las mejoras anteriores de Contacto y Por qué elegirnos.

Los JSON de Servicios, Nuestra Empresa y catálogo recibidos de `prueba-dev`
conservan el avance del compañero. Los demás JSON se exportaron desde la base local
antes de integrar, incluyendo las opciones y traducciones nuevas de Contacto.

## Qué se conserva en destino

La importación de texto actualiza los campos incluidos en los JSON, conserva las
fotografías y vídeos que ya tenga cada instalación y respeta los borradores. Los
datos públicos de empresa ya completados se conservan por defecto. Para sustituir
esos datos por los del paquete, revisa primero `page-structures/contact-settings.json`
y ejecuta expresamente `npm.cmd run contact:import -- --replace`.

No se comparten cuentas, contraseñas, archivos de entorno ni respaldos. Las fotos
guardadas únicamente en `media/` o en el almacenamiento de otra instalación no se
copian con `team:import`. Los recursos estáticos del frontend sí viajan con Git.
El bloque nuevo de visita usa iconos y CSS, sin necesitar un vídeo externo.

## Actualizar la web de pruebas

La solicitud de integración debe tener base `prueba-dev` y origen
`codex/nuevas-mejoras`. Publicar la rama de trabajo no modifica por sí solo la rama
de pruebas ni su base de datos.

El responsable del entorno de Amplify debe respaldar su base y aplicar las
migraciones pendientes antes de servir el código nuevo. Si también quiere cargar
los textos y opciones de esta entrega, debe ejecutar los importadores contra esa
base de pruebas. La configuración `amplify.jsonc` recibida compila la aplicación;
no ejecuta `team:import` automáticamente. No hay que restaurar una base completa ni
subir un `.env.local` para recibir esta mejora.

La migración `20261215_170527_contact_visit_and_map` añade los campos nuevos y
completa sus textos iniciales vacíos en los cuatro idiomas. No borra el enlace del
mapa ni la dirección existente. Al migrar sin importar los JSON, el valor inicial
es visita visible y mapa oculto.

Instrucciones del bloque: [Contacto: visita y mapa](contacto-visita-y-mapa.md).
Detalles de importación: [paquete compartido](compartir-nuevas-mejoras.md).

## Verificación de la entrega

- Integración de `origin/prueba-dev` sin conflictos de Git; las modificaciones de
  Contacto y los cambios de efectos del compañero se combinaron automáticamente.
- TypeScript y compilación de producción correctos.
- Pruebas del formulario, enlaces de Maps, controles de visita/mapa, límites de
  los editores y conservación de contenido de Inicio correctas.
- Instalación desde cero en PostgreSQL temporal: 39 migraciones, 6 páginas,
  3 categorías, 14 servicios y 5 trabajos; textos en los cuatro idiomas y opciones
  de visita y mapa importadas correctamente.
- Segunda importación sin duplicados, conservando una imagen local, relaciones,
  un borrador y datos propios de empresa. La base temporal se eliminó al terminar.
- Nueve JSON del paquete válidos y sin claves de credenciales ni IDs de origen.
- Aplicación en la base local respaldada: se mantienen las 6 páginas, 14 servicios,
  5 trabajos y 23 archivos; se actualizan los textos recibidos de Servicios,
  Nuestra Empresa y catálogo, sin cambiar Contacto.

`npm audit` detecta 10 avisos en las dependencias de la rama recibida: 6 moderados
y 4 altos, sin críticos. `package.json` y `package-lock.json` permanecen idénticos
a `prueba-dev`; esta entrega no actualiza ni degrada esas dependencias. Queda
pendiente revisar esas alertas antes de la publicación definitiva, sin aplicar
`npm audit fix --force` como parte de esta integración.
