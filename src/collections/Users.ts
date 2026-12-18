import { APIError, AuthenticationError, Forbidden, LockedAuth, ValidationError, type CollectionConfig, type PayloadRequest } from 'payload'

import { administratorOnly, adminWrites, isActiveAdmin } from '../access/roles'
import {
  firstUserPasswordRequirements,
  meetsFirstUserPasswordRequirements,
  meetsResetPasswordRequirements,
  resetPasswordRequirements,
} from '../lib/admin-password'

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
    forgotPassword: { expiration: 60 * 60 * 1000 },
    cookies: {
      sameSite: 'Lax',
      secure: process.env.NEXT_PUBLIC_SERVER_URL?.startsWith('https://') ?? false,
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
        const createsFirstUser = operation === 'create' && req.pathname?.endsWith('/users/first-register')
        const changesPassword = operation === 'update' && Boolean(args.data.password)
        if ((createsFirstUser || changesPassword) &&
          !meetsFirstUserPasswordRequirements(args.data.password)) {
          throw new ValidationError({
            collection: 'users',
            errors: [{ message: firstUserPasswordRequirements, path: 'password' }],
          })
        }
        if (operation === 'resetPassword' && !meetsResetPasswordRequirements(args.data.password)) {
          throw new ValidationError({
            collection: 'users',
            errors: [{ message: resetPasswordRequirements, path: 'password' }],
          })
        }
        // A concurrent request must read the token after the previous reset commits.
        if (operation === 'resetPassword') await lockUserOperation(req, 2)
      },
      async ({ args, operation, req }) => {
        if (operation !== 'delete') return

        // Keep simultaneous deletions from counting the same remaining users.
        await lockUserOperation(req, 1)

        const query = { collection: 'users' as const, req, overrideAccess: true }
        const { totalDocs } = await req.payload.count(query)
        const { totalDocs: selected } = await req.payload.count({
          ...query,
          where: 'id' in args ? { id: { equals: args.id } } : args.where,
        })

        if (selected > 0 && selected === totalDocs) {
          throw new APIError('No puedes eliminar el último usuario. Debe quedar al menos uno.', 409)
        }
      },
    ],
    beforeLogin: [
      ({ user, req }) => {
        if (!isActiveAdmin(user)) throw new Forbidden(req.t)
      },
    ],
    beforeChange: [
      ({ data }) => (data.active === false ? { ...data, sessions: [] } : data),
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
