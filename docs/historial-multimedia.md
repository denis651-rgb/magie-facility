# Historial y archivos multimedia

Cada página, servicio y trabajo conserva como máximo tres versiones en total, incluyendo la publicación actual y el borrador vigente si existe. Las plazas restantes se destinan a las publicaciones anteriores más recientes. El límite se aplica al guardar. La migración `20261223_023000_limit_editorial_versions` aplica el límite al historial existente y el comando `history:prune` permite volver a comprobarlo.

## Actualizar una base local

Integra los cambios de `prueba-dev` en tu rama y usa el `.env.local` de tu instalación. Con PostgreSQL iniciado, aplica las migraciones y consulta cuántas versiones se retirarían.

```powershell
npm run payload -- migrate
npm run history:prune
```

Verifica que el nombre de la base que muestra el comando sea el de tu instalación. Después de respaldar PostgreSQL y sus archivos multimedia, ejecuta el recorte con esta opción.

```powershell
npm run history:prune -- --apply
```

El comando actúa sobre las fichas de tu base y conserva su contenido publicado. Se puede repetir y solo retira las versiones que exceden el límite. Para esta actualización basta aplicar la migración y el recorte. [Instrucciones de respaldo](despliegue-vps.md)

## Reemplazar archivos

Selecciona el nuevo archivo en la página o ficha que lo usa. Un mismo archivo puede usarse en varias fichas y versiones. **Conservar en la biblioteca** reserva una foto o un video para reutilizarlo más adelante.

El servidor revisa cada 15 minutos los archivos que pueden retirarse. Deben pasar al menos 48 horas desde que quedan sin referencias en el sitio, los borradores y el historial conservado. El recorte usa la base de datos y deja que esta tarea gestione el borrado físico de acuerdo con `MEDIA_STORAGE_PATH`.

En Amplify la ejecución automática está desactivada. Para una pasada manual está disponible `npm run media:cleanup`.
