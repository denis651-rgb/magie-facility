import {
  APIError,
  AuthenticationError,
  Forbidden,
  LockedAuth,
  ValidationError,
  type CollectionConfig,
  type PayloadRequest,
  type Where,
} from 'payload'

import { administratorOnly, adminWrites, isActiveAdmin } from '../access/roles'
import { adminPasswordRequirements, meetsAdminPasswordRequirements } from '../lib/admin-password'
import { secureAdminCookies } from '../lib/site-origin'

const activeAdmin: Where = { and: [{ role: { equals: 'admin' } }, { active: { equals: true } }] }

function removesActiveAccess(value: unknown): boolean {
  return value !== undefined && value !== true && value !== 'true'
}

async function lockUserOperation(req: PayloadRequest, operation: 1 | 2) {
  const { db } = req.payload
  const transactionID = await req.transactionID
  const transaction = transactionID == null ? undefined : db.sessions?.[transactionID]?.db
  if (!transaction) {
    throw new APIError('No se pudo completar la operación. Vuelve a intentarlo.', 409)
  }

  await db.execute({
    db: transaction as NonNullable<Parameters<typeof db.execute>[0]['db']>,
    raw: `SELECT pg_advisory_xact_lock(204618, ${operation})`,
  })
}

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Usuario', plural: 'Usuarios' },
  auth: {
    useSessions: true,
    maxLoginAttempts: 5,
    lockTime: 15 * 60 * 1000,
    tokenExpiration: 60 * 60,
    forgotPassword: { expiration: 60 * 60 * 1000, minRequestInterval: 60 * 1000 },
    cookies: {
      sameSite: 'Lax',
      secure: secureAdminCookies,
    },
  },
  access: { ...adminWrites, admin: administratorOnly, read: administratorOnly, unlock: administratorOnly },
  hooks: {
    afterError: [
      async ({ error, req, result }) => {
        if (!(error instanceof LockedAuth || error instanceof AuthenticationError) || !req.pathname?.endsWith('/users/login')) return
        const email = typeof req.data?.email === 'string' ? req.data.email.trim().toLowerCase() : ''
        if (!email) return
        const user = await req.payload.db.findOne({
          collection: 'users',
          where: { email: { equals: email } },
          select: { lockUntil: true },
        })
        if (!user || !('lockUntil' in user) || typeof user.lockUntil !== 'string') return
        const remaining = Date.parse(user.lockUntil) - Date.now()
        if (remaining > 0) {
          return { response: { ...result, errors: [{ message: req.t('error:userLocked') }], lockRemainingMs: remaining } }
        }
      },
    ],
    beforeOperation: [
      async ({ args, operation, req }) => {
        const setsPassword = operation === 'create' || operation === 'resetPassword' ||
          (operation === 'update' && args.data.password !== undefined)
        if (setsPassword && !meetsAdminPasswordRequirements(args.data.password)) {
          throw new ValidationError({
            collection: 'users',
            errors: [{ message: adminPasswordRequirements, path: 'password' }],
          })
        }
        // A concurrent request must read the token after the previous reset commits.
        if (operation === 'resetPassword') await lockUserOperation(req, 2)
      },
      async ({ args, operation, req }) => {
        if (operation !== 'delete' && (operation !== 'update' || !removesActiveAccess(args.data.active))) return
        if (!args.overrideAccess && !isActiveAdmin(req.user)) return
        const id = 'id' in args ? args.id : undefined
        const selectedUsers = id != null ? { id: { equals: id } } : 'where' in args ? args.where : undefined
        if (!selectedUsers) return

        // Deactivation and deletion must count the same set of remaining administrators.
        await lockUserOperation(req, 1)

        const query = { collection: 'users' as const, req, overrideAccess: true }
        const { totalDocs } = await req.payload.count({ ...query, where: activeAdmin })
        if ('limit' in args && args.limit && args.limit > 0 && args.limit < totalDocs) return
        const { totalDocs: selected } = await req.payload.count({
          ...query,
          where: { and: [activeAdmin, selectedUsers] },
        })

        if (selected > 0 && selected === totalDocs) {
          throw new APIError('Debe quedar al menos un administrador activo.', 409)
        }
      },
    ],
    beforeLogin: [
      ({ user, req }) => {
        if (!isActiveAdmin(user)) throw new Forbidden(req.t)
      },
    ],
    beforeChange: [
      ({ data }) => (removesActiveAccess(data.active) ? { ...data, sessions: [] } : data),
    ],
  },
  admin: { hideAPIURL: true, group: 'Administración', useAsTitle: 'email' },
  fields: [
    {
      name: 'email',
      type: 'email',
      hooks: {
        beforeValidate: [({ value }) => (typeof value === 'string' ? value.trim() : value)],
      },
    },
    {
      name: 'emailHelp',
      type: 'ui',
      admin: {
        disableListColumn: true,
        components: { Field: '@/components/admin/UserEmailHelp#UserEmailHelp' },
      },
    },
    { name: 'name', label: 'Nombre de usuario', type: 'text', required: true },
    {
      name: 'role', label: 'Rol', type: 'select', required: true, defaultValue: 'admin',
      admin: { hidden: true, disableBulkEdit: true },
      options: [
        { label: 'Administrador', value: 'admin' },
      ],
    },
    { name: 'active', label: 'Activo', type: 'checkbox', defaultValue: true },
  ],
}
