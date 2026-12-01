import type { CollectionConfig } from 'payload'

export const Inquiries: CollectionConfig = {
  slug: 'inquiries',
  labels: { singular: 'Inquiry', plural: 'Inquiries' },
  admin: {
    useAsTitle: 'reference',
    group: 'Inbox',
    defaultColumns: ['reference', 'type', 'name', 'company', 'routedTo', 'status', 'createdAt'],
    listSearchableFields: ['reference', 'name', 'email', 'company'],
    description: 'Quote requests, trek inquiries and contact messages sent from the website.',
  },
  // Only logged-in team members can read. Website submissions use the server-side Local API.
  access: {
    create: () => false,
    read: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => req.user?.role === 'admin',
  },
  defaultSort: '-createdAt',
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'reference', type: 'text', required: true, unique: true, admin: { readOnly: true } },
        {
          name: 'type',
          type: 'select',
          required: true,
          options: [
            { label: 'Quote request', value: 'quote' },
            { label: 'Trek inquiry', value: 'trek' },
            { label: 'Contact message', value: 'contact' },
          ],
          admin: { readOnly: true },
        },
        {
          name: 'status',
          type: 'select',
          defaultValue: 'new',
          options: [
            { label: 'New', value: 'new' },
            { label: 'In progress', value: 'in_progress' },
            { label: 'Quote sent', value: 'quoted' },
            { label: 'Confirmed', value: 'won' },
            { label: 'Closed', value: 'closed' },
          ],
        },
      ],
    },
    {
      name: 'routedTo',
      type: 'text',
      hasMany: true,
      admin: { readOnly: true, description: 'Teams that received this request' },
    },
    {
      type: 'collapsible',
      label: 'Contact details',
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'name', type: 'text', required: true },
            { name: 'company', type: 'text' },
          ],
        },
        {
          type: 'row',
          fields: [
            { name: 'email', type: 'email', required: true },
            { name: 'whatsapp', type: 'text' },
            { name: 'country', type: 'text' },
          ],
        },
        {
          type: 'row',
          fields: [
            { name: 'purpose', type: 'text' },
            { name: 'neededBy', type: 'text' },
          ],
        },
        { name: 'notes', type: 'textarea' },
      ],
    },
    {
      name: 'items',
      type: 'array',
      admin: { condition: (data) => data?.type === 'quote' },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'enterprise', type: 'text' },
            { name: 'code', type: 'text' },
            { name: 'product', type: 'text' },
          ],
        },
        {
          type: 'row',
          fields: [
            { name: 'variant', type: 'text' },
            { name: 'finish', type: 'text' },
            { name: 'qty', type: 'number' },
            { name: 'unit', type: 'text' },
            { name: 'belowMoq', label: 'Below MOQ', type: 'checkbox' },
          ],
        },
      ],
    },
    {
      name: 'trek',
      type: 'group',
      admin: { condition: (data) => data?.type === 'trek' },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'experience', type: 'text' },
            { name: 'date', type: 'text' },
            { name: 'groupSize', type: 'number' },
          ],
        },
        {
          type: 'row',
          fields: [
            { name: 'pickupArea', type: 'text' },
            { name: 'hotel', type: 'text' },
          ],
        },
      ],
    },
    {
      name: 'topic',
      type: 'text',
      admin: { condition: (data) => data?.type === 'contact' },
    },
    {
      name: 'internalNotes',
      type: 'textarea',
      admin: { description: 'Only visible to the team.' },
    },
  ],
}
