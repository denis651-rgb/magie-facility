function getOrigin(value: string | undefined): string | undefined {
  if (!value) return
  const url = new URL(value)
  if ((url.protocol !== 'https:' && url.protocol !== 'http:') || url.username || url.password) {
    throw new Error('La URL pública de MAGIE debe ser una URL HTTP o HTTPS sin credenciales.')
  }
  return url.origin
}

const amplifyOrigin = getOrigin(process.env.AMPLIFY_APP_URL)
export const serverOrigin = getOrigin(process.env.NEXT_PUBLIC_SERVER_URL) ?? amplifyOrigin
export const secureAdminCookies = serverOrigin?.startsWith('https://') ?? process.env.NODE_ENV === 'production'

const loopback = (serverOrigin ?? 'http://localhost:3000').match(/^http:\/\/(?:localhost|127\.0\.0\.1)(:\d+)?$/)
const origins = [serverOrigin, amplifyOrigin].filter((origin): origin is string => Boolean(origin))
if (loopback && (process.env.NODE_ENV !== 'production' || !serverOrigin)) {
  origins.push(`http://localhost${loopback[1] ?? ''}`, `http://127.0.0.1${loopback[1] ?? ''}`)
}
export const trustedAdminOrigins = [...new Set(origins)]
