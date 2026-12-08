# Informe de edición visual — 5 de diciembre de 2026

Trabajo local en la rama `mejoras-necesarias`.

## Resultado

Los siete diseños de página tienen edición visual. Se añadieron los editores que faltaban para servicios individuales, trabajos individuales y páginas genéricas de contenido. Las seis páginas publicadas actuales conservan su contenido y sus relaciones.

La web pública y los nuevos editores comparten los componentes de presentación de servicios, trabajos y contenido genérico. Guardar un borrador conserva los cambios sin sustituir la publicación; publicar los aplica a los visitantes. Los títulos y resúmenes conservan los saltos de línea, también en las tarjetas de Inicio y del catálogo.

## Dónde editar y qué páginas se relacionan

| Elemento | Dónde se edita | Dónde se utiliza |
| --- | --- | --- |
| Inicio | Páginas → Inicio | Portada, secciones, comparativas, testimonios, cobertura y enlaces de Inicio |
| Servicios, presentación general | Páginas → Servicios | Portada, presentación, filtros, etiquetas del catálogo y presupuesto |
| Un servicio | Catálogo → Servicios → ficha | Detalle público, catálogo y destacados de Inicio cuando corresponde |
| Categorías de servicios | Catálogo → Categorías de servicios | Agrupación y filtros del catálogo; navegación de servicios |
| Trabajos, presentación general | Páginas → Trabajos realizados | Portada, introducción, contador, etiquetas comunes y contacto final |
| Un trabajo | Contenido → Trabajos realizados → ficha | Listado de Trabajos; destacados de Inicio si está marcado |
| Nuestra Empresa | Páginas → Nuestra Empresa | Página corporativa; misión y visión compartidas con Inicio |
| Contacto | Páginas → Contacto | Página de Contacto y formulario compartido con Inicio |
| ¿Por qué elegirnos? | Páginas → ¿Por qué elegirnos? | Su página pública, beneficios, proceso y compromisos |
| Página genérica | Páginas → página con diseño Página de contenido | Título, imagen, contenido con formato y catálogo opcional |
| Logo, teléfonos, WhatsApp, correo, dirección y redes | Datos de la empresa | Contacto, mapas, enlaces de presupuesto, botón flotante, cabecera y pie según el dato |
| Enlaces y orden del menú | Menú del sitio | Navegación pública |

Las tarjetas de servicios y trabajos tienen un botón para abrir su ficha original en otra pestaña. Así se modifica una sola fuente de contenido y se actualizan sus apariciones tras publicar y recargar la página pública.

## Controles incorporados y correcciones

- Servicios: edición directa de título, resumen y beneficios; controles para categoría, descripción con formato, portada, galería y enlaces multimedia.
- Trabajos: edición directa de título y resumen; controles para fotografías, servicios relacionados y enlaces multimedia.
- Páginas genéricas: título, imagen, contenido con formato y catálogo opcional.
- Inicio: accesos para administrar pilares, comparativas, sectores, ventajas, testimonios y valoraciones, pasos y zonas. Las imágenes de antes/después se muestran al seleccionarlas; sus etiquetas Antes/Después también son editables.
- Inicio: acceso a Nuestra Empresa para misión/visión y a Contacto para el formulario compartido.
- Los antiguos campos del formulario exclusivo de Inicio se ocultaron del administrador porque el sitio utiliza el formulario de Contacto. Sus datos históricos se conservan.
- Servicios: se conectaron las etiquetas editables para ver todos los servicios y abrir una ficha. Se hizo visible su campo en el formulario.
- Se conectó la opción Destacar de los servicios con los destacados de Inicio. El catálogo completo sigue incluyendo todos los servicios publicados.
- Se añadió una etiqueta editable para el enlace Ver todos los trabajos de Inicio.
- Se corrigió la resolución de los campos nativos dentro de pestañas, necesaria para abrir el editor con formato de Payload.
- La vista previa omite valores indefinidos durante la carga inicial y resuelve fotografías y relaciones seleccionadas sin guardar.
- Los campos que utilizan textos predeterminados muestran esos mismos textos al vaciarlos en el editor.
- Se corrigió la selección de la galería cuando se retira una imagen y el índice anterior deja de existir.
- En servicios sin portada, el texto aparece antes del espacio reservado para fotografía.

## Uso para el cliente

1. Abrir la página o ficha y elegir el idioma.
2. Hacer clic en los textos para escribir. Pulsar los controles de fotografía o contenido para abrir su panel.
3. Usar Móvil o Ver sin marcas para revisar el resultado.
4. Guardar borrador para continuar después o Publicar cambios para mostrarlo a los visitantes.

Las categorías, relaciones, visibilidad, opciones de buscadores y gestión de filas conservan sus controles específicos. Para añadir, quitar u ordenar tarjetas de Inicio, guardar y volver a abrir la página actualiza toda la estructura de la vista. El editor conserva el diseño programado; no permite insertar cuadros o bloques arbitrarios.

## Comprobaciones y conservación

Se guardaron las correcciones anteriores en el commit `2fddb60` y un respaldo local de PostgreSQL antes de este desarrollo. Los nuevos editores reutilizan los campos existentes: no necesitan tablas ni migraciones nuevas.

Se probaron tres fichas temporales: servicio, trabajo y página genérica. Desde el navegador se editaron textos y saltos, se guardó un borrador, se contrastó la publicación y se eligió una fotografía existente. Se verificó en PostgreSQL que el contenido con formato, los beneficios, las fotografías y las relaciones persistieran correctamente.

Las fichas temporales se eliminaron después. Una comparación de la huella del contenido original confirmó que las páginas, servicios, trabajos, categorías, archivos y configuración compartida permanecieron intactos. Los cambios de imagen probados en Inicio se descartaron sin publicar.

Compilación de producción, revisión de TypeScript y nueve pruebas de límites de campos, importación, edición visual y formulario de contacto realizadas. Se revisaron las nuevas fichas en escritorio y en una vista móvil de 374 píxeles sin desbordamiento horizontal. Se comprobaron 29 rutas públicas con contenido localizado y seis rutas de edición sin sesión: estas últimas muestran la respuesta de página no encontrada y no entregan controles editables.

## Pendientes de contenido

Los cinco trabajos originales todavía no tienen servicios asociados. El editor ya permite asignarlos, pero debe elegirse la clasificación real de cada trabajo; los dos servicios existentes no cubren claramente todos los trabajos de fachadas, techos y tratamientos especializados.

Los dos servicios actuales tienen desmarcada la opción Destacar en el sitio. Para mostrarlos en el bloque de destacados de Inicio, activar esa opción y publicar su ficha. Permanecen disponibles en el catálogo general.

La ficha Limpieza básica aún no tiene título o URL en alemán, francés e italiano. Sus traducciones se pueden completar desde el selector de idioma de la misma ficha; se conservaron los datos existentes.

Las fotografías que falten deben seleccionarse en sus controles. No se añadieron imágenes de demostración a las fichas originales ni se cambió el contenido empresarial. El código queda guardado localmente; esta entrega no publica cambios en el repositorio remoto.
