import type { CollectionConfig } from 'payload'

import { administratorOnly, adminWrites, ignorePublicDraftRequests, publishedOrAdministrator } from '../access/roles'
import { automaticSlugField, deriveSlugFrom } from '../hooks/automaticSlug'
import { organizeEditorialImages, removeEditorialImageFolder } from '../hooks/organizeEditorialImages'
import { adminPreviewField } from './adminPreviewField'
import { editorialVersions, retainEditorialHistory } from '../lib/editorial-history'
import { serializeUploadChanges } from '../lib/upload-lifecycle'

export const Services: CollectionConfig = {
  slug: 'services',
  labels: { singular: 'Servicio', plural: 'Servicios' },
  admin: { hideAPIURL: true, group: 'Catálogo', useAsTitle: 'title', defaultColumns: ['adminPreview'] },
  versions: editorialVersions,
  access: { ...adminWrites, read: publishedOrAdministrator, readVersions: administratorOnly },
  hooks: {
    beforeOperation: [serializeUploadChanges, ignorePublicDraftRequests],
    beforeValidate: [deriveSlugFrom('title')],
    afterChange: [retainEditorialHistory, organizeEditorialImages],
    afterDelete: [removeEditorialImageFolder],
  },
  fields: [
    adminPreviewField,
    {name:'visualEditor',type:'ui',admin:{disableListColumn:true,components:{Field:'@/components/admin/RecordVisualEditor#ServiceVisualEditor'}}},
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Contenido',
          description: 'Escribe el título, selecciona una categoría y explica en qué consiste el servicio. Puedes guardar un borrador y completarlo más tarde.',
          fields: [
            { name: 'title', label: 'Título', type: 'text', localized: true, required: true },
            automaticSlugField,
            { name: 'category', label: 'Categoría', type: 'relationship', relationTo: 'service-categories', required: true, admin: { description: 'Selecciona el grupo al que pertenece este servicio.' } },
            { name: 'summary', label: 'Resumen', type: 'textarea', localized: true },
            // Retain previously stored descriptions for existing data and imports.
            { name: 'description', label: 'Descripción', type: 'richText', localized: true, admin: { hidden: true } },
            { name: 'benefits', label: 'Beneficios', type: 'array', localized: true, admin: { hidden: true }, fields: [
              { name: 'text', label: 'Texto', type: 'text', required: true },
            ] },
          ],
        },
        {
          label: 'Foto y visibilidad',
          fields: [
            { name: 'coverImage', label: 'Imagen de portada', type: 'upload', relationTo: 'media', admin: { components: { Field: '@/components/admin/VersionedImageField#VersionedImageField' } } },
            { name: 'gallery', label: 'Galería', type: 'relationship', relationTo: 'media', hasMany: true, admin: { hidden: true } },
            { name: 'externalMedia', label: 'Enlaces multimedia', type: 'relationship', relationTo: 'external-media', hasMany: true, admin: { hidden: true } },
            { name: 'featured', label: 'Destacar en el sitio', type: 'checkbox', defaultValue: false, admin: { description: 'Permite mostrar este servicio entre los destacados de Inicio. Si Inicio muestra el catálogo completo, aparecen todos los servicios publicados.' } },
            { name: 'sortOrder', label: 'Orden', type: 'number', defaultValue: 0, admin: { hidden: true, disableBulkEdit: true, disableListColumn: true, disableListFilter: true } },
          ],
        },
        {
          label: 'Buscadores y redes sociales',
          description: 'Personaliza la información que aparece en Google y al compartir el servicio en redes sociales.',
          fields: [
            { name: 'seoTitle', label: 'Título en buscadores y redes sociales', type: 'text', localized: true },
            { name: 'seoDescription', label: 'Resumen en buscadores y redes sociales', type: 'textarea', localized: true },
            { name: 'socialPreview', type: 'ui', admin: { components: { Field: '@/components/admin/SocialPreviewField' } } },
          ],
        },
      ],
    },
  ],
  // TODO: validación antes de publicar, slugs y revalidación.
}
