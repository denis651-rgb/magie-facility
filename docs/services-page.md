# Página de Servicios

La página configurada en el menú con el catálogo activado es el destino principal. `/es/servicios` redirige a esa página y las fichas vuelven al mismo destino. No se crea otra página en el CMS.

- En **Páginas → Servicios**, editar título, imagen principal y Contenido para la presentación.
- En **Categorías de servicios**, editar nombre, descripción, imagen y estado activo. Las tarjetas usan la imagen de la categoría o, si falta, la portada de uno de sus servicios publicados.
- En **Servicios**, editar la categoría, título, resumen, portada y ficha completa. Solo aparecen fichas publicadas, con título e identificador en el idioma solicitado y pertenecientes a una categoría activa y traducida.
- Los botones de categoría filtran el catálogo sin salir de la página. «Todos los servicios» restablece la lista.
- Los textos de interfaz y del bloque final de presupuesto están en `src/i18n/catalog-messages.ts`. Los textos empresariales se editan en el CMS. El número de WhatsApp se obtiene de los datos de la empresa.

Se conservó la página existente, su dirección e imagen. La presentación española y los resúmenes de las tres fichas existentes se ajustaron para MAGIE. La presentación y los resúmenes anteriores se conservaron en copias locales ignoradas por Git.

Verificación: compilación de producción, filtros de Facility Management y Food, regreso desde una ficha, imágenes cargadas, un solo H1 y ausencia de desbordamiento a 375 y 1280 píxeles. El endpoint de imágenes de categorías devuelve 404 para archivos que no corresponden a la categoría.

## Formulario específico de Servicios

Seleccionar diseño **Servicios** en la página existente. Conserva Título e Imagen principal al inicio y añade **Contenido de Servicios** con tres pestañas:

1. Presentación: título, explicación, título de propuesta y explicación del enfoque.
2. Catálogo y categorías: encabezado, instrucciones, filtro «Todos», enlace a fichas y mensaje de categoría vacía.
3. Solicitud de presupuesto: título, invitación, texto del botón y mensaje inicial de WhatsApp.

Los campos son traducibles a los cuatro idiomas. El Contenido general y el control de mostrar catálogo se ocultan para este diseño, que incluye el catálogo automáticamente. El contenido general anterior permanece almacenado. Las categorías, fotografías y servicios individuales se editan en sus colecciones del Catálogo.

Los textos de `catalog-messages.ts` son valores de respaldo para campos opcionales vacíos. Aplicar la migración `20261118_051525_services_page_fields` al desplegar. Se verificó con una página temporal el recorrido CMS → publicación → sitio, los botones personalizados, el mensaje WhatsApp y que los borradores no sustituyen el contenido público.
