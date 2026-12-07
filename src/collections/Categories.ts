import type { CollectionConfig } from 'payload'
import { l } from '@/lib/l10n'
import { studio, studioModules } from '@/studio/modules'
import { autoSlug } from './hooks'

export const Categories: CollectionConfig = {
  slug: 'categories',
  labels: { singular: l('Category', 'Kategori'), plural: l('Categories', 'Kategori') },
  admin: {
    useAsTitle: 'name',
    group: studioModules.catalogue.label,
    defaultColumns: ['name', 'enterprise', 'order'],
    description: l('Groups products inside each enterprise.', 'Pengelompokan produk di tiap unit usaha.'),
  },
  custom: studio({
    module: 'catalogue',
    icon: 'Tags',
    order: 2,
    view: 'table',
    imageField: 'image',
    columns: ['name', 'enterprise', 'order'],
    filters: ['enterprise'],
  }),
  access: { read: () => true },
  defaultSort: 'order',
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'name',
          label: l('Name', 'Nama'),
          type: 'text',
          required: true,
          admin: { description: l('e.g. Hammocks, Snacks.', 'Misalnya Hammock, Camilan.') },
        },
        {
          name: 'slug',
          label: l('Web address', 'Alamat web'),
          type: 'text',
          required: true,
          unique: true,
          index: true,
          hooks: { beforeValidate: [autoSlug('name')] },
          admin: { description: l('Filled from the name if left empty.', 'Diisi otomatis dari nama jika kosong.') },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'enterprise',
          label: l('Enterprise', 'Unit usaha'),
          type: 'relationship',
          relationTo: 'enterprises',
          required: true,
          admin: { description: l('Enterprise this category belongs to.', 'Unit usaha pemilik kategori ini.') },
        },
        {
          name: 'order',
          label: l('Sort order', 'Urutan'),
          type: 'number',
          defaultValue: 0,
          admin: { description: l('Lower numbers come first.', 'Angka lebih kecil tampil lebih dulu.') },
        },
      ],
    },
    {
      name: 'image',
      label: l('Photo', 'Foto'),
      type: 'upload',
      relationTo: 'media',
      admin: { description: l('Shown on the “Shop by category” tiles.', 'Tampil di petak “Belanja per kategori”.') },
    },
  ],
}
