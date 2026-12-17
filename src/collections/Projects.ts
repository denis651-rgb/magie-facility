import type { CollectionConfig } from 'payload'

import { administratorOnly, adminWrites, ignorePublicDraftRequests, publishedOrAdministrator } from '../access/roles'
import { automaticSlugField, deriveSlugFrom } from '../hooks/automaticSlug'
import { organizeEditorialImages, removeEditorialImageFolder } from '../hooks/organizeEditorialImages'
import { adminPreviewField } from './adminPreviewField'
import { editorialVersions, retainEditorialHistory } from '../lib/editorial-history'
import { serializeUploadChanges } from '../lib/upload-lifecycle'

export const Projects: CollectionConfig = {
  slug: 'projects',
  labels: { singular: 'Trabajo', plural: 'Trabajos realizados' },
  admin: { hideAPIURL: true, group: 'Contenido', useAsTitle: 'title', defaultColumns: ['adminPreview'] },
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
    {name:'visualEditor',type:'ui',admin:{disableListColumn:true,components:{Field:'@/components/admin/RecordVisualEditor#ProjectVisualEditor'}}},
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Ficha',
          description: 'Resume el trabajo realizado y vincúlalo a los servicios correspondientes.',
          fields: [
            { name: 'title', label: 'Título', type: 'text', localized: true, required: true },
            automaticSlugField,
            { name: 'summary', label: 'Resumen', type: 'textarea', localized: true },
            { name: 'services', label: 'Servicios', type: 'relationship', relationTo: 'services', hasMany: true },
          ],
        },
        {
          label: 'Galería y visibilidad',
          description: 'Añade las fotos y los videos del trabajo desde el editor visual y decide si quieres destacarlo.',
          fields: [
            { name: 'gallery', label: 'Fotografías', type: 'relationship', relationTo: 'media', hasMany: true },
            { name: 'externalMedia', label: 'Videos y enlaces', type: 'relationship', relationTo: 'external-media', hasMany: true, admin: { description: 'Pega enlaces de YouTube, Vimeo, Facebook, Instagram o TikTok. Los videos aparecen antes que las fotos.' } },
            { name: 'featured', label: 'Destacado', type: 'checkbox', defaultValue: false },
          ],
        },
      ],
    },
  ],
}
