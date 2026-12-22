export const adminPasswordRequirements =
  'Usa entre 8 y 12 caracteres, con una mayúscula, una minúscula, un número y un símbolo especial.'

export function meetsAdminPasswordRequirements(value: unknown): boolean {
  if (typeof value !== 'string' || value.length > 24) return false
  const length = [...value].length
  return length >= 8 && length <= 12 &&
    /\p{Lu}/u.test(value) && /\p{Ll}/u.test(value) && /\p{Nd}/u.test(value) && /[\p{P}\p{S}]/u.test(value)
}
