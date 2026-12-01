import type { CollectionConfig } from 'payload'
import { autoSlug } from './hooks'

export const BUSINESS_USES = [
  { label: 'Hotels & resorts', value: 'hotels' },
  { label: 'Corporate gifts', value: 'gifts' },
  { label: 'Retail & stockists', value: 'retail' },
  { label: 'Custom production', value: 'custom' },
] as const

export const Products: CollectionConfig = {
  slug: 'products',
  labels: { singular: 'Product', plural: 'Products' },
  admin: {
    useAsTitle: 'name',
    group: 'Catalogue',
    defaultColumns: ['name', 'code', 'enterprise', 'category', 'status', 'featured'],
    listSearchableFields: ['name', 'code'],
    description: 'Prices are never shown on the website. Buyers request a quote instead.',
  },
  access: { read: () => true },
  defaultSort: 'order',
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Details',
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'name', type: 'text', required: true },
                {
                  name: 'code',
                  type: 'text',
                  required: true,
                  admin: { description: 'Product code from the price list, e.g. SC21B' },
                },
              ],
            },
            {
              name: 'shortDescription',
              type: 'textarea',
              required: true,
              admin: { description: 'One or two sentences shown on product cards.' },
            },
            { name: 'description', type: 'textarea' },
            {
              type: 'row',
              fields: [
                { name: 'material', type: 'text' },
                { name: 'size', type: 'text' },
              ],
            },
            { name: 'leadTime', type: 'text', admin: { description: 'e.g. 2–3 weeks for 20–50 pcs' } },
            { name: 'care', type: 'textarea', label: 'Care instructions' },
          ],
        },
        {
          label: 'Images',
          fields: [
            {
              name: 'images',
              type: 'upload',
              relationTo: 'media',
              hasMany: true,
              required: true,
              admin: { description: 'The first image is used as the main image. The second shows on hover.' },
            },
          ],
        },
        {
          label: 'Options',
          fields: [
            {
              name: 'variants',
              type: 'array',
              labels: { singular: 'Option', plural: 'Colours / options' },
              admin: { description: 'Colours, flavours or sizes the buyer can pick.' },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'label', type: 'text', required: true },
                    {
                      name: 'swatch',
                      type: 'text',
                      admin: { description: 'Optional hex colour, e.g. #1F2A4F' },
                    },
                  ],
                },
                {
                  name: 'image',
                  type: 'upload',
                  relationTo: 'media',
                  admin: { description: 'Optional. Shown when this option is selected.' },
                },
              ],
            },
            {
              name: 'finishes',
              type: 'array',
              labels: { singular: 'Finish', plural: 'Finishes' },
              fields: [{ name: 'label', type: 'text', required: true }],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'moqQty',
                  label: 'Minimum order (wholesale)',
                  type: 'number',
                  min: 1,
                  admin: { description: 'Leave empty if not confirmed yet.' },
                },
                { name: 'unit', type: 'text', defaultValue: 'pcs', required: true },
              ],
            },
          ],
        },
      ],
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      hooks: { beforeValidate: [autoSlug('name')] },
      admin: { position: 'sidebar', description: 'Generated from the name if left empty.' },
    },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'published',
      required: true,
      options: [
        { label: 'Published', value: 'published' },
        { label: 'Hidden', value: 'hidden' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'enterprise',
      type: 'relationship',
      relationTo: 'enterprises',
      required: true,
      filterOptions: { type: { equals: 'catalogue' } },
      admin: { position: 'sidebar' },
    },
    {
      name: 'category',
      type: 'relationship',
      relationTo: 'categories',
      required: true,
      admin: { position: 'sidebar' },
    },
    { name: 'featured', type: 'checkbox', defaultValue: false, admin: { position: 'sidebar' } },
    { name: 'isNew', label: 'Mark as new', type: 'checkbox', defaultValue: false, admin: { position: 'sidebar' } },
    {
      name: 'forBusiness',
      label: 'Good for',
      type: 'select',
      hasMany: true,
      options: [...BUSINESS_USES],
      admin: { position: 'sidebar' },
    },
    {
      name: 'tags',
      type: 'text',
      hasMany: true,
      admin: { position: 'sidebar', description: 'Extra search keywords' },
    },
    { name: 'order', type: 'number', defaultValue: 0, admin: { position: 'sidebar' } },
  ],
}
