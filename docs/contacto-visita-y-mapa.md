# Contacto: visita al cliente y ubicación

Trabajo local del 15 de diciembre de 2026, en `codex/nuevas-mejoras`.

Antes de comenzar se guardaron las mejoras anteriores del editor en el commit
`e6ecdf9`. El respaldo de la base de datos anterior a este cambio está en
`.local/contact-visit-20261215/database-before.dump` y no forma parte de Git.

## Resultado

Contacto muestra inicialmente el bloque «Nos desplazamos hasta tu espacio» y
mantiene el mapa oculto. El mensaje explica que se coordina una visita, se revisa
el espacio y después se prepara la cotización. No promete precios, plazos ni
visitas gratuitas.

La escena utiliza iconos del sistema existente: un vehículo llega a una casa y
aparece una confirmación. Se reproduce una vez cuando la escena entra en pantalla;
se pausa al quedar fuera de vista o al ocultarse la pestaña. Los textos se ven
siempre. Con movimiento reducido y dentro del editor se muestra el estado final
estático. No requiere archivos de video ni nuevas dependencias.

## Uso en el administrador

1. Abrir **Páginas → Contacto**.
2. Abrir **Ajustes → Visita y ubicación** en la barra del editor.
3. Activar o desactivar independientemente:
   - **Mostrar «Nos desplazamos hasta tu espacio»**.
   - **Mostrar ubicación en el mapa**.
4. Guardar borrador o publicar con los controles habituales.

Las dos opciones admiten visita sola, mapa solo, ambos o ninguno. Su selección se
comparte entre los cuatro idiomas. Si el mapa está activo pero no hay ubicación
configurada, no aparece un cuadro vacío.

Los textos del bloque y el título de la ubicación se editan haciendo clic sobre
ellos en la vista visual. También están en **Ver formulario completo → Contenido
de Contacto → Visita y ubicación**, con traducciones independientes en español,
alemán, francés e italiano.

Cuando se muestran ambos bloques, el orden es: explicación de la visita,
teléfono/WhatsApp/correo y mapa con el título «Ubicación de la empresa». El mapa
ocupa una fila completa debajo del formulario y los datos de contacto, abarcando
el ancho de ambas columnas. El área del mapa aprovecha el espacio que antes
quedaba vacío hasta la línea de redes sociales, sin desplazar esa sección ni
aumentar la altura total del bloque.

## Configuración que se conserva

El enlace, lugar seleccionado y datos de dirección continúan en **Datos de la
empresa → Contacto**. Ocultar el mapa no los borra ni los cambia. La opción
existente de mostrar u ocultar la dirección escrita sigue siendo independiente
del marcador del mapa.

Se añadieron campos de configuración en Páginas y sus versiones. La migración
`20261215_170527_contact_visit_and_map` añade las columnas y completa únicamente
los textos nuevos que estén vacíos. Mantiene los textos personalizados existentes.
No cambia el procesamiento ni el destino de las solicitudes del formulario.

Los exportadores/importadores de páginas incluyen los textos y las dos opciones.
Para compartir el avance posteriormente se utiliza el flujo habitual de
`team:export` y `team:import`; este último aplica la migración antes de importar.

## Verificación

- Revisión visual en escritorio y móvil a 390 px, sin desbordamiento horizontal.
- Las cuatro combinaciones probadas en el editor y en el HTML público generado.
- Edición directa de un texto nuevo comprobada contra el formulario completo;
  la prueba se restauró sin publicarla.
- Pruebas de Contacto, formulario, exportación de opciones y enlaces de Google Maps.
- Migración probada desde el respaldo anterior en una base temporal: mismos
  campos anteriores, mismas filas/versiones y datos de empresa conservados;
  textos iniciales en los cuatro idiomas y respeto de textos personalizados.
- TypeScript y compilación de producción correctos.

La reproducción normal se revisó manualmente al entrar y al llegar al destino.
El capturador automático de movimiento de Impeccable no estaba disponible; la
revisión independiente del código no encontró un fallo material, pero no certifica
fotogramas intermedios ni una captura visual con movimiento reducido. Ese estado
alternativo está implementado en CSS y permanece visible sin animación.
