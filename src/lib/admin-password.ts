export const adminPasswordRequirements =
  'Usa una contraseña o frase de entre 15 y 128 caracteres.'

export function meetsAdminPasswordRequirements(value: unknown): boolean {
  if (typeof value !== 'string' || value.length > 256 || !value.trim()) return false
  const length = [...value].length
  return length >= 15 && length <= 128
}
