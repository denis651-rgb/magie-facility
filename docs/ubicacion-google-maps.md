# Ubicación de Contacto mediante un enlace de Google Maps

En **Datos de la empresa → Contacto → Ubicación en Google Maps**:

1. Pulsa **Abrir Google Maps**; se abre en otra pestaña.
2. Busca la dirección y selecciona el lugar.
3. Utiliza **Compartir → Copiar enlace**.
4. Pega el enlace en **Enlace del lugar**.
5. Opcionalmente pulsa **Comprobar ubicación** para revisar el mapa.
6. Elige **Mostrar dirección** o **Mostrar solo el mapa**. Si cambiaste de enlace, confirma esta elección: para mostrar el texto, revisa los campos y pulsa **Confirmar dirección**; para ocultarlo, selecciona **Mostrar solo el mapa**.
7. Pulsa **Guardar** en la parte superior del panel.

Contacto utiliza el punto guardado y su enlace para abrir Google Maps. La comprobación por sí sola no guarda cambios. Si eliges mostrar dirección, la dirección, código postal, ciudad y país forman el texto visible debajo del mapa y en el pie. Si eliges mostrar solo el mapa, ese texto se oculta en la web y permanece editable en el administrador. Corregir el texto no modifica el punto del enlace. Borrar el enlace y guardar vuelve a localizar el mapa según la dirección escrita.

Un enlace nuevo no puede guardarse sin confirmar la opción. Mientras se revisa, la web conserva los datos publicados anteriores. Volver de «solo mapa» a «mostrar dirección» también requiere revisar y confirmar la dirección para no recuperar accidentalmente datos antiguos.

Esta función utiliza enlaces compartidos y el mapa incrustado existente. No requiere una clave de Google Maps Platform ni configurar facturación.

Se aceptan enlaces directos de Maps y enlaces cortos `maps.app.goo.gl` y `goo.gl/maps`. Si Google no permite resolver un enlace corto, el panel pide abrirlo y copiar la dirección completa de la barra del navegador. No se debe pegar un código HTML de iframe, un enlace de búsqueda de Google general ni una captura de pantalla.

## Integración técnica

- `company-settings.googleMapsUrl` contiene el enlace pegado.
- `googleMapsQuery` y `googleMapsResolvedUrl` se calculan en el servidor al guardar y no son editables desde la API.
- `googleMapsAddressMode` guarda la opción de visibilidad. `googleMapsAddressReviewedFor` vincula la confirmación con el enlace y la opción revisados. El hook rechaza el guardado completo si falta esa revisión.
- La lectura de enlaces cortos comprueba cada redirección, acepta exclusivamente dominios de Maps admitidos y limita el tiempo y número de solicitudes.
- El endpoint de comprobación requiere un administrador activo. La página pública recibe únicamente la consulta del mapa y el enlace resuelto.
- La migración `20261208_204140_company_google_maps` añade tres columnas opcionales; las direcciones anteriores siguen funcionando.
- La migración `20261208_211001_google_maps_address_options` añade la visibilidad y su confirmación. Las instalaciones anteriores mantienen la dirección visible.
- `contact:export` incluye el enlace original y `contact:import` lo valida y calcula de nuevo sus datos. Conserva la política existente de no sustituir la configuración de otro desarrollador salvo que utilice `--replace`.
- La exportación también incluye la visibilidad. Si la importación recibe un mapa nuevo pero conserva una dirección local diferente, utiliza «solo mapa» para evitar combinarlos sin revisión.

Para recibir esta mejora en otra instalación, descarga el código y ejecuta `npm.cmd run payload -- migrate` y `npm.cmd run generate:importmap`. Para importar también los textos y datos compartidos se mantienen los comandos habituales del equipo.
