import type { CollectionConfig } from 'payload'
import { l } from '@/lib/l10n'
import { studio, studioModules } from '@/studio/modules'

const isAdmin = ({ req }: { req: { user?: { role?: string | null } | null } }) => req.user?.role === 'admin'

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: l('Team member', 'Anggota tim'), plural: l('Team accounts', 'Akun tim') },
  admin: {
    useAsTitle: 'email',
    group: studioModules.settings.label,
    defaultColumns: ['name', 'email', 'role'],
    description: l('People who can sign in to manage the website.', 'Orang yang bisa masuk untuk mengelola website.'),
  },
  custom: studio({
    module: 'settings',
    icon: 'Users',
    order: 2,
    view: 'table',
    titleField: 'name',
    subtitleField: 'email',
    columns: ['name', 'email', 'role'],
    filters: ['role'],
  }),
  auth: true,
  access: {
    // Everyone signed in sees the team; only admins add, change roles or remove accounts.
    read: ({ req }) => Boolean(req.user),
    create: isAdmin,
    delete: isAdmin,
    update: ({ req, id }) => req.user?.role === 'admin' || req.user?.id === id,
  },
  fields: [
    {
      name: 'name',
      label: l('Full name', 'Nama lengkap'),
      type: 'text',
      admin: { description: l('Shown in the Studio menu.', 'Tampil di menu Studio.') },
    },
    {
      name: 'role',
      label: l('Role', 'Peran'),
      type: 'select',
      defaultValue: 'editor',
      options: [
        { label: l('Admin', 'Admin'), value: 'admin' },
        { label: l('Editor', 'Editor'), value: 'editor' },
      ],
      custom: { tones: { admin: 'violet', editor: 'blue' } },
      access: { update: ({ req }) => req.user?.role === 'admin' },
      admin: {
        description: l(
          'Admins also manage team accounts and can delete requests.',
          'Admin juga mengelola akun tim dan bisa menghapus permintaan.',
        ),
      },
    },
  ],
}
