import type { CollectionConfig } from 'payload'
import { l } from '@/lib/l10n'
import { studio, studioModules } from '@/studio/modules'
import { autoSlug } from './hooks'

export const Enterprises: CollectionConfig = {
  slug: 'enterprises',
  labels: { singular: l('Enterprise', 'Unit usaha'), plural: l('Enterprises', 'Unit usaha') },
  admin: {
    useAsTitle: 'name',
    group: studioModules.catalogue.label,
    defaultColumns: ['name', 'kind', 'inquiryEmail', 'order'],
    description: l(
      'The four social enterprises. Quote requests are routed to each enterprise’s inquiry email.',
      'Empat unit usaha sosial. Permintaan penawaran dikirim ke email masing-masing unit.',
    ),
  },
  custom: studio({
    module: 'catalogue',
    icon: 'Store',
    order: 3,
    view: 'table',
    subtitleField: 'kind',
    imageField: 'heroImage',
    columns: ['name', 'kind', 'type', 'inquiryEmail', 'order'],
    filters: ['type'],
    publicPath: '/shop/{slug}',
  }),
  access: { read: () => true },
  defaultSort: 'order',
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: l('Profile', 'Profil'),
          description: l('How the enterprise appears on the website.', 'Tampilan unit usaha di website.'),
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'name',
                  label: l('Name', 'Nama'),
                  type: 'text',
                  required: true,
                  admin: { description: l('e.g. Munti Batik.', 'Misalnya Munti Batik.') },
                },
                {
                  name: 'kind',
                  label: l('Short label', 'Label singkat'),
                  type: 'text',
                  required: true,
                  admin: { description: l('One or two words, e.g. Textiles.', 'Satu-dua kata, misalnya Tekstil.') },
                },
              ],
            },
            {
              name: 'tagline',
              label: l('Tagline', 'Kalimat pembuka'),
              type: 'textarea',
              required: true,
              admin: { description: l('One sentence under the name.', 'Satu kalimat di bawah nama.') },
            },
            {
              name: 'story',
              label: l('Story', 'Cerita'),
              type: 'textarea',
              admin: { description: l('Paragraph about the team and its work.', 'Paragraf tentang tim dan karyanya.') },
            },
            {
              name: 'heroImage',
              label: l('Banner photo', 'Foto banner'),
              type: 'upload',
              relationTo: 'media',
              admin: { description: l('Large photo at the top of the enterprise page.', 'Foto besar di atas halaman unit usaha.') },
            },
            {
              name: 'highlights',
              label: l('Highlights', 'Keunggulan'),
              type: 'array',
              labels: { singular: l('Highlight', 'Keunggulan'), plural: l('Highlights', 'Keunggulan') },
              admin: { description: l('Short points shown as chips.', 'Poin singkat yang tampil sebagai label.') },
              fields: [
                {
                  name: 'text',
                  label: l('Text', 'Teks'),
                  type: 'text',
                  required: true,
                  admin: { description: l('e.g. GOTS-certified cotton.', 'Misalnya katun bersertifikat GOTS.') },
                },
              ],
            },
            {
              name: 'process',
              label: l('Process steps', 'Langkah proses'),
              type: 'array',
              labels: { singular: l('Step', 'Langkah'), plural: l('Process steps', 'Langkah proses') },
              maxRows: 6,
              admin: { description: l('How the products are made, step by step.', 'Cara produk dibuat, langkah demi langkah.') },
              fields: [
                {
                  name: 'title',
                  label: l('Title', 'Judul'),
                  type: 'text',
                  required: true,
                  admin: { description: l('Name of the step.', 'Nama langkah.') },
                },
                {
                  name: 'text',
                  label: l('Explanation', 'Penjelasan'),
                  type: 'textarea',
                  admin: { description: l('One or two sentences.', 'Satu atau dua kalimat.') },
                },
              ],
            },
          ],
        },
        {
          label: l('Contact & routing', 'Kontak & pengiriman'),
          description: l('Where quote requests for this enterprise go.', 'Tujuan permintaan penawaran untuk unit ini.'),
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'inquiryEmail',
                  label: l('Inquiry email', 'Email penerima permintaan'),
                  type: 'email',
                  admin: {
                    description: l('Quote requests for this enterprise are sent here.', 'Permintaan untuk unit ini dikirim ke email ini.'),
                  },
                },
                {
                  name: 'whatsapp',
                  label: l('WhatsApp', 'WhatsApp'),
                  type: 'text',
                  admin: { description: l('Team WhatsApp number.', 'Nomor WhatsApp tim.') },
                  custom: { widget: 'phone' },
                },
              ],
            },
            {
              name: 'teamName',
              label: l('Team name', 'Nama tim'),
              type: 'text',
              admin: { description: l('e.g. “Munti Batik sales team”.', 'Misalnya “Tim penjualan Munti Batik”.') },
            },
          ],
        },
      ],
    },
    {
      name: 'slug',
      label: l('Web address', 'Alamat web'),
      type: 'text',
      required: true,
      unique: true,
      index: true,
      hooks: { beforeValidate: [autoSlug('name')] },
      admin: { position: 'sidebar', description: l('Used in the link, e.g. /shop/batik.', 'Dipakai di link, misalnya /shop/batik.') },
    },
    {
      name: 'type',
      label: l('Type', 'Jenis'),
      type: 'select',
      defaultValue: 'catalogue',
      options: [
        { label: l('Product catalogue', 'Katalog produk'), value: 'catalogue' },
        { label: l('Experiences', 'Pengalaman / trekking'), value: 'experiences' },
      ],
      custom: { tones: { catalogue: 'amber', experiences: 'green' } },
      admin: {
        position: 'sidebar',
        description: l('Catalogue enterprises have products; Lelana has treks.', 'Unit katalog punya produk; Lelana punya paket trekking.'),
      },
    },
    {
      name: 'accentColor',
      label: l('Brand colour', 'Warna khas'),
      type: 'text',
      required: true,
      defaultValue: '#8B2329',
      custom: { widget: 'color' },
      admin: { position: 'sidebar', description: l('Colour for badges and banners.', 'Warna untuk label dan banner.') },
    },
    {
      name: 'order',
      label: l('Sort order', 'Urutan'),
      type: 'number',
      defaultValue: 0,
      admin: { position: 'sidebar', description: l('Lower numbers come first.', 'Angka lebih kecil tampil lebih dulu.') },
    },
  ],
}
