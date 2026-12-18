# Integración local del equipo — 1 de diciembre de 2026

Se integró `origin/main` en `por-que-elegirnos`, hasta el commit remoto `4402a57`. Contiene los avances de DENIS y Misael incluidos en las PR #2 y #3. No se hizo push ni despliegue.

## Conservación del trabajo

Antes de integrar se guardó el trabajo local en el commit `8295509`. PostgreSQL se respaldó en `.local/integration-20261201/database.dump`, archivo privado y excluido de Git. Se conservaron la cuenta administradora, los datos de empresa, la dirección, las páginas Contacto y ¿Por qué elegirnos?, sus cuatro idiomas y la fotografía local. No se sustituyó `.env.local`.

El servidor utiliza el Node aislado del proyecto. El puerto PostgreSQL de esta laptop sigue siendo 55432. Compose admite ahora `POSTGRES_PORT` y conserva 5433 como valor predeterminado del equipo; en `.env.local` se añadió únicamente `POSTGRES_PORT=55432`.

## Código y conflictos

Se resolvieron ocho archivos en conflicto: ruta de secciones, ruta de páginas, layout público, colección Pages, AboutPage, public-pages, registro de migraciones y tipos generados. Se combinaron los diseños Servicios/Trabajos del equipo con Contacto/¿Por qué elegirnos? y se regeneraron tipos e import map.

Se mantuvo un solo botón flotante de WhatsApp, se evitó duplicar el footer en nuestras páginas y se enlazó la ruta corta de ¿Por qué elegirnos? utilizada por Inicio con la página existente. El importador de trabajos se ajustó para no lanzar consultas simultáneas en una misma transacción PostgreSQL.

## Base y contenido

Se aplicaron seis migraciones pendientes del equipo: services_page_fields, services_hero, public_navigation_why, services_page_template, sync_category_slugs y projects_page_design. La integración añade una instantánea combinada del esquema, sin repetir el DDL ya aplicado por las migraciones de ambas ramas.

Se corrigió una dependencia histórica: el alta inicial de Servicios utilizaba la configuración actual de Payload antes de que existieran todos sus campos. Ahora esa alta usa SQL limitado a los campos necesarios. La copia histórica de Contacto asegura previamente el esquema idempotente de Trabajos que necesita la configuración actual.

Comandos ejecutados con `.local/npm.ps1`:

```powershell
run generate:types
run generate:importmap
run payload -- migrate
run pages:import
run catalog:import
run projects:import
run payload -- run scripts/link-imported-pages.ts
run typecheck
run build
```

El resultado es: seis páginas publicadas (Inicio, Servicios, Nuestra Empresa, Trabajos, Contacto y ¿Por qué elegirnos?), tres categorías, dos fichas de servicios, cinco trabajos y seis registros multimedia. Los cinco archivos de proyectos se importaron desde el respaldo multimedia de trabajos, además de conservar la imagen local. El repositorio también incluye imágenes estáticas y un video publicitario.

Los importadores no incluyen asignaciones de navegación. Se añadió `scripts/link-imported-pages.ts` para enlazar Inicio y el menú conservando las entradas existentes. Se puede repetir después de las importaciones.

## Verificaciones

- Compilación Next.js y TypeScript correctos.
- Tres pruebas de formulario de contacto correctas, sin envíos externos.
- Integración de Contacto: contenido conservado en cuatro idiomas y acceso público comprobado.
- Integración de ¿Por qué elegirnos?: borradores privados, publicación, edición, versiones y traducciones independientes correctos.
- Los tres importadores se repitieron y reportaron «Sin cambios», sin duplicados.
- Migraciones anteriores a la instantánea combinada verificadas desde cero en una base temporal separada, eliminada al finalizar.
- Rutas principales y administrador con HTTP 200. Acceso real al administrador y lista de seis páginas comprobados.
- Revisión en navegador de las seis páginas: un solo WhatsApp flotante, un solo footer y ninguna imagen cargada rota detectada en esa revisión.
- Revisión a 390 píxeles: las seis páginas sin desbordamiento horizontal.

## Límites y pendientes

Se reprodujo lo que está incluido en el código y las exportaciones del repositorio. No se puede certificar igualdad exacta con las laptops de los compañeros sin comparar sus bases y archivos originales. Las imágenes principales de Inicio, Servicios, Nosotros y Trabajos no vienen asignadas en los JSON; se usan los recursos o estados de ausencia previstos en sus componentes. Los globales de empresa y configuración no se importan con estos scripts: se conservaron los locales.

El contenido importado incluye testimonios, garantías, certificaciones/coberturas y plazos de respuesta que no se han contrastado con la empresa. Requieren revisión editorial antes de publicar. La advertencia de Payload por falta de adaptador de correo sigue vigente: no se configuró SMTP ni se probaron envíos automáticos. Las verificaciones de WhatsApp no enviaron mensajes.

Las dependencias mantienen las versiones declaradas por el equipo; esta integración no constituye una auditoría de seguridad.

## Acceso local

- Web: http://localhost:3000/es
- Administrador: http://localhost:3000/admin
- Servicios: http://localhost:3000/es/paginas/servicios
- Nuestra Empresa: http://localhost:3000/es/paginas/sobre-nosotros
- Trabajos: http://localhost:3000/es/paginas/trabajos
- Contacto: http://localhost:3000/es/contacto
- ¿Por qué elegirnos?: http://localhost:3000/es/paginas/por-que-elegirnos
