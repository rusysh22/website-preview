import type { Field, GlobalConfig } from 'payload'
import { l, type Bilingual } from '@/lib/l10n'
import { studio, studioModules } from '@/studio/modules'

type FieldDoc = { label: Bilingual; description: Bilingual }
const doc = (en: string, id: string, helpEn: string, helpId: string): FieldDoc => ({
  label: l(en, id),
  description: l(helpEn, helpId),
})

const text = (name: string, d: FieldDoc, required = false): Field => ({
  name,
  type: 'text',
  required,
  label: d.label,
  admin: { description: d.description },
})
const area = (name: string, d: FieldDoc, required = false): Field => ({
  name,
  type: 'textarea',
  required,
  label: d.label,
  admin: { description: d.description },
})
const photo = (name: string, d: FieldDoc): Field => ({
  name,
  type: 'upload',
  relationTo: 'media',
  label: d.label,
  admin: { description: d.description },
})
/** Array of short texts (one `text` per row). */
const textList = (name: string, d: FieldDoc, item: Bilingual): Field => ({
  name,
  type: 'array',
  label: d.label,
  labels: { singular: item, plural: d.label },
  admin: { description: d.description },
  fields: [
    {
      name: 'text',
      type: 'text',
      required: true,
      label: l('Text', 'Teks'),
      admin: { description: l('One line of text.', 'Satu baris teks.') },
    },
  ],
})
const titleText = (itemEn: string, itemId: string): Field[] => [
  text('title', doc('Title', 'Judul', `Title of the ${itemEn}.`, `Judul ${itemId}.`), true),
  area('text', doc('Text', 'Teks', 'One or two sentences.', 'Satu atau dua kalimat.')),
]

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: l('Website settings', 'Pengaturan website'),
  admin: {
    group: studioModules.settings.label,
    description: l('Contact details and texts used on every page.', 'Kontak dan teks yang dipakai di semua halaman.'),
  },
  custom: studio({ module: 'settings', icon: 'SlidersHorizontal', order: 1 }),
  access: { read: () => true },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: l('Header & footer', 'Header & footer'),
          description: l('Texts at the top and bottom of every page.', 'Teks di bagian atas dan bawah setiap halaman.'),
          fields: [
            text(
              'announcement',
              doc('Announcement bar', 'Pengumuman', 'Thin bar above the header. Leave empty to hide.', 'Baris tipis di atas header. Kosongkan untuk menyembunyikan.'),
            ),
            textList(
              'ticker',
              doc('Scrolling highlights', 'Teks berjalan', 'Strip that scrolls under the home page hero.', 'Baris teks berjalan di bawah hero beranda.'),
              l('Highlight', 'Teks'),
            ),
            area('footerBlurb', doc('Footer text', 'Teks footer', 'Short paragraph in the footer.', 'Paragraf singkat di footer.')),
          ],
        },
        {
          label: l('Contact', 'Kontak'),
          description: l('How buyers and guests reach you.', 'Cara pembeli dan tamu menghubungi Anda.'),
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'generalEmail',
                  type: 'email',
                  label: l('General email', 'Email umum'),
                  admin: { description: l('Shown on the contact page.', 'Tampil di halaman kontak.') },
                },
                {
                  ...text('generalPhone', doc('Phone / WhatsApp', 'Telepon / WhatsApp', 'Main phone number.', 'Nomor telepon utama.')),
                  custom: { widget: 'phone' },
                } as Field,
              ],
            },
            area('productionAddress', doc('Production address', 'Alamat produksi', 'Where products are made.', 'Lokasi produksi.')),
            area('shopAddress', doc('Shop address', 'Alamat toko', 'Where buyers can visit.', 'Lokasi toko yang bisa dikunjungi.')),
            text('officeHours', doc('Office hours', 'Jam kerja', 'e.g. Mon–Sat, 08:00–16:00.', 'Misalnya Sen–Sab, 08:00–16:00.')),
            {
              name: 'socials',
              type: 'array',
              label: l('Social media', 'Media sosial'),
              labels: { singular: l('Link', 'Link'), plural: l('Social media', 'Media sosial') },
              admin: { description: l('Links shown in the footer.', 'Link yang tampil di footer.') },
              fields: [
                {
                  type: 'row',
                  fields: [
                    text('label', doc('Name', 'Nama', 'e.g. Instagram.', 'Misalnya Instagram.'), true),
                    text('url', doc('Link', 'Link', 'Full address starting with https://.', 'Alamat lengkap diawali https://.'), true),
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
}

export const HomePage: GlobalConfig = {
  slug: 'home-page',
  label: l('Home page', 'Beranda'),
  admin: {
    group: studioModules.pages.label,
    description: l('Texts and photos on the home page.', 'Teks dan foto di halaman beranda.'),
  },
  custom: studio({ module: 'pages', icon: 'House', order: 1, publicPath: '/' }),
  access: { read: () => true },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: l('Hero', 'Bagian atas'),
          description: l('The first thing visitors see.', 'Yang pertama dilihat pengunjung.'),
          fields: [
            text('heroTitle', doc('Headline', 'Judul utama', 'Large title at the top.', 'Judul besar di bagian atas.'), true),
            area('heroSubtitle', doc('Subtitle', 'Subjudul', 'Sentence under the headline.', 'Kalimat di bawah judul utama.')),
            photo('heroImage', doc('Hero photo', 'Foto utama', 'Large background photo.', 'Foto latar yang besar.')),
          ],
        },
        {
          label: l('Sections', 'Bagian'),
          description: l('Titles and texts of the other home page sections.', 'Judul dan teks bagian lain di beranda.'),
          fields: [
            text('enterprisesTitle', doc('Enterprises title', 'Judul unit usaha', 'Title above the enterprise cards.', 'Judul di atas kartu unit usaha.')),
            area('enterprisesText', doc('Enterprises text', 'Teks unit usaha', 'Sentence under that title.', 'Kalimat di bawah judul tersebut.')),
            text('featuredTitle', doc('Featured title', 'Judul produk unggulan', 'Title above the featured products.', 'Judul di atas produk unggulan.')),
            text('howTitle', doc('“How it works” title', 'Judul “cara pesan”', 'Title of the ordering steps.', 'Judul langkah pemesanan.')),
            {
              name: 'howSteps',
              type: 'array',
              maxRows: 3,
              label: l('Ordering steps', 'Langkah pemesanan'),
              labels: { singular: l('Step', 'Langkah'), plural: l('Ordering steps', 'Langkah pemesanan') },
              admin: { description: l('Up to three steps.', 'Maksimal tiga langkah.') },
              fields: titleText('step', 'langkah'),
            },
            text('impactTitle', doc('Impact title', 'Judul dampak', 'Title of the impact section.', 'Judul bagian dampak.')),
            area('impactText', doc('Impact text', 'Teks dampak', 'Paragraph in the impact section.', 'Paragraf di bagian dampak.')),
            photo('impactImage', doc('Impact photo', 'Foto dampak', 'Photo next to the impact text.', 'Foto di samping teks dampak.')),
            text('lelanaTitle', doc('Treks title', 'Judul trekking', 'Title of the treks banner.', 'Judul banner trekking.')),
            area('lelanaText', doc('Treks text', 'Teks trekking', 'Text in the treks banner.', 'Teks di banner trekking.')),
            photo('lelanaImage', doc('Treks photo', 'Foto trekking', 'Background of the treks banner.', 'Latar banner trekking.')),
          ],
        },
      ],
    },
  ],
}

