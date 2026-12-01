import type { CollectionConfig } from 'payload'
import { autoSlug } from './hooks'

export const Enterprises: CollectionConfig = {
  slug: 'enterprises',
  labels: { singular: 'Enterprise', plural: 'Enterprises' },
  admin: {
    useAsTitle: 'name',
    group: 'Catalogue',
    defaultColumns: ['name', 'kind', 'inquiryEmail', 'order'],
    description: 'The four social enterprises. Quote requests are routed to each enterprise’s inquiry email.',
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
          admin: { description: 'Used in the URL, e.g. /shop/batik' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'kind', type: 'text', required: true, admin: { description: 'Short label, e.g. Textiles' } },
        {
          name: 'accentColor',
          type: 'text',
          required: true,
          defaultValue: '#8B2329',
          admin: { description: 'Hex colour for badges and banners, e.g. #2E3F73' },
        },
        { name: 'order', type: 'number', defaultValue: 0 },
      ],
    },
    {
      name: 'type',
      type: 'select',
      defaultValue: 'catalogue',
      options: [
        { label: 'Product catalogue (Batik, Kriya, Boga)', value: 'catalogue' },
        { label: 'Experiences (Lelana)', value: 'experiences' },
      ],
    },
    { name: 'tagline', type: 'textarea', required: true },
    { name: 'story', type: 'textarea' },
    { name: 'heroImage', type: 'upload', relationTo: 'media' },
    {
      name: 'highlights',
      type: 'array',
      labels: { singular: 'Highlight', plural: 'Highlights' },
      fields: [{ name: 'text', type: 'text', required: true }],
    },
    {
      name: 'process',
      type: 'array',
      labels: { singular: 'Step', plural: 'Process steps' },
      maxRows: 6,
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'text', type: 'textarea' },
      ],
    },
    {
      type: 'collapsible',
      label: 'Contact & routing',
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'inquiryEmail',
              type: 'email',
              admin: { description: 'Quote requests for this enterprise are sent here.' },
            },
            { name: 'whatsapp', type: 'text' },
          ],
        },
        { name: 'teamName', type: 'text', admin: { description: 'e.g. “Munti Batik sales team”' } },
      ],
    },
  ],
}
