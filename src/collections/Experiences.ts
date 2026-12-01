import type { CollectionConfig } from 'payload'
import { autoSlug } from './hooks'

export const Experiences: CollectionConfig = {
  slug: 'experiences',
  labels: { singular: 'Experience', plural: 'Experiences' },
  admin: {
    useAsTitle: 'name',
    group: 'Munti Lelana',
    defaultColumns: ['name', 'level', 'duration', 'order'],
    description: 'Treks and production visits. Groups send an inquiry; the Lelana team confirms manually.',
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
          hooks: { beforeValidate: [autoSlug('name')] },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'level', type: 'text', admin: { description: 'e.g. Moderate' } },
        { name: 'duration', type: 'text', admin: { description: 'e.g. Full day, about 10 hours' } },
        { name: 'order', type: 'number', defaultValue: 0 },
      ],
    },
    { name: 'shortDescription', type: 'textarea', required: true },
    { name: 'description', type: 'textarea' },
    { name: 'image', type: 'upload', relationTo: 'media', required: true },
    { name: 'gallery', type: 'upload', relationTo: 'media', hasMany: true },
    {
      name: 'itinerary',
      type: 'array',
      labels: { singular: 'Stop', plural: 'Itinerary' },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'time', type: 'text', required: true },
            { name: 'text', type: 'text', required: true },
          ],
        },
      ],
    },
    {
      name: 'includes',
      type: 'array',
      labels: { singular: 'Item', plural: 'What’s included' },
      fields: [{ name: 'text', type: 'text', required: true }],
    },
    {
      type: 'row',
      fields: [
        { name: 'groupMin', type: 'number', defaultValue: 2 },
        { name: 'groupMax', type: 'number', defaultValue: 10 },
      ],
    },
  ],
}
