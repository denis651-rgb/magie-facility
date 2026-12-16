export const resetPasswordRequirements =
  'Usa al menos 8 caracteres, una mayúscula, un número y un carácter especial.'

export function meetsResetPasswordRequirements(value: unknown): boolean {
  return typeof value === 'string' &&
    [...value].length >= 8 &&
    /\p{Lu}/u.test(value) &&
    /\p{Nd}/u.test(value) &&
    /[\p{P}\p{S}]/u.test(value)
}
