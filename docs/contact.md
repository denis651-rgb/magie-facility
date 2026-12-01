# Página de contacto

La ruta española es `/es/contacto`. Se adapta a móvil y tiene traducciones iniciales en ES, DE, FR e IT.

## Edición desde el administrador

- **Contenido → Páginas → Contacto**: títulos, introducción, frase junto al logo, etiquetas y ayudas del formulario, texto del botón, canal (WhatsApp o aplicación de correo), títulos de redes y opción para ocultarlas. Los textos se editan por idioma. Pulsa **Publicar cambios** para actualizar la web; **Guardar borrador** conserva cambios sin mostrarlos al visitante.
- **Configuración → Datos de la empresa**: logotipo, teléfono, correo, WhatsApp con prefijo internacional, dirección y perfiles sociales. Cada red permite indicar plataforma, URL y nombre de usuario visible.

El formulario pide nombre, apellido, ciudad escrita libremente y asunto. El mensaje adicional es opcional. Antes de continuar muestra una revisión. Después abre WhatsApp o la aplicación de correo del visitante con el texto preparado; el visitante realiza el envío allí. No envía correos desde el servidor ni almacena solicitudes en Payload.

Sin destinatario válido, el botón queda deshabilitado con una explicación. Sin perfiles configurados se muestran tres referencias visuales «Próximamente», sin enlaces inventados. Para habilitarlo, completa los datos reales de la empresa y guarda. Las credenciales del administrador son independientes del correo comercial.

## Instalación y validación

Aplicar las migraciones antes de iniciar una copia del proyecto (`npm run payload -- migrate`). La migración `20261130_193230_contact_page` añade la configuración de Contacto y el campo de usuario de redes sin sustituir páginas existentes.

Las migraciones `20261130_211952_contact_in_pages` y `20261130_212100_copy_contact_to_pages` incorporan el diseño Contacto a Páginas y copian la configuración previa en los cuatro idiomas. La configuración global anterior queda oculta y se conserva como origen histórico; la web lee exclusivamente la página publicada con diseño Contacto. La ruta pública sigue siendo `/es/contacto` y sus equivalentes traducidos. Una URL de Páginas que apunte a Contacto redirige a esa ruta. Mantén una sola página con diseño Contacto.

Pruebas del formulario, sin base de datos ni envíos externos: `node --test tests/contact-form.test.mjs` con Node compatible con el proyecto. Comprobación de tipos: `npm run typecheck`. Compilación: `npm run build`.

## Ubicación y contactos

La columna derecha muestra la descripción, una tarjeta de Google Maps y las filas de teléfono, WhatsApp y correo. Los tres contactos son texto sin enlaces. La tarjeta se construye con Dirección, Código postal, Ciudad y País de Datos de la empresa; solo aparece cuando hay una dirección. Al pulsarla abre Google Maps en otra pestaña con la dirección seleccionada. El mapa es una vista previa cargada de forma diferida y necesita conexión a Google. No requiere campos nuevos ni migraciones adicionales.
