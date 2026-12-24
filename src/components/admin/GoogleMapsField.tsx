'use client';

import {useEffect, useRef, useState, type ChangeEvent} from 'react';
import {TextInput, useField, useFormFields} from '@payloadcms/ui';
import type {TextFieldClientComponent} from 'payload';
import {ExternalLink, MapPin} from 'lucide-react';
import {mapEmbedURL, mapAddressReviewKey, type MapAddressMode, type MapLocation} from '@/lib/google-maps';
import './google-maps-field.scss';

const GoogleMapsField: TextFieldClientComponent = ({path, readOnly}) => {
  const {value, initialValue, setValue, disabled, showError, errorMessage} = useField<string>({path});
  const savedQuery = useFormFields(([fields]) => fields.googleMapsQuery?.value) as string | undefined;
  const savedURL = useFormFields(([fields]) => fields.googleMapsResolvedUrl?.value) as string | undefined;
  const {value: modeValue, initialValue: initialMode, setValue: setMode} = useField<MapAddressMode>({path: 'googleMapsAddressMode'});
  const {value: reviewedFor, setValue: setReviewedFor} = useField<string | null>({path: 'googleMapsAddressReviewedFor'});
  const address = useFormFields(([fields]) => ['address','postalCode','city','country'].map(key => fields[key]?.value).filter(Boolean).join(', '));
  const hasAddress = useFormFields(([fields]) => Boolean(String(fields.address?.value || '').trim() || String(fields.city?.value || '').trim()));
  const [checked, setChecked] = useState<{source: string; location: MapLocation}>();
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState('');
  const request = useRef<AbortController | null>(null);
  useEffect(() => () => request.current?.abort(), []);
  const selected = checked?.source === value ? checked.location : value === initialValue && savedQuery && savedURL ? {query: savedQuery, url: savedURL, label: 'Ubicación guardada'} : undefined;
  const locked = Boolean(readOnly || disabled);
  const message = error || (showError ? errorMessage : undefined);
  const pending = value !== initialValue;
  const mode: MapAddressMode = modeValue === 'map-only' ? 'map-only' : 'address';
  const changedPlace = Boolean(value?.trim()) && value?.trim() !== (initialValue?.trim() || '');
  const requiresReview = changedPlace || (initialMode === 'map-only' && mode === 'address');
  const reviewKey = mapAddressReviewKey(mode, value || '');
  const needsReview = requiresReview && reviewedFor !== reviewKey;

  async function checkLocation() {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    const source = value || '';
    setChecking(true); setError('');
    try {
      const response = await fetch('/api/globals/company-settings/resolve-map', {method: 'POST', credentials: 'same-origin', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({url: source}), signal: controller.signal});
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'No pudimos comprobar la ubicación.');
      if (!controller.signal.aborted) setChecked({source, location: result});
    } catch (failure) {
      if (!controller.signal.aborted) {setChecked(undefined); setError(failure instanceof Error ? failure.message : 'Vuelve a intentar la comprobación.');}
    } finally {if (!controller.signal.aborted) setChecking(false);}
  }

  return <section className="company-map-field" aria-labelledby={`${path}-heading`}>
    <div className="company-map-field__heading">
      <h3 id={`${path}-heading`}><MapPin size={20} aria-hidden="true"/> Ubicación en Google Maps</h3>
      <a className="company-map-field__open" href="https://www.google.com/maps" target="_blank" rel="noopener noreferrer">Abrir Google Maps <ExternalLink size={16} aria-hidden="true"/><span className="company-map-field__sr"> (abre en otra pestaña)</span></a>
    </div>
    <p className="company-map-field__guide">Busca y selecciona el lugar en Google Maps. Pulsa <strong>Compartir → Copiar enlace</strong>, pégalo aquí y guarda los cambios.</p>
    <div className="company-map-field__input">
      <TextInput path={path} label="Enlace del lugar" value={value || ''} placeholder="https://maps.app.goo.gl/…" readOnly={locked} showError={Boolean(message)} Error={message ? <p role="alert" data-admin-field-error className="company-map-field__error">{message}</p> : undefined} onChange={(event: ChangeEvent<HTMLInputElement>) => {
        request.current?.abort(); setChecking(false); setError(''); setChecked(undefined); setReviewedFor(null); setValue(event.target.value);
      }}/>
      <button className="company-map-field__check" type="button" disabled={locked || !value?.trim() || checking} onClick={checkLocation}>{checking ? 'Comprobando…' : 'Comprobar ubicación'}</button>
    </div>

    {checking && <p role="status">Estamos leyendo el lugar que compartiste…</p>}
    {selected ? <div className="company-map-field__preview">
      <iframe key={selected.query} title="Vista previa de la ubicación de la empresa" src={mapEmbedURL(selected.query)} loading="lazy" referrerPolicy="no-referrer-when-downgrade"/>
      <div><p role="status"><strong>{pending ? 'Vista previa lista.' : 'Ubicación guardada.'}</strong> {pending && (needsReview ? 'Confirma la opción de dirección antes de guardar.' : 'Pulsa Guardar arriba para aplicarla en Contacto.')}</p><a href={selected.url} target="_blank" rel="noopener noreferrer">Ver el lugar en Google Maps <ExternalLink size={14} aria-hidden="true"/></a></div>
    </div> : <p className="company-map-field__hint">{value?.trim() ? 'Puedes comprobar el lugar antes de guardar. Si el enlace no es válido, te indicaremos cómo corregirlo.' : 'Sin enlace se utiliza la dirección escrita más abajo.'}</p>}
    <fieldset className="company-map-field__visibility" disabled={locked}>
      <legend>¿Cómo quieres mostrar la ubicación?</legend>
      <label><input type="radio" name={`${path}-visibility`} value="address" checked={mode === 'address'} onChange={() => {setMode('address'); setReviewedFor(null);}}/><span><strong>Mostrar dirección</strong><small>Muestra el texto escrito más abajo en Contacto y en el pie de página.</small></span></label>
      <label><input type="radio" name={`${path}-visibility`} value="map-only" checked={mode === 'map-only'} onChange={() => setMode('map-only')} onClick={() => {setMode('map-only'); setReviewedFor(mapAddressReviewKey('map-only', value || ''));}}/><span><strong>Mostrar solo el mapa</strong><small>Oculta la dirección escrita en la web. Los datos se conservan para editarlos después.</small></span></label>
    </fieldset>
    {needsReview && <div className="company-map-field__review" role="status"><strong>Revisa la ubicación antes de guardar.</strong><p>{mode === 'address' ? 'Corrige la dirección, código postal, ciudad y país de abajo si es necesario. Después confirma que corresponden al lugar seleccionado.' : 'Selecciona Mostrar solo el mapa para confirmar que no deseas publicar la dirección escrita.'}</p>{mode === 'address' && <><p className="company-map-field__address">{address || 'Aún no hay una dirección escrita.'}</p><button type="button" className="company-map-field__check" disabled={locked || !hasAddress} onClick={() => setReviewedFor(reviewKey)}>Confirmar dirección</button>{!hasAddress && <p>Escribe una dirección o ciudad, o elige mostrar solo el mapa.</p>}</>}</div>}
    {requiresReview && !needsReview && <p role="status" className="company-map-field__hint">Opción confirmada. Pulsa Guardar para actualizar el mapa y su presentación juntos.</p>}
    <p className="company-map-field__hint">El punto depende del enlace de Google Maps. Corregir la dirección escrita no mueve ese punto. Hasta guardar los cambios, la web mantiene la ubicación anterior.</p>
  </section>;
};
export default GoogleMapsField;
