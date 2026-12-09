import {ValidationError, type GlobalBeforeValidateHook} from 'payload';
import {resolveGoogleMapsLink} from '../lib/resolve-google-maps';
import {mapAddressReviewKey, type MapAddressMode} from '../lib/google-maps';

export const companyGoogleMaps: GlobalBeforeValidateHook = async ({data, originalDoc}) => {
  if (!data) return data;
  const input = data.googleMapsUrl;
  const previousMode: MapAddressMode = originalDoc?.googleMapsAddressMode === 'map-only' ? 'map-only' : 'address';
  const mode = data.googleMapsAddressMode ?? previousMode;
  if (mode !== 'address' && mode !== 'map-only') throw new ValidationError({errors: [{path: 'googleMapsUrl', message: 'Elige si deseas mostrar la dirección o solo el mapa.'}]});
  const previousURL = originalDoc?.googleMapsUrl?.trim() || '';
  const nextURL = typeof input === 'string' ? input.trim() : input === undefined ? previousURL : '';
  const reviewKey = mapAddressReviewKey(mode, nextURL);
  const requiresReview = (Boolean(nextURL) && nextURL !== previousURL) || (previousMode === 'map-only' && mode === 'address');
  if (requiresReview && data.googleMapsAddressReviewedFor !== reviewKey) {
    throw new ValidationError({errors: [{path: 'googleMapsUrl', message: mode === 'address' ? 'Cambiaste de ubicación o de opción. Revisa la dirección escrita y pulsa Confirmar dirección antes de guardar.' : 'Cambiaste de ubicación. Selecciona Mostrar solo el mapa para confirmar esta opción antes de guardar.'}]});
  }
  if (requiresReview && mode === 'address' && !String(data.address ?? originalDoc?.address ?? '').trim() && !String(data.city ?? originalDoc?.city ?? '').trim()) {
    throw new ValidationError({errors: [{path: 'googleMapsUrl', message: 'Escribe al menos una dirección o ciudad para mostrarla, o elige Mostrar solo el mapa.'}]});
  }
  data.googleMapsAddressMode = mode;
  data.googleMapsAddressReviewedFor = reviewKey;
  // Derived fields cannot be overridden through a partial API update.
  data.googleMapsQuery = originalDoc?.googleMapsQuery || null;
  data.googleMapsResolvedUrl = originalDoc?.googleMapsResolvedUrl || null;
  if (input === undefined) return data;
  if (input === null || (typeof input === 'string' && !input.trim())) {
    data.googleMapsUrl = null; data.googleMapsQuery = null; data.googleMapsResolvedUrl = null;
    return data;
  }
  if (input === originalDoc?.googleMapsUrl && originalDoc?.googleMapsQuery && originalDoc?.googleMapsResolvedUrl) return data;
  try {
    if (typeof input !== 'string') throw new Error('Pega un enlace de Google Maps válido.');
    const location = await resolveGoogleMapsLink(input);
    data.googleMapsUrl = input.trim();
    data.googleMapsQuery = location.query;
    data.googleMapsResolvedUrl = location.url;
    return data;
  } catch (error) {
    throw new ValidationError({errors: [{path: 'googleMapsUrl', message: error instanceof Error ? error.message : 'No pudimos leer el enlace de Google Maps.'}]});
  }
};
