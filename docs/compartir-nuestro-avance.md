# Compartir Contacto y ¿Por qué elegirnos?

Este avance añade las dos páginas, sus diseños y campos de administrador, traducciones ES/DE/FR/IT, listas ordenadas de beneficios y pasos, opciones del formulario y redes, datos públicos de empresa y dirección para el mapa. No incluye nuestras imágenes, videos, usuarios, contraseñas, `.env.local` ni respaldos.

## Recibir el avance

Después de integrar esta rama en tu copia y con Node compatible y PostgreSQL encendido:

```powershell
npm.cmd ci
npm.cmd run payload -- migrate
npm.cmd run our:import
npm.cmd run dev
```

`our:import` importa `page-structures/por-que-elegirnos.json` y `page-structures/contacto.json`, carga los datos públicos de `page-structures/contact-settings.json` y enlaza las páginas al menú. Las páginas se buscan por su identificador español; no por los IDs de otra base. La página pública Contacto mantiene `/es/contacto`. ¿Por qué elegirnos? se abre en `/es/paginas/por-que-elegirnos`.

Las imágenes locales ya asignadas se conservan. Si no hay foto en ¿Por qué elegirnos?, se muestra «Imagen pendiente»; puede cargarse desde Presentación → Fotografía del banner. Los JSON exportan los textos y no los archivos. El repositorio del equipo ya contiene recursos multimedia de otros avances: este paquete no los elimina ni vuelve a exportarlos.

Si existe una página con el mismo identificador, los campos editoriales incluidos se actualizan. Si su último estado es borrador, el importador guarda allí los cambios; revísalos y publícalos desde el administrador. Se conserva el comportamiento del importador compartido: títulos e identificadores existentes no se sustituyen. En páginas nuevas sí se cargan desde el JSON.

Los contactos públicos, la ubicación y los perfiles sociales se completan únicamente cuando están vacíos. Para sustituir deliberadamente valores locales distintos por los compartidos:

```powershell
npm.cmd run contact:import -- --replace
```

Ese comando puede cambiar teléfono, WhatsApp, correo, dirección y perfiles públicos de la empresa, además de los textos de configuración incluidos. Conserva logo, favicon, usuarios y archivos. Los campos vacíos del archivo no borran datos del destinatario. No es una restauración de base de datos.

## Volver a exportar nuestros cambios

Después de editar en el administrador:

```powershell
npm.cmd run our:export
```

Revisar y subir los tres JSON junto con cualquier cambio de componentes, campos o migraciones. Los textos de Contacto están en Páginas → Contacto y los contactos/mapa en Datos de la empresa. Las traducciones se guardan de forma independiente. El script usa listas explícitas de campos y excluye relaciones de archivos, IDs de filas y credenciales.

Se verificó la reimportación sin cambios en la base original y la importación en una base temporal vacía con comparación de todos los campos exportados, listas y los cuatro idiomas.
