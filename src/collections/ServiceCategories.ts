import type { CollectionConfig } from 'payload'

import { activeCategoryOrAdministrator, adminWrites } from '../access/roles'
import { automaticSlugField, deriveSlugFrom } from '../hooks/automaticSlug'
import { adminPreviewField } from './adminPreviewField'
import { organizeEditorialImages, removeEditorialImageFolder } from '../hooks/organizeEditorialImages'
import { serializeUploadChanges } from '../lib/upload-lifecycle'

export const ServiceCategories: CollectionConfig = {
  slug: 'service-categories',
  labels: { singular: 'Categoría de servicio', plural: 'Categorías de servicios' },
  defaultPopulate: { name: true, description: true, image: true, slug: true },
  admin: { hideAPIURL: true, group: 'Catálogo', useAsTitle: 'name', defaultColumns: ['adminPreview'] },
  access: { ...adminWrites, read: activeCategoryOrAdministrator },
  hooks: {
    beforeOperation: [serializeUploadChanges],
    beforeValidate: [deriveSlugFrom('name', { syncWithLabel: true })],
    afterChange: [organizeEditorialImages],
    afterDelete: [removeEditorialImageFolder],
  },
  fields: [
    adminPreviewField,
    { name: 'name', label: 'Nombre', type: 'text', localized: true, required: true },
    automaticSlugField,
    { name: 'description', label: 'Descripción', type: 'textarea', localized: true },
    { name: 'parent', label: 'Categoría superior', type: 'relationship', relationTo: 'service-categories', admin: { hidden: true, disableBulkEdit: true, disableListColumn: true, disableListFilter: true } },
    { name: 'image', label: 'Imagen', type: 'upload', relationTo: 'media' },
    { name: 'sortOrder', label: 'Orden', type: 'number', defaultValue: 0, admin: { hidden: true, disableBulkEdit: true, disableListColumn: true, disableListFilter: true } },
    { name: 'active', label: 'Activo', type: 'checkbox', defaultValue: true },
  ],
  // TODO: unicidad de slug localizado, validación de ciclos y reglas de publicación.
}
