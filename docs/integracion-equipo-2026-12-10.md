# Integración del avance de Denis del 10 de diciembre de 2026

Se descargó el PR 12 y se actualizó la rama local `codex/nuevas-mejoras` desde `3ee0501` hasta `7e1f2bd`, la revisión de `origin/main`. La actualización fue directa, sin conflictos de Git, porque el repositorio ya incluía nuestro PR 11. No se envió esta actualización local al remoto.

## Avance recibido

El PR integra los commits de Denis `66052bc`, `b17615e`, `92ee3a8` y `a344609`, junto con su fusión con `main`.

- Servicios permite cambiar la fotografía de presentación desde la vista visual y organizar los textos de catálogo y cotización en un panel dedicado.
- Los títulos y resúmenes de las tarjetas de servicios pueden editarse desde el catálogo del editor y guardarse como borradores de la ficha correspondiente.
- El catálogo incorpora un carril animado de tarjetas para escritorio y ajustes de presentación para móvil. Se actualizan iconos de redes, WhatsApp, estilos y efectos de los botones.
- El botón «Tipografía del sitio», en los editores visuales de páginas y fichas, permite previsualizar y guardar tamaños para títulos, subtítulos, texto, botones y navegación. Los controles van del 85 al 125 por ciento. Al guardar, la configuración afecta al conjunto del sitio y a los cuatro idiomas.
- Los textos recibidos unifican «cotización» en español, ajustan la etiqueta alemana del formulario y añaden Honestidad, Integridad y Confianza a los valores de Nuestra Empresa, con traducciones.

## Cambio en las fichas de servicios

El compañero simplificó las fichas públicas para mostrar fotografía, título, resumen y acceso a cotización. Retiró de esa vista la descripción extensa, beneficios, galería y enlaces multimedia, y ocultó esos campos en el formulario y el editor de Servicios.

Los campos y sus valores siguen almacenados en PostgreSQL. No se eliminaron las descripciones, beneficios ni relaciones anteriores. Este es un cambio deliberado del avance recibido; si se necesita volver a mostrarlos o editarlos, habrá que restablecer sus controles y secciones.

## Migraciones y textos aplicados

Se revisaron y aplicaron correctamente:

1. `20261209_023042_services_presentation_image`: relación de la imagen de presentación de Servicios, incluida su versión histórica y sus índices.
2. `20261209_210000_site_typography`: cinco campos de tamaño tipográfico en Configuración del sitio, con valor inicial 100.

La instantánea más reciente ya contempla las relaciones de vídeos de Inicio, preguntas frecuentes, Google Maps y los dos cambios nuevos. No fue necesario añadir otra instantánea combinada ni reinstalar dependencias.

Se compararon los JSON recibidos con los de la revisión local anterior y con los textos actuales de la base. Se importaron únicamente las diferencias en Contacto, Inicio, Por qué elegirnos, Servicios y Nuestra Empresa: nueve actualizaciones de página e idioma, sin conflictos editoriales. Se conservaron los IDs de las filas existentes al actualizar listas y se mantuvo el estado de publicación de cada página.

No se ejecutaron importaciones generales de catálogo, trabajos o configuración de empresa, porque esos paquetes no cambiaron. Tampoco se ejecutó el script de inicialización de Por qué elegirnos, que volvería a establecer contenido completo.

Llegaron tres recursos estáticos de redes sociales en `public/icons`. No llegaron fotografías o vídeos nuevos subidos al administrador ni una exportación de tamaños tipográficos personalizados del equipo; la nueva configuración local comienza al 100 por ciento.

## Respaldo y conservación de datos

Antes de actualizar se inició Docker Desktop, que estaba detenido, y el contenedor PostgreSQL existente. Se conservó su volumen.

Respaldo completo anterior a la integración: `.local/team-sync-20261210/database-before-sync.dump`. La misma carpeta privada contiene la revisión de Git anterior, el contenido previo, el registro de diferencias aplicadas y las verificaciones. Está excluida de Git.

Se conservan 6 páginas, 14 servicios, 5 trabajos, 3 categorías y 23 archivos. Las colecciones de vídeos de Inicio y enlaces multimedia continúan con 0 registros. Se verificaron las 24 versiones localizadas de páginas, los IDs existentes, fotografías, mapas, datos de empresa, navegación y configuración anterior, además de los valores de las fichas.

## Comprobaciones

- Compilación de producción y TypeScript: correctos.
- Ocho archivos de pruebas automatizadas: correctos.
- Comparación de datos con los respaldos y con las diferencias autorizadas: correcta.
- HTTP 200 en Inicio, Contacto, Por qué elegirnos, Nuestra Empresa, Servicios, Trabajos realizados, una ficha de servicio y la pantalla de acceso al administrador.
- Las API de vídeos de Inicio y Configuración del sitio siguen exigiendo autenticación. Un vídeo no seleccionado en la portada devuelve 404.
- Navegador: catálogo y filtro por categoría, ficha de Limpieza de oficinas, textos de cotización y preguntas frecuentes de Contacto cerradas al entrar; la primera pregunta se abre correctamente. No se observaron errores de consola en la comprobación.

El guardado interactivo de tipografía y de borradores de tarjetas requiere una sesión de administrador; no se alteraron sus valores durante la revisión de navegador. Los porcentajes tipográficos se verificaron con sus valores iniciales y mediante la compilación y las consultas del sistema.

Web local: [Inicio](http://127.0.0.1:3000/es).

Administrador: [Panel administrativo](http://127.0.0.1:3000/admin).
