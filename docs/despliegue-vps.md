# Despliegue de Magie Facility en un VPS

## VPS recomendado

Para alojar el sitio corporativo y el CMS en Suiza, la primera opción es **Infomaniak VPS Lite con Linux, 4 vCPU, 8 GB de RAM y 160 GB de disco**. Un solo servidor de ese tamaño es un punto de partida para Next.js, Payload CMS y PostgreSQL 17 con un volumen de tráfico moderado. Los 8 GB dan margen para las compilaciones, el procesamiento de imágenes y la base de datos. El dimensionamiento se debe revisar con el uso real.

| Plan | Ubicación | Recursos | Precio de referencia |
| --- | --- | --- | --- |
| [Infomaniak VPS Lite](https://www.infomaniak.com/en/hosting/vps-lite) | Suiza | 4 vCPU, 8 GB de RAM, 160 GB de disco | CHF 18 al mes con compromiso anual, CHF 216 por 12 meses pagados por adelantado según la tarifa consultada. |
| [Hetzner CX33](https://www.hetzner.com/cloud/cost-optimized/) | Núremberg, Alemania | 4 vCPU, 8 GB de RAM, 80 GB de disco | €8,49 al mes antes de impuestos como referencia del servidor en la [tabla de tarifas](https://docs.hetzner.com/general/infrastructure-and-availability/price-adjustment/). |

Antes de contratar, confirma el precio final en el carrito, los impuestos, el costo de IPv4 y de las copias de seguridad, y la disponibilidad en la ubicación elegida. Hetzner es la alternativa si el presupuesto pesa más y la empresa acepta alojar el sistema en Alemania. Si la empresa exige residencia en Suiza, revisa también la ubicación de las copias y del almacenamiento de imágenes.

## Cómo quedará instalado

- **Linux** en el VPS, con una versión de Node.js compatible con [`package.json`](../package.json).
- **Next.js y Payload** en la misma aplicación. El sitio público y `/admin` se sirven por HTTPS detrás de un proxy inverso como Caddy o Nginx. La aplicación puede escuchar en la interfaz local.
- **PostgreSQL 17** con almacenamiento persistente y acceso desde la aplicación. Si mantienes la configuración de [`compose.yaml`](../compose.yaml) y ejecutas Node.js en el host, PostgreSQL queda publicado solo en `127.0.0.1:55432`. Si también ejecutas Node.js en un contenedor, conecta ambos servicios por la red privada de Docker y usa el nombre del servicio `postgres` y el puerto `5432` en `DATABASE_URL`.
- **Archivos multimedia** en un directorio persistente fuera del checkout, por ejemplo `/srv/magie/data/media`. Configuren `MEDIA_STORAGE_PATH` con esa ruta y den permisos de lectura y escritura al usuario de Next.js. Si la aplicación se ejecuta en un contenedor, monten el directorio del servidor y configuren la ruta visible desde ese contenedor.
- **Variables de entorno** según [`.env.example`](../.env.example). Configura `DATABASE_URL`, `PAYLOAD_SECRET`, `NEXT_PUBLIC_SERVER_URL` con la URL HTTPS final y `POSTGRES_PASSWORD` si usas el Compose actual. Guarda los valores privados en el servidor y mantenlos fuera de GitHub. Configura las variables públicas antes de compilar.

## Cómo reunir las cuatro páginas existentes

1. **Respalden ambas bases locales y los archivos de medios.** Anoten qué dos páginas aporta cada persona y la revisión del código que usa cada base. Acuerden un momento para pausar las ediciones mientras hacen la copia final.
2. **Restauren una base completa como punto de partida** en una base de pruebas vacía. Usen una revisión del código que contenga la configuración de Payload y las migraciones que necesitan las cuatro páginas. Consulten el estado de las migraciones y apliquen las pendientes antes de importar contenido.
3. **Incorporen solo las dos páginas de la segunda base.** Si ya existe una página equivalente en el destino, actualícenla en lugar de duplicarla. Trasladen todos los idiomas configurados, el orden de los bloques, el contenido enriquecido y el estado de publicación. Identifiquen las relaciones con medios, servicios, categorías y otras páginas. Asignen los IDs del destino al importar, porque las dos bases pueden haber generado IDs distintos para el mismo contenido.
4. **Copien los archivos multimedia necesarios** y comprueben que las imágenes y sus variantes se abran desde la URL del sitio. Revisen también los enlaces internos, los menús y las cuentas de Payload que se hayan trasladado con el respaldo.
5. **Validen las cuatro páginas en la URL de pruebas** con ambos colaboradores. Comparen el resultado con las versiones locales antes de apuntar el dominio público.

Para preparar un respaldo coherente, pausen las escrituras editoriales mientras crean el volcado de PostgreSQL y la copia del directorio multimedia. Guarden ambos con el mismo identificador de captura. Para verificar una restauración, recuperen el volcado en una base vacía, extraigan los archivos en un directorio aparte y arranquen una instancia de prueba con las dos rutas restauradas. Comprueben el logotipo, el favicon y al menos una portada y una galería antes de usar la copia para producción. Las variantes WebP se generan al solicitarlas a partir de los originales restaurados.

Las migraciones de [`src/migrations`](../src/migrations) actualizan el esquema de la base de datos. La restauración y la importación son las que trasladan el contenido que cada persona configuró desde el panel.

## Puesta en producción y operación

1. Configuren el VPS y el acceso por SSH con llaves. Publiquen HTTP y HTTPS para el sitio y mantengan PostgreSQL accesible solo por la interfaz o red privada correspondiente.
2. Instalen las dependencias con `npm ci`, ejecuten `npm run payload -- migrate:status` y, si hay migraciones pendientes, `npm run payload -- migrate`. Generen la compilación con `npm run build` y ejecuten `npm run start` bajo un gestor de servicios o un contenedor con reinicio automático.
3. Configuren el dominio y el certificado HTTPS. Comprueben las páginas, el inicio de sesión en `/admin` y la carga de imágenes. Den a cada colaborador su propia cuenta con los permisos disponibles que necesite.
4. Programen copias automáticas de PostgreSQL y de los medios fuera del VPS. Prueben una restauración en un entorno separado para confirmar que se pueden recuperar tanto las páginas como los archivos.
5. A partir de ahí, editen juntos en el mismo `/admin`. Usen GitHub para los cambios de código, componentes y campos de Payload. Cuando un cambio de código afecte el esquema, respalden la base y apliquen la migración como parte del despliegue.
