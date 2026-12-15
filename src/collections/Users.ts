import { Forbidden, ValidationError, type CollectionConfig } from 'payload'

import { administratorOnly, adminWrites, isActiveAdmin } from '../access/roles'
import { meetsResetPasswordRequirements, resetPasswordRequirements } from '../lib/admin-password'

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Usuario', plural: 'Usuarios' },
  auth: {
    useSessions: true,
    maxLoginAttempts: 5,
    lockTime: 15 * 60 * 1000,
    tokenExpiration: 60 * 60,
    cookies: {
      sameSite: 'Lax',
      secure: process.env.NEXT_PUBLIC_SERVER_URL?.startsWith('https://') ?? false,
    },
  },
  access: { ...adminWrites, admin: administratorOnly, read: administratorOnly, unlock: administratorOnly },
  hooks: {
    beforeOperation: [
      ({ args, operation }) => {
        if (operation === 'resetPassword' && !meetsResetPasswordRequirements(args.data.password)) {
          throw new ValidationError({
            collection: 'users',
            errors: [{ message: resetPasswordRequirements, path: 'password' }],
          })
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
    { name: 'name', label: 'Nombre', type: 'text', required: true },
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
