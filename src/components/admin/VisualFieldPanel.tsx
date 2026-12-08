'use client'

import { useEffect, useRef } from 'react'
import {
  RenderFields,
  useConfig,
  useDocumentInfo,
  useField,
} from '@payloadcms/ui'
import { RenderLexical } from '@payloadcms/richtext-lexical/client'
import type { ClientField, CollectionSlug } from 'payload'
import type { DefaultTypedEditorState } from '@payloadcms/richtext-lexical'
import { getFieldPaths } from 'payload/shared'

type LocatedField = {
  field: ClientField
  schemaPath: string
  parentSchemaPath: string
  parentPath: string
  parentIndexPath: string
}
function findField(
  fields: ClientField[],
  target: string,
  parentSchemaPath: string,
  parentPath = '',
  parentIndexPath = '',
): LocatedField | undefined {
  for (const [index, field] of fields.entries()) {
    const { path, schemaPath, indexPath } = getFieldPaths({
      field,
      index,
      parentPath,
      parentSchemaPath,
      parentIndexPath,
    })
    if ('name' in field && path === target)
      return {
        field,
        schemaPath,
        parentSchemaPath,
        parentPath,
        parentIndexPath,
      }
    if (field.type === 'array' && target.startsWith(`${path}.`)) {
      const row = target.slice(path.length + 1).split('.')[0]
      if (/^(0|[1-9]\d*)$/.test(row)) {
        const found = findField(
          field.fields,
          target,
          schemaPath,
          `${path}.${row}`,
        )
        if (found) return found
      }
    } else if ('fields' in field) {
      const found = findField(field.fields, target, schemaPath, path, indexPath)
      if (found) return found
    }
    if (field.type === 'tabs') {
      const tabs = field.tabs.map((tab) => ({
        ...tab,
        type: 'tab' as const,
      })) as unknown as ClientField[]
      const found = findField(tabs, target, schemaPath, path, indexPath)
      if (found) return found
    }
  }
}
function FormattedField({
  schemaPath,
  path,
}: {
  schemaPath: string
  path: string
}) {
  const { value, setValue } = useField<DefaultTypedEditorState | undefined>({
    path,
  })
  return (
    <RenderLexical
      name={path.split('.').at(-1)}
      path={path}
      label={false}
      schemaPath={`collection.${schemaPath}`}
      value={value}
      setValue={setValue}
    />
  )
}
export default function VisualFieldPanel({
  collection,
  path,
  onClose,
  readOnly,
}: {
  collection: CollectionSlug
  path: string
  onClose: () => void
  readOnly?: boolean
}) {
  const { getEntityConfig } = useConfig()
  const { docPermissions } = useDocumentInfo()
  const located = findField(
    getEntityConfig({ collectionSlug: collection }).fields,
    path,
    collection,
  )
  const close = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    close.current?.focus()
  }, [path])
  if (!located) return null
  const { field, parentPath, parentSchemaPath, parentIndexPath, schemaPath } =
    located
  return (
    <section
      className="why-visual-image-panel record-field-panel"
      aria-label="Editar contenido seleccionado"
    >
      <div>
        <h3>
          {'label' in field && typeof field.label === 'string'
            ? field.label
            : 'Editar contenido'}
        </h3>
        <button ref={close} type="button" onClick={onClose}>
          Volver a la vista
        </button>
      </div>
      <p>
        Guarda un borrador o publica para conservar los cambios. Al añadir,
        quitar u ordenar tarjetas de Inicio, guarda y vuelve a abrir la página
        para actualizar su estructura.
      </p>
      <div inert={readOnly || undefined}>
        {field.type === 'richText' ? (
          <FormattedField key={path} schemaPath={schemaPath} path={path} />
        ) : (
          <RenderFields
            key={path}
            fields={[field]}
            parentIndexPath={parentIndexPath}
            parentPath={parentPath}
            parentSchemaPath={parentSchemaPath}
            permissions={docPermissions?.fields ?? true}
            readOnly={readOnly}
            forceRender
          />
        )}
      </div>
    </section>
  )
}
