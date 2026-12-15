'use client'

import SiteTypographyPanel from './SiteTypographyPanel'

import { useCallback, useEffect, useRef, useState } from 'react'
import {
  useAllFormFields,
  useDocumentInfo,
  useForm,
  useFormModified,
  useFormProcessing,
  useFormSubmitted,
  useLocale,
} from '@payloadcms/ui'
import type { UIFieldClientComponent } from 'payload'
import { visualChannel } from '@/lib/visual-editor'
import {
  isRecordPanel,
  isRecordTextPath,
  recordClientData,
  recordCollections,
  type RecordKind,
} from '@/lib/record-visual-editor'
import VisualFieldPanel from './VisualFieldPanel'
import ProjectMediaManager from './ProjectMediaManager'
import './why-visual-editor.css'

export function RecordVisualEditor({
  kind,
  readOnly,
}: {
  kind: RecordKind
  readOnly?: boolean
}) {
  const { id } = useDocumentInfo()
  const locale = useLocale()?.code || 'es'
  const { getData, getField, dispatchFields, setModified, disabled } = useForm()
  const [fields] = useAllFormFields()
  const modified = useFormModified(),
    processing = useFormProcessing(),
    submitted = useFormSubmitted()
  const [visual, setVisual] = useState(true),
    [mobile, setMobile] = useState(false),
    [editable, setEditable] = useState(true),
    [ready, setReady] = useState(false),
    [panel, setPanel] = useState<string>()
  const iframe = useRef<HTMLIFrameElement>(null)
  const [typographyOpen, setTypographyOpen] = useState(false)
  const collection = recordCollections[kind]
  const locked = Boolean(readOnly || disabled || processing)
  const label =
    kind === 'service'
      ? 'Servicio'
      : kind === 'project'
        ? 'Trabajo realizado'
        : 'Página de contenido'
  const send = useCallback(() => {
    iframe.current?.contentWindow?.postMessage(
      {
        channel: visualChannel,
        type: 'record-state',
        collection,
        record: { ...recordClientData(kind, getData()), id: Number(id) },
        editable: editable && !locked,
      },
      window.location.origin,
    )
  }, [collection, kind, getData, id, editable, locked])
  const connect = useCallback(() => {
    iframe.current?.contentWindow?.postMessage(
      { channel: visualChannel, type: 'connect' },
      window.location.origin,
    )
    send()
  }, [send])
  useEffect(() => {
    function receive(event: MessageEvent) {
      if (
        event.origin !== window.location.origin ||
        event.source !== iframe.current?.contentWindow ||
        event.data?.channel !== visualChannel
      )
        return
      const message = event.data
      if (message.type === 'ready') {
        setReady(true)
        send()
        return
      }
      if (locked || !editable) return
      if (message.type === 'field' && isRecordPanel(kind, message.path)) {
        setPanel(message.path)
        return
      }
      if (
        message.type !== 'change' ||
        typeof message.value !== 'string' ||
        message.value.length > 12000 ||
        !isRecordTextPath(kind, message.path)
      )
        return
      if (getField(message.path)?.value === message.value) return
      dispatchFields({
        type: 'UPDATE',
        path: message.path,
        value: message.value,
        valid: true,
        errorMessage: undefined,
      })
      setModified(true)
    }
    window.addEventListener('message', receive)
    connect()
    return () => window.removeEventListener('message', receive)
  }, [
    connect,
    dispatchFields,
    editable,
    getData,
    getField,
    kind,
    locked,
    send,
    setModified,
  ])
  useEffect(() => {
    if (ready) send()
  }, [fields, ready, send])
  const invalid = Object.values(fields).some((field) => field.valid === false)
  useEffect(() => {
    if (submitted && invalid) setVisual(false)
  }, [submitted, invalid])
  if (!id)
    return (
      <p className="why-visual-new">
        Completa los datos iniciales y guarda la ficha para abrir su editor
        visual.
      </p>
    )
  return (
    <div className="why-visual-editor" data-active={visual}>
      <div className="why-visual-toolbar">
        <div>
          <strong>Edición visual · {label}</strong>
          <span>
            Idioma: {locale.toUpperCase()} ·{' '}
            {modified ? 'Cambios sin guardar' : 'Sin cambios pendientes'}
          </span>
        </div>
        <div
          className="why-visual-tools"
          aria-label="Opciones del editor visual"
        >
          <button
            type="button"
            aria-pressed={visual}
            onClick={() => setVisual(!visual)}
          >
            {visual ? 'Ver formulario completo' : 'Volver a edición visual'}
          </button>
          {visual && (
            <>
              {kind === 'standard' && !locked && (
                <button type="button" aria-expanded={typographyOpen} onClick={() => setTypographyOpen(!typographyOpen)}>
                  Tipografía del sitio
                </button>
              )}
              <div className="why-visual-viewport" role="group" aria-label="Tamaño de la vista previa">
                <button type="button" aria-pressed={!mobile} onClick={() => setMobile(false)}>
                  Escritorio
                </button>
                <button type="button" aria-pressed={mobile} onClick={() => setMobile(true)}>
                  Móvil
                </button>
              </div>
              <button
                type="button"
                aria-pressed={!editable}
                onClick={() => setEditable(!editable)}
              >
                {editable ? 'Ver sin marcas' : 'Activar edición'}
              </button>
            </>
          )}
        </div>
      </div>
      {visual && (
        <>
          <p className="why-visual-help">
            Haz clic en los textos para escribir. Los controles junto a las
            fotos y relaciones abren su edición. Utiliza{' '}
            <strong>Guardar borrador</strong> o{' '}
            <strong>Publicar cambios</strong> arriba.
          </p>
          {panel &&
            (kind === 'project' &&
            (panel === 'gallery' || panel === 'externalMedia') ? (
              <ProjectMediaManager
                section={panel}
                readOnly={locked}
                onClose={() => setPanel(undefined)}
              />
            ) : (
              <VisualFieldPanel
                collection={collection}
                path={panel}
                readOnly={locked}
                onClose={() => setPanel(undefined)}
              />
            ))}
          {!ready && (
            <p className="why-visual-loading" role="status">
              Cargando la ficha editable…
            </p>
          )}
          <div className="why-visual-workspace">
            {kind === 'standard' && typographyOpen && !locked && (
              <SiteTypographyPanel iframe={iframe} onClose={() => setTypographyOpen(false)} />
            )}
            <div className="why-visual-canvas" data-mobile={mobile}>
              <iframe
                ref={iframe}
                key={`${kind}-${id}-${locale}`}
                title={`${label} editable`}
                src={`/${locale}/editor/${kind}/${id}`}
                onLoad={() => {
                  setReady(false)
                  connect()
                }}
                referrerPolicy="same-origin"
              />
            </div>
          </div>
          <p className="why-visual-footnote">
            {kind === 'project'
              ? 'Esta ficha muestra el mismo bloque que aparece en Trabajos realizados. Asocia los servicios que correspondan y elige si quieres destacar el trabajo en Inicio.'
              : kind === 'service'
                ? 'El título, el resumen y la foto de portada se comparten con el catálogo e Inicio. Puedes cambiar la categoría desde esta vista.'
                : 'El contenido con formato se edita sin perder sus títulos, listas o enlaces.'}{' '}
            Las opciones de visibilidad y buscadores permanecen en Ver
            formulario completo.
          </p>
        </>
      )}
    </div>
  )
}
export const ServiceVisualEditor: UIFieldClientComponent = (props) => (
  <RecordVisualEditor kind="service" readOnly={Boolean(props.readOnly)} />
)
export const ProjectVisualEditor: UIFieldClientComponent = (props) => (
  <RecordVisualEditor kind="project" readOnly={Boolean(props.readOnly)} />
)
