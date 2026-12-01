import type { GlobalConfig } from 'payload'

const textItems = (name: string, label: string) => ({
  name,
  type: 'array' as const,
  labels: { singular: label, plural: label + 's' },
  fields: [{ name: 'text', type: 'text' as const, required: true }],
})

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Site settings',
  admin: { group: 'Settings' },
  access: { read: () => true },
  fields: [
    {
      name: 'announcement',
      type: 'text',
      admin: { description: 'Thin bar above the header. Leave empty to hide.' },
    },
    { ...textItems('ticker', 'Trust item'), admin: { description: 'Scrolling strip under the hero.' } },
    { name: 'footerBlurb', type: 'textarea' },
    {
      type: 'row',
      fields: [
        { name: 'generalEmail', type: 'email' },
        { name: 'generalPhone', type: 'text' },
      ],
    },
    { name: 'productionAddress', type: 'textarea' },
    { name: 'shopAddress', type: 'textarea' },
    { name: 'officeHours', type: 'text' },
    {
      name: 'socials',
      type: 'array',
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'label', type: 'text', required: true },
            { name: 'url', type: 'text', required: true },
          ],
        },
      ],
    },
  ],
}

export const HomePage: GlobalConfig = {
  slug: 'home-page',
  label: 'Home page',
  admin: { group: 'Pages' },
  access: { read: () => true },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Hero',
          fields: [
            { name: 'heroTitle', type: 'text', required: true },
            { name: 'heroSubtitle', type: 'textarea' },
            { name: 'heroImage', type: 'upload', relationTo: 'media' },
          ],
        },
        {
          label: 'Sections',
          fields: [
            { name: 'enterprisesTitle', type: 'text' },
            { name: 'enterprisesText', type: 'textarea' },
            { name: 'featuredTitle', type: 'text' },
            { name: 'howTitle', type: 'text' },
            {
              name: 'howSteps',
              type: 'array',
              maxRows: 3,
              fields: [
                { name: 'title', type: 'text', required: true },
                { name: 'text', type: 'textarea' },
              ],
            },
            { name: 'impactTitle', type: 'text' },
            { name: 'impactText', type: 'textarea' },
            { name: 'impactImage', type: 'upload', relationTo: 'media' },
            { name: 'lelanaTitle', type: 'text' },
            { name: 'lelanaText', type: 'textarea' },
            { name: 'lelanaImage', type: 'upload', relationTo: 'media' },
          ],
        },
      ],
    },
  ],
}

export const StoryPage: GlobalConfig = {
  slug: 'story-page',
  label: 'Impact & About',
  admin: { group: 'Pages' },
  access: { read: () => true },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Impact',
          fields: [
            { name: 'impactTitle', type: 'text', required: true },
            { name: 'impactIntro', type: 'textarea' },
            { name: 'impactImage', type: 'upload', relationTo: 'media' },
            {
              name: 'timeline',
              type: 'array',
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'year', type: 'text', required: true },
                    { name: 'title', type: 'text', required: true },
                  ],
                },
                { name: 'text', type: 'textarea' },
              ],
            },
            {
              name: 'programs',
              type: 'array',
              labels: { singular: 'Program', plural: 'Programs' },
              fields: [
                { name: 'title', type: 'text', required: true },
                { name: 'text', type: 'textarea' },
                { name: 'image', type: 'upload', relationTo: 'media' },
              ],
            },
          ],
        },
        {
          label: 'About',
          fields: [
            { name: 'aboutTitle', type: 'text', required: true },
            { name: 'aboutLead', type: 'textarea' },
            {
              name: 'aboutBody',
              type: 'array',
              labels: { singular: 'Paragraph', plural: 'Paragraphs' },
              fields: [{ name: 'text', type: 'textarea', required: true }],
            },
            { name: 'aboutImage', type: 'upload', relationTo: 'media' },
            { name: 'quote', type: 'textarea' },
            {
              name: 'values',
              type: 'array',
              fields: [
                { name: 'title', type: 'text', required: true },
                { name: 'text', type: 'textarea' },
              ],
            },
            {
              name: 'partners',
              type: 'array',
              fields: [{ name: 'name', type: 'text', required: true }],
            },
          ],
        },
      ],
    },
  ],
}

export const BusinessPage: GlobalConfig = {
  slug: 'business-page',
  label: 'For business',
  admin: { group: 'Pages' },
  access: { read: () => true },
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'intro', type: 'textarea' },
    {
      name: 'solutions',
      type: 'array',
      minRows: 1,
      maxRows: 6,
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'title', type: 'text', required: true },
            { name: 'key', type: 'text', required: true, admin: { description: 'Short id, e.g. hotels' } },
          ],
        },
        { name: 'description', type: 'textarea' },
        { name: 'image', type: 'upload', relationTo: 'media' },
        textItems('bullets', 'Bullet'),
        {
          name: 'starterSet',
          type: 'relationship',
          relationTo: 'products',
          hasMany: true,
          admin: { description: 'Products added by “Add starter set to quote list”.' },
        },
      ],
    },
  ],
}
