import type { CollectionConfig } from 'payload'
import { l } from '@/lib/l10n'
import { studio, studioModules } from '@/studio/modules'

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: l('Photo', 'Foto'), plural: l('Photo library', 'Galeri foto') },
  admin: {
    group: studioModules.media.label,
    useAsTitle: 'alt',
    description: l('Every photo used on the website.', 'Semua foto yang dipakai di website.'),
  },
  custom: studio({ module: 'media', icon: 'Images', order: 1, view: 'media', titleField: 'alt' }),
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'alt',
      label: l('Photo description', 'Keterangan foto'),
      type: 'text',
      required: true,
      admin: {
        description: l(
          'Describe the photo in a few words, for search engines and screen readers.',
          'Jelaskan foto dalam beberapa kata, untuk mesin pencari dan pembaca layar.',
        ),
      },
    },
  ],
  upload: {
    mimeTypes: ['image/*'],
    focalPoint: true,
    imageSizes: [
      { name: 'thumb', width: 240, height: 240, position: 'centre' },
      { name: 'card', width: 720, height: 900, position: 'centre' },
      { name: 'large', width: 1600, withoutEnlargement: true },
    ],
    adminThumbnail: 'thumb',
  },
}