export const StoryPage: GlobalConfig = {
  slug: 'story-page',
  label: l('Impact & About', 'Dampak & Tentang kami'),
  admin: {
    group: studioModules.pages.label,
    description: l('Texts of the Impact and About pages.', 'Teks halaman Dampak dan Tentang kami.'),
  },
  custom: studio({ module: 'pages', icon: 'HeartHandshake', order: 2, publicPath: '/impact' }),
  access: { read: () => true },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: l('Impact', 'Dampak'),
          description: l('The Impact page.', 'Halaman Dampak.'),
          fields: [
            text('impactTitle', doc('Title', 'Judul', 'Title of the Impact page.', 'Judul halaman Dampak.'), true),
            area('impactIntro', doc('Introduction', 'Pengantar', 'Opening paragraph.', 'Paragraf pembuka.')),
            photo('impactImage', doc('Photo', 'Foto', 'Photo at the top of the page.', 'Foto di bagian atas halaman.')),
            {
              name: 'timeline',
              type: 'array',
              label: l('Timeline', 'Linimasa'),
              labels: { singular: l('Milestone', 'Peristiwa'), plural: l('Timeline', 'Linimasa') },
              admin: { description: l('Key moments, oldest first.', 'Peristiwa penting, dari yang terlama.') },
              fields: [
                {
                  type: 'row',
                  fields: [
                    text('year', doc('Year', 'Tahun', 'e.g. 2004.', 'Misalnya 2004.'), true),
                    text('title', doc('Title', 'Judul', 'Short title of the milestone.', 'Judul singkat peristiwa.'), true),
                  ],
                },
                area('text', doc('Text', 'Teks', 'What happened.', 'Apa yang terjadi.')),
              ],
            },
            {
              name: 'programs',
              type: 'array',
              label: l('Programs', 'Program'),
              labels: { singular: l('Program', 'Program'), plural: l('Programs', 'Program') },
              admin: { description: l('Community programs with a photo.', 'Program komunitas beserta foto.') },
              fields: [
                ...titleText('program', 'program'),
                photo('image', doc('Photo', 'Foto', 'Photo of the program.', 'Foto program.')),
              ],
            },
          ],
        },
        {
          label: l('About', 'Tentang kami'),
          description: l('The About page.', 'Halaman Tentang kami.'),
          fields: [
            text('aboutTitle', doc('Title', 'Judul', 'Title of the About page.', 'Judul halaman Tentang kami.'), true),
            area('aboutLead', doc('Lead', 'Pembuka', 'Large opening sentence.', 'Kalimat pembuka yang besar.')),
            {
              name: 'aboutBody',
              type: 'array',
              label: l('Paragraphs', 'Paragraf'),
              labels: { singular: l('Paragraph', 'Paragraf'), plural: l('Paragraphs', 'Paragraf') },
              admin: { description: l('Body text, one block per paragraph.', 'Isi halaman, satu blok per paragraf.') },
              fields: [area('text', doc('Paragraph', 'Paragraf', 'One paragraph.', 'Satu paragraf.'), true)],
            },
            photo('aboutImage', doc('Photo', 'Foto', 'Photo on the About page.', 'Foto di halaman Tentang kami.')),
            area('quote', doc('Quote', 'Kutipan', 'Highlighted quote.', 'Kutipan yang ditonjolkan.')),
            {
              name: 'values',
              type: 'array',
              label: l('Values', 'Nilai'),
              labels: { singular: l('Value', 'Nilai'), plural: l('Values', 'Nilai') },
              admin: { description: l('What the community stands for.', 'Nilai yang dipegang komunitas.') },
              fields: titleText('value', 'nilai'),
            },
            {
              name: 'partners',
              type: 'array',
              label: l('Partners', 'Mitra'),
              labels: { singular: l('Partner', 'Mitra'), plural: l('Partners', 'Mitra') },
              admin: { description: l('Program partner names.', 'Nama mitra program.') },
              fields: [text('name', doc('Name', 'Nama', 'Partner name.', 'Nama mitra.'), true)],
            },
          ],
        },
      ],
    },
  ],
}

