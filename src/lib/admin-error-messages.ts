import { en } from "@payloadcms/translations/languages/en";
import { es } from "@payloadcms/translations/languages/es";

const common: Record<string, string> = {
  "something went wrong": "Ocurrió un error. Vuelve a intentarlo.",
  "an unknown error occurred": "Ocurrió un error desconocido. Vuelve a intentarlo.",
  "there was an error initializing payload": "No se pudo iniciar el administrador.",
  "internal server error": "Ocurrió un error interno. Vuelve a intentarlo.",
  "failed to fetch": "No se pudo establecer conexión con el servidor. Vuelve a intentarlo.",
  "network error": "No se pudo establecer conexión con el servidor.",
  "network request failed": "No se pudo establecer conexión con el servidor.",
  "load failed": "No se pudo cargar la información.",
  "bad request": "La solicitud no es válida.",
  "unauthorized": "Debes iniciar sesión para realizar esta acción.",
  "forbidden": "No tienes permiso para realizar esta acción.",
  "not found": "No se encontró el recurso solicitado.",
  "conflict": "No se pudo completar la operación debido a un conflicto.",
  "too many requests": "Demasiadas solicitudes. Espera un momento y vuelve a intentarlo.",
  "payload too large": "El archivo supera el tamaño permitido.",
  "request entity too large": "El archivo supera el tamaño permitido.",
  "unsupported media type": "El formato del archivo no es compatible.",
  "service unavailable": "El servicio no está disponible temporalmente.",
  "bad gateway": "El servidor no está disponible temporalmente.",
  "gateway timeout": "El servidor tardó demasiado en responder.",
  "validation failed": "Revisa los campos incorrectos.",
  "email is required": "El correo electrónico es obligatorio.",
  "password is required": "La contraseña es obligatoria.",
  "invalid email": "Introduce un correo electrónico válido.",
  "file is required": "Selecciona un archivo.",
};

const escapePattern = (value: string) => value.replace(/[.*+?^$${}()|[\]\\]/g, "\\$&");
const exactTranslations = new Map<string, string>();
const templates: { pattern: RegExp; spanish: string; keys: string[] }[] = [];

for (const namespace of ["error", "validation", "authentication", "fields"] as const) {
  const english = en.translations[namespace] as Record<string, unknown>;
  const spanish = es.translations[namespace] as Record<string, unknown>;
  for (const [key, source] of Object.entries(english)) {
    const replacement = spanish[key];
    if (typeof source !== "string" || typeof replacement !== "string" || source === replacement) continue;
    if (!source.includes("{{")) {
      exactTranslations.set(source.trim().toLowerCase().replace(/[.!]$/, ""), replacement);
      continue;
    }
    // Retain any interpolated field name, size, or numerical limit from Payload.
    const keys: string[] = [];
    const pattern = source.split(/(\{\{[^}]+\}\})/g).map(part => {
      if (!part.startsWith("{{")) return escapePattern(part);
      keys.push(part.slice(2, -2).trim());
      return "(.+?)";
    }).join("");
    templates.push({ pattern: new RegExp(`^${pattern}$`, "i"), spanish: replacement, keys });
  }
}

export function spanishAdminError(message: string): string {
  const trimmed = message.trim();
  const key = trimmed.toLowerCase().replace(/[.!]$/, "");
  const direct = common[key] || exactTranslations.get(key);
  if (direct) return direct;
  // ValidationError appends field labels after the translated summary.
  for (const prefix of [en.translations.error.followingFieldsInvalid_one, en.translations.error.followingFieldsInvalid_other]) {
    if (trimmed.toLowerCase().startsWith(prefix.toLowerCase())) {
      const label = exactTranslations.get(prefix.toLowerCase()) || "Revisa los campos incorrectos:";
      return label + trimmed.slice(prefix.length);
    }
  }
  if (trimmed.length < 1000) {
    for (const template of templates) {
      const match = template.pattern.exec(trimmed);
      if (!match) continue;
      return template.spanish.replace(/\{\{([^}]+)\}\}/g, (token, name: string) => {
        const index = template.keys.indexOf(name.trim());
        return index < 0 ? token : match[index + 1];
      });
    }
  }
  return message;
}
