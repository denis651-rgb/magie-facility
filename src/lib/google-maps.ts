const mapHosts = new Set(['google.com', 'google.ch', 'google.de', 'google.fr', 'google.it', 'google.es', 'google.co.uk', 'google.com.bo']);
export type MapLocation = { query: string; url: string; label: string };
export type MapAddressMode = 'address' | 'map-only';
export const mapAddressReviewKey = (mode: MapAddressMode, url: string) => `${mode}:${url.trim()}`;
export const showsCompanyAddress = (company: {googleMapsAddressMode?: string | null}) => company.googleMapsAddressMode !== 'map-only';

export function googleMapsLink(value: unknown): URL {
  if (typeof value !== 'string' || value.trim().length > 2048) throw new Error('Pega un enlace de Google Maps válido.');
  let url: URL;
  try { url = new URL(value.trim()); } catch { throw new Error('Pega el enlace completo que copiaste de Google Maps.'); }
  if (url.protocol !== 'https:' || url.username || url.password || url.port) throw new Error('El enlace debe ser de Google Maps y comenzar con https://.');
  const host = url.hostname.replace(/^(www\.|maps\.)/, '');
  const short = url.hostname === 'maps.app.goo.gl' || (url.hostname === 'goo.gl' && url.pathname.startsWith('/maps/'));
  const map = mapHosts.has(host) && (url.pathname === '/maps' || url.pathname.startsWith('/maps/') || url.hostname.startsWith('maps.'));
  if (!short && !map) throw new Error('Este enlace no es de Google Maps. Abre el lugar y utiliza Compartir → Copiar enlace.');
  return url;
}

function coordinates(lat: string, lng: string): string | undefined {
  const latitude = Number(lat), longitude = Number(lng);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || Math.abs(latitude) > 90 || Math.abs(longitude) > 180) return;
  return `${latitude},${longitude}`;
}

export function mapLocationFromLink(value: string): MapLocation | undefined {
  const url = googleMapsLink(value);
  let decoded: string;
  try { decoded = decodeURIComponent(url.href); } catch { throw new Error('El enlace está incompleto. Vuelve a copiarlo desde Google Maps.'); }
  const pin = decoded.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/);
  const searched = url.searchParams.get('query') || url.searchParams.get('q');
  let query = pin ? coordinates(pin[1], pin[2]) : undefined;
  const cid = url.searchParams.get('cid');
  const place = decoded.match(/!1s0x[a-f0-9]+:0x([a-f0-9]+)/i);
  if (!query && cid && /^\d{1,21}$/.test(cid)) query = `cid:${cid}`;
  if (!query && place) query = `cid:${BigInt(`0x${place[1]}`).toString()}`;
  if (!query && searched && searched.length <= 512 && !/[\u0000-\u001f]/.test(searched)) {
    const point = searched.trim().match(/^(?:loc:)?(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/);
    if (point) query = coordinates(point[1], point[2]);
    else if (!/^https?:/i.test(searched) && searched.trim()) query = searched.trim();
  }
  if (!query) return;
  const name = url.pathname.match(/\/place\/([^/]+)/)?.[1];
  const label = name ? name.replaceAll('+', ' ') : query.startsWith('cid:') ? 'Lugar seleccionado en Google Maps' : query;
  const target = query.startsWith('cid:')
    ? `https://www.google.com/maps?cid=${query.slice(4)}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
  return {query, url: target, label};
}

export function mapEmbedURL(query: string, locale = 'es'): string {
  const params = new URLSearchParams({hl: locale, z: '16', output: 'embed'});
  if (/^cid:\d{1,21}$/.test(query)) params.set('cid', query.slice(4));
  else params.set('q', query);
  return `https://maps.google.com/maps?${params}`;
}