export const BusinessPage: GlobalConfig = {
  slug: 'business-page',
  label: l('For business', 'Untuk bisnis'),
  admin: {
    group: studioModules.pages.label,
    description: l('The B2B page with solutions and starter sets.', 'Halaman B2B berisi solusi dan paket awal.'),
  },
  custom: studio({ module: 'pages', icon: 'Briefcase', order: 3, publicPath: '/business' }),
  access: { read: () => true },
  fields: [
    text('title', doc('Title', 'Judul', 'Title of the page.', 'Judul halaman.'), true),
    area('intro', doc('Introduction', 'Pengantar', 'Paragraph under the title.', 'Paragraf di bawah judul.')),
    {
      name: 'solutions',
      type: 'array',
      minRows: 1,
      maxRows: 6,
      label: l('Solutions', 'Solusi'),
      labels: { singular: l('Solution', 'Solusi'), plural: l('Solutions', 'Solusi') },
      admin: { description: l('One tab per business type.', 'Satu tab per jenis bisnis.') },
      fields: [
        {
          type: 'row',
          fields: [
            text('title', doc('Title', 'Judul', 'e.g. Hotels & resorts.', 'Misalnya Hotel & resor.'), true),
            text('key', doc('Short id', 'ID singkat', 'One word without spaces, e.g. hotels.', 'Satu kata tanpa spasi, misalnya hotels.'), true),
          ],
        },
        area('description', doc('Description', 'Deskripsi', 'What you offer this business type.', 'Penawaran untuk jenis bisnis ini.')),
        photo('image', doc('Photo', 'Foto', 'Photo for this solution.', 'Foto untuk solusi ini.')),
        textList('bullets', doc('Bullet points', 'Poin', 'Short selling points.', 'Poin keunggulan singkat.'), l('Bullet', 'Poin')),
        {
          name: 'starterSet',
          type: 'relationship',
          relationTo: 'products',
          hasMany: true,
          label: l('Starter set', 'Paket awal'),
          admin: {
            description: l(
              'Products added by “Add starter set to quote list”.',
              'Produk yang ditambahkan lewat tombol “Tambah paket awal”.',
            ),
          },
        },
      ],
    },
  ],
}
