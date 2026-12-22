# Matriz de permisos

| Acción | Administrador | Visitante |
|---|---|---|
| Consultar contenido publicado | Sí | Sí |
| Crear, editar y revisar borradores | Sí | No |
| Publicar y despublicar | Sí | No |
| Subir fotos y flyers y añadir enlaces de video | Sí | No |
| Editar datos empresariales y navegación | Sí | No |
| Administrar cuentas administrativas | Sí | No |

Administrador es el único rol privado en V1. Payload aplica la autorización en el servidor, tanto en el panel como en la API.

- El visitante puede leer categorías activas y versiones publicadas de servicios, trabajos y páginas. Las revisiones y el historial requieren una cuenta administrativa activa.
- Las cuentas, la biblioteca multimedia y los ajustes globales requieren una cuenta administrativa activa. El sitio público expondrá únicamente los datos y archivos que sus páginas necesiten.
- Desactivar una cuenta elimina sus sesiones. Volver a activarla requiere un nuevo inicio de sesión. El panel protege al último administrador activo frente a desactivaciones y eliminaciones.

## Inicio de sesión

Tras cinco intentos fallidos se bloquea la cuenta durante 15 minutos. Los tokens nuevos vencen en una hora y la cookie usa `HttpOnly` y `SameSite=Lax`. En el VPS, configura `NEXT_PUBLIC_SERVER_URL` con la URL pública `https://` para activar también la marca `Secure`.

El alta, el cambio y la recuperación de contraseña requieren de 8 a 12 caracteres, con mayúscula, minúscula, número y símbolo especial. El panel limita las solicitudes de recuperación a una por cuenta cada minuto. Revisa con el titular la rotación de las contraseñas débiles que ya estén en uso.

La URL pública del sitio y la URL de Amplify registrada en el proyecto delimitan los orígenes admitidos para las cookies administrativas. En producción se exige un `PAYLOAD_SECRET` aleatorio de al menos 32 caracteres. En desarrollo puedes acceder mediante `localhost` o `127.0.0.1` si el entorno está configurado para una de esas direcciones.
