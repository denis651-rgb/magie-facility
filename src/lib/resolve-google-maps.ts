import {googleMapsLink, mapLocationFromLink, type MapLocation} from './google-maps';

const cache = new Map<string, {expires: number; location: MapLocation}>();
export async function resolveGoogleMapsLink(value: string, request: typeof fetch = fetch): Promise<MapLocation> {
  let url = googleMapsLink(value);
  const direct = mapLocationFromLink(url.href);
  if (direct) return direct;
  const stored = cache.get(url.href);
  if (request === fetch && stored && stored.expires > Date.now()) return stored.location;
  const original = url.href;
  const signal = AbortSignal.timeout(8000);
  try {
    for (let redirect = 0; redirect < 5; redirect++) {
      // Every redirect is checked before making another request. Never fetch a pasted arbitrary host.
      const response = await request(url.href, {redirect: 'manual', signal, headers: {'Accept': 'text/html'}});
      await response.body?.cancel();
      const next = response.headers.get('location');
      if (![301, 302, 303, 307, 308].includes(response.status) || !next) break;
      url = googleMapsLink(new URL(next, url).href);
      const location = mapLocationFromLink(url.href);
      if (location) {
        if (request === fetch) {
          if (cache.size >= 50) cache.delete(cache.keys().next().value!);
          cache.set(original, {expires: Date.now() + 300000, location});
        }
        return location;
      }
    }
  } catch (error) {
    if (error instanceof Error && /enlace/.test(error.message)) throw error;
    throw new Error('No pudimos abrir el enlace. Revisa tu conexión y vuelve a intentarlo.');
  }
  throw new Error('No encontramos un lugar en ese enlace. Ábrelo en Google Maps, selecciona el lugar y copia la dirección completa de la barra del navegador.');
}
