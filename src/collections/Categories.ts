import type { CollectionConfig } from 'payload'
import { autoSlug } from './hooks'

export const Categories: CollectionConfig = {
  slug: 'categories',
  labels: { singular: 'Category', plural: 'Categories' },
  admin: {
    useAsTitle: 'name',
    group: 'Catalogue',
    defaultColumns: ['name', 'enterprise', 'order'],
  },
  access: { read: () => true },
  defaultSort: 'order',
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'name', type: 'text', required: true },
        {
          name: 'slug',
          type: 'text',
          required: true,
          unique: true,
          index: true,
          hooks: { beforeValidate: [autoSlug('name')] },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'enterprise', type: 'relationship', relationTo: 'enterprises', required: true },
        { name: 'order', type: 'number', defaultValue: 0 },
      ],
    },
    { name: 'image', type: 'upload', relationTo: 'media' },
  ],
}
