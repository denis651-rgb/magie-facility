const minLength = 10
const maxLength = 128

export const adminPasswordRequirements =
  `Usa una contraseña de ${minLength} a ${maxLength} caracteres.`

export function meetsAdminPasswordRequirements(value: unknown): boolean {
  if (typeof value !== 'string' || value.length > maxLength * 2 || !value.trim()) return false
  const length = [...value].length
  return length >= minLength && length <= maxLength
}
