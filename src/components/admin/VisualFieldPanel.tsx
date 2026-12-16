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
  sections,
}: {
  collection: CollectionSlug
  path: string
  onClose: () => void
  readOnly?: boolean
  sections?: { title: string; tabs: readonly string[]; fields?: readonly string[] }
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
  const sectionTabs = sections && field.type === 'group'
    ? field.fields.flatMap((child) => child.type === 'tabs'
      ? child.tabs.filter((tab) => typeof tab.label === 'string' && sections.tabs.includes(tab.label))
      : [])
    : []
  return (
    <section
      className={sections
        ? 'why-visual-image-panel record-field-panel record-field-panel--sections'
        : 'why-visual-image-panel record-field-panel'}
      aria-label={sections?.title ?? 'Editar contenido seleccionado'}
    >
      <div>
        <h3>
          {sections?.title ?? ('label' in field && typeof field.label === 'string'
            ? field.label
            : 'Editar contenido')}
        </h3>
        <button ref={close} type="button" onClick={onClose}>
          Volver a la vista
        </button>
      </div>
      <p>
        Guarda un borrador o publica para conservar los cambios.
        {path.startsWith('home.') && ' Al añadir, quitar u ordenar tarjetas de Inicio, guarda y vuelve a abrir la página para actualizar su estructura.'}
      </p>
      <div className={sections ? 'record-field-panel__fields' : undefined} inert={readOnly || undefined}>
        {sectionTabs.length ? sectionTabs.map((tab) => (
          <section className="record-field-panel__section" key={String(tab.label)}>
            {tab.label !== sections?.title && <h4>{typeof tab.label === 'string' ? tab.label : null}</h4>}
            <RenderFields
              fields={sections?.fields ? tab.fields.filter(child => 'name' in child && sections.fields!.includes(child.name)) : tab.fields}
              parentIndexPath=""
              parentPath={path}
              parentSchemaPath={schemaPath}
              permissions={docPermissions?.fields ?? true}
              readOnly={readOnly}
              forceRender
            />
          </section>
        )) : field.type === 'richText' ? (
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
