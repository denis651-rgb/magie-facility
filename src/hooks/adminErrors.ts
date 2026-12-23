import type { Config } from "payload";
import { spanishAdminError } from "../lib/admin-error-messages";

type AfterErrorHook = NonNullable<NonNullable<Config["hooks"]>["afterError"]>[number];

export const translateAdminErrors: AfterErrorHook = ({ collection, error, req, result }) => {
  if (!result) return;
  const errors = result.errors?.map(entry => {
    const message = entry.message ? spanishAdminError(entry.message) : undefined;
    const existing = entry.data?.errors;
    if (Array.isArray(existing)) {
      return {
        ...entry,
        message,
        data: {
          ...entry.data,
          errors: existing.map(field => typeof field?.message === "string"
            ? { ...field, message: spanishAdminError(field.message) } : field),
        },
      };
    }

    // Credentials are checked as a pair, without telling an unauthenticated user
    // which part is incorrect. Keep the lock countdown and its response unchanged.
    if (error.name === "AuthenticationError" && req.pathname?.endsWith("/users/login")
      && !("lockRemainingMs" in result) && message) {
      return { ...entry, message, data: { ...entry.data, errors: [
        { path: "email", message }, { path: "password", message },
      ] } };
    }
    const status = "status" in error ? Number(error.status) : undefined;
    const fileError = ["MissingFile", "FileUploadError"].includes(error.name)
      || (req.file && (status === 400 || status === 409 || status === 413 || status === 415 || status === 422));
    if (collection?.upload && fileError && message) {
      return { ...entry, message, data: { ...entry.data, errors: [{ path: "file", message }] } };
    }
    return { ...entry, message };
  });
  return { response: { ...result, errors } };
};
