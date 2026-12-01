# Diseño «¿Por qué elegirnos?»

## Preparación en otra instalación

Usa el Node compatible indicado en el README. Con PostgreSQL iniciado y tu entorno configurado:

```text
npm run payload -- migrate
npm run generate:types
```

En **Páginas**, abre la página existente y elige **Diseño de página → ¿Por qué elegirnos?**. Sus textos y listas se editan en las pestañas Presentación, Beneficios, Cómo trabajamos y Compromisos y cierre. La fotografía se selecciona únicamente en **Presentación → Fotografía del banner**; al no elegir foto se muestra un espacio reservado con el texto «Imagen pendiente», adaptado al idioma de la página. Internamente sigue siendo el campo `heroImage`, por lo que se conservan las imágenes ya seleccionadas y no hace falta migrar datos. En los otros diseños se mantiene el campo Imagen principal. Las listas vacías no generan secciones vacías. El texto previo de Contenido se conserva y se muestra antes del cierre.

La dirección y el menú no cambian. Los campos traducibles se completan para cada idioma. Guardar como borrador no los hace públicos; usa la publicación habitual de Payload.

## Propuesta inicial opcional

Para aplicar textos de demostración a una página **ya existente**, indicando su slug:

```text
npm run payload -- run scripts/setup-why-choose-us.ts por-que-elegirnos
```

El script no crea ni duplica páginas, no cambia su título, slug, contenido anterior, menú o estado de publicación. Completa campos sin valor y selecciona el diseño. Si la página ya está publicada, el resultado también queda visible localmente. No traduce ni inventa testimonios, seguros, certificaciones o cifras. Conserva los campos personalizados que ya tengan valor. La casilla «Contenido revisado por la empresa» elimina el aviso de propuesta únicamente después de validar los textos.

Los contenidos editados pertenecen a PostgreSQL: un push de código no los comparte con compañeros. Cada instalación debe aplicar la migración y cargar sus propios contenidos, restaurar una copia autorizada o ejecutar el script opcional sobre una página existente.

## Comprobaciones

```text
npm run typecheck
npm run build
npm run payload -- run tests/why-choose-us.integration.ts
```

La prueba crea y elimina exclusivamente una página temporal. Comprueba persistencia, acceso público a publicados, privacidad de borradores, edición, versiones y ausencia de traducción automática.

El contacto utiliza WhatsApp cuando existe un número válido; en caso contrario abre la página Contacto. Nunca envía mensajes automáticamente. La revisión visual debe cubrir escritorio, móvil, enlaces y ausencia de desplazamiento horizontal.

La presentación inicial muestra título y descripción sin botones ni nota de revisión. El botón del cierre permanece disponible.

## Traducciones iniciales

Los botones de idioma solo se habilitan cuando la página tiene título y URL en ese idioma. Los textos de ¿Por qué elegirnos? se gestionan por separado en ES, DE, FR e IT desde el selector de idioma del administrador.

Para completar las traducciones iniciales de esta propuesta en otra instalación, después de las migraciones: `npm run payload -- run scripts/setup-why-choose-us-translations.ts por-que-elegirnos`. El script completa únicamente campos vacíos en alemán, francés e italiano; conserva español, imágenes y traducciones existentes. Los textos de referencia están en `scripts/why-choose-us-translations.ts`; no traduce automáticamente futuras ediciones del español.
