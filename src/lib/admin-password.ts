export const resetPasswordRequirements =
  'Usa al menos 8 caracteres, una mayúscula, un número y un carácter especial.'

export const firstUserPasswordRequirements =
  'Usa al menos 5 caracteres, con una mayúscula, un número y un carácter especial.'

export function meetsResetPasswordRequirements(value: unknown): boolean {
  return meetsPasswordRequirements(value, 8)
}

export function meetsFirstUserPasswordRequirements(value: unknown): boolean {
  return meetsPasswordRequirements(value, 5)
}

function meetsPasswordRequirements(value: unknown, minimumLength: number): boolean {
  return typeof value === 'string' &&
    [...value].length >= minimumLength &&
    /\p{Lu}/u.test(value) &&
    /\p{Nd}/u.test(value) &&
    /[\p{P}\p{S}]/u.test(value)
}
