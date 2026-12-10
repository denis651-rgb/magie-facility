import type { Page, Project, Service } from '@/payload-types'

export type VisualRecord = Service | Project | Page
export type RecordKind = 'service' | 'project' | 'standard'
export const recordCollections = {
  service: 'services',
  project: 'projects',
  standard: 'pages',
} as const
export function isRecordAdminHref(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    /^\/admin\/collections\/(services|projects|pages|service-categories)\/[1-9]\d*\?locale=(es|de|fr|it)$/.test(
      value,
    )
  )
}
export const recordPanels: Record<RecordKind, readonly string[]> = {
  service: [
    'category',
    'coverImage',
    'featured',
    'seoTitle',
    'seoDescription',
  ],
  project: ['services', 'gallery', 'externalMedia', 'featured'],
  standard: [
    'heroImage',
    'content',
    'showServices',
    'seoTitle',
    'seoDescription',
  ],
}
export function isRecordTextPath(
  kind: RecordKind,
  path: unknown,
): path is string {
  return path === 'title' || (kind !== 'standard' && path === 'summary')
}
export function isRecordPanel(kind: RecordKind, path: unknown): path is string {
  return typeof path === 'string' && recordPanels[kind].includes(path)
}
export function recordClientData(
  kind: RecordKind,
  value: Record<string, unknown>,
) {
  const keys =
    kind === 'service'
      ? [
          'title',
          'summary',
          'coverImage',
          'category',
        ]
      : kind === 'project'
        ? ['title', 'summary', 'gallery', 'externalMedia', 'services']
        : ['title', 'heroImage', 'content', 'showServices']
  return Object.fromEntries(
    keys
      .filter((key) => Object.hasOwn(value, key) && value[key] !== undefined)
      .map((key) => [key, value[key]]),
  )
}
