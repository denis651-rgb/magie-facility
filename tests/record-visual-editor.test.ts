import assert from 'node:assert/strict'
import {
  isRecordAdminHref,
  isRecordPanel,
  isRecordTextPath,
  recordClientData,
  type VisualRecord,
} from '../src/lib/record-visual-editor'
for (const href of [
  '/admin/collections/services/2?locale=es',
  '/admin/collections/projects/5?locale=de',
  '/admin/collections/pages/4?locale=fr',
  '/admin/collections/service-categories/1?locale=it',
])
  assert.equal(isRecordAdminHref(href), true, href)
for (const href of [
  'https://example.com/admin/collections/projects/5?locale=es',
  '/admin/collections/users/1?locale=es',
  '/admin/collections/projects/0?locale=es',
  '/admin/collections/projects/01?locale=es',
  '/admin/collections/projects/1?locale=es&redirect=https://example.com',
  'javascript:alert(1)',
  null,
  {},
])
  assert.equal(isRecordAdminHref(href), false, String(href))
const record = { benefits: [{ text: 'Beneficio' }] } as VisualRecord
for (const path of ['title', 'summary', 'benefits.0.text'])
  assert.equal(isRecordTextPath('service', path, record), true, path)
for (const path of [
  'benefits.1.text',
  'benefits.-1.text',
  'benefits.00.text',
  'benefits.0.id',
  'category',
  'gallery',
  '_status',
  '__proto__',
  null,
  {},
])
  assert.equal(isRecordTextPath('service', path, record), false, String(path))
assert.equal(isRecordTextPath('project', 'benefits.0.text', record), false)
assert.equal(isRecordTextPath('standard', 'summary', record), false)
assert.equal(isRecordPanel('service', 'description'), true)
assert.equal(isRecordPanel('project', 'services'), true)
assert.equal(isRecordPanel('standard', 'content'), true)
for (const kind of ['service', 'project', 'standard'] as const)
  for (const path of ['roles', '_status', 'slug', '__proto__'])
    assert.equal(isRecordPanel(kind, path), false)
assert.deepEqual(
  recordClientData('service', {
    title: 'Título',
    summary: undefined,
    coverImage: null,
    roles: ['admin'],
    _status: 'published',
  }),
  { title: 'Título', coverImage: null },
)
assert.deepEqual(
  recordClientData('project', {
    title: 'Trabajo',
    services: [1],
    description: 'No corresponde',
  }),
  { title: 'Trabajo', services: [1] },
)
console.log(
  'PASS: campos editables por ficha, límites de filas y exclusión de campos internos/indefinidos',
)
