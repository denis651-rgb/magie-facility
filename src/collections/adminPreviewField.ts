import type { UIField } from 'payload'

export const adminPreviewField: UIField = {
  name: 'adminPreview',
  type: 'ui',
  admin: {
    disableListColumn: false,
    components: { Cell: '@/components/admin/AdminPreviewCardCell#AdminPreviewCardCell' },
  },
}
