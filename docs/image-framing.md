# Ajuste de imágenes en Servicios

Las nuevas fotos subidas al CMS, sin un punto de enfoque indicado por el editor, reciben una propuesta de enfoque calculada localmente con Sharp (`attention`). Se analiza una copia pequeña, no se recorta el original. El análisis utiliza la distribución visual de la foto y no reconoce el nombre ni el contenido comercial del servicio. Documentación: https://sharp.pixelplumbing.com/api-resize/ .

El punto se guarda en los campos nativos `focalX` y `focalY`, que ya existían. Se respeta cualquier punto enviado explícitamente y no se recalculan las imágenes existentes ni las simples ediciones de texto. Si falla el análisis, la subida sigue utilizando el centro predeterminado.

En Servicios, la portada, los círculos y las categorías usan el punto de enfoque. Las categorías que reutilizan la foto de un servicio también reutilizan su enfoque. Las proporciones se conservan con object-fit. En detalle y galería se muestra la foto completa con contain. Los círculos y portadas usan cover: necesitan recortar bordes para llenar su forma, por lo que una foto extremadamente panorámica, vertical o con textos junto a los bordes puede necesitar revisión manual.

La foto original se conserva. Para corregir el resultado, editar el archivo multimedia y ajustar su punto de enfoque. No se añadieron campos de base de datos ni dependencias.

Verificación realizada: imagen sintética con sujeto desplazado a la derecha, subida temporal con enfoque automático, subida temporal con enfoque manual conservado, dimensiones originales preservadas, TypeScript y build de producción, y carga de imágenes de categorías y servicios en el navegador sin desbordamiento. Los archivos y registros temporales se eliminaron al terminar.
