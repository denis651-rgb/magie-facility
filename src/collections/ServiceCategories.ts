import type { CollectionConfig } from 'payload'

import { activeCategoryOrAdministrator, adminWrites } from '../access/roles'
import { automaticSlugField, deriveSlugFrom } from '../hooks/automaticSlug'

export const ServiceCategories: CollectionConfig = {
  slug: 'service-categories',
  labels: { singular: 'Categoría de servicio', plural: 'Categorías de servicios' },
  admin: { hideAPIURL: true, group: 'Catálogo', useAsTitle: 'name' },
  access: { ...adminWrites, read: activeCategoryOrAdministrator },
  hooks: { beforeValidate: [deriveSlugFrom('name', { syncWithLabel: true })] },
  fields: [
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
