import type { CollectionConfig } from 'payload'
import { l } from '@/lib/l10n'
import { studio, studioModules } from '@/studio/modules'
import { autoSlug } from './hooks'

export const Experiences: CollectionConfig = {
  slug: 'experiences',
  labels: { singular: l('Trek or visit', 'Paket'), plural: l('Treks & visits', 'Paket trekking & kunjungan') },
  admin: {
    useAsTitle: 'name',
    group: studioModules.lelana.label,
    defaultColumns: ['name', 'level', 'duration', 'order'],
    description: l(
      'Treks and production visits. Groups send an inquiry; the Lelana team confirms manually.',
      'Trekking dan kunjungan produksi. Rombongan mengirim pertanyaan; tim Lelana mengonfirmasi manual.',
    ),
  },
  custom: studio({
    module: 'lelana',
    icon: 'Mountain',
    order: 1,
    view: 'cards',
    subtitleField: 'duration',
    imageField: 'image',
    columns: ['name', 'level', 'duration', 'order'],
    publicPath: '/experiences',
  }),
  access: { read: () => true },
  defaultSort: 'order',
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: l('Details', 'Detail'),
          description: l('What guests read before they book.', 'Informasi yang dibaca tamu sebelum memesan.'),
          fields: [
            {
              name: 'name',
              label: l('Name', 'Nama paket'),
              type: 'text',
              required: true,
              admin: { description: l('e.g. Moderate trek.', 'Misalnya Moderate trek.') },
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'level',
                  label: l('Difficulty', 'Tingkat kesulitan'),
                  type: 'text',
                  admin: { description: l('e.g. Moderate, Easy.', 'Misalnya Sedang, Mudah.') },
                },
                {
                  name: 'duration',
                  label: l('Duration', 'Durasi'),
                  type: 'text',
                  admin: { description: l('e.g. Full day, about 10 hours.', 'Misalnya seharian, sekitar 10 jam.') },
                },
              ],
            },
            {
              name: 'shortDescription',
              label: l('Short description', 'Deskripsi singkat'),
              type: 'textarea',
              required: true,
              admin: { description: l('One or two sentences on the card.', 'Satu atau dua kalimat di kartu.') },
            },
            {
              name: 'description',
              label: l('Full description', 'Deskripsi lengkap'),
              type: 'textarea',
              admin: { description: l('Longer text on the treks page.', 'Teks lebih panjang di halaman trekking.') },
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'groupMin',
                  label: l('Minimum guests', 'Minimal tamu'),
                  type: 'number',
                  defaultValue: 2,
                  admin: { description: l('Smallest group accepted.', 'Jumlah rombongan terkecil.') },
                },
                {
                  name: 'groupMax',
                  label: l('Maximum guests', 'Maksimal tamu'),
                  type: 'number',
                  defaultValue: 10,
                  admin: { description: l('Largest group accepted.', 'Jumlah rombongan terbesar.') },
                },
              ],
            },
          ],
        },
        {
          label: l('Day plan', 'Jadwal'),
          description: l('Itinerary and what is included.', 'Jadwal perjalanan dan fasilitas.'),
          fields: [
            {
              name: 'itinerary',
              label: l('Itinerary', 'Jadwal perjalanan'),
              type: 'array',
              labels: { singular: l('Stop', 'Kegiatan'), plural: l('Itinerary', 'Jadwal perjalanan') },
              admin: { description: l('Time and activity, in order.', 'Jam dan kegiatan, berurutan.') },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'time',
                      label: l('Time', 'Jam'),
                      type: 'text',
                      required: true,
                      admin: { description: l('e.g. 06:30.', 'Misalnya 06:30.') },
                    },
                    {
                      name: 'text',
                      label: l('Activity', 'Kegiatan'),
                      type: 'text',
                      required: true,
                      admin: { description: l('What happens at this time.', 'Kegiatan pada jam ini.') },
                    },
                  ],
                },
              ],
            },
            {
              name: 'includes',
              label: l('What’s included', 'Termasuk'),
              type: 'array',
              labels: { singular: l('Item', 'Item'), plural: l('What’s included', 'Termasuk') },
              admin: { description: l('e.g. Hotel pickup, breakfast.', 'Misalnya jemput hotel, sarapan.') },
              fields: [
                {
                  name: 'text',
                  label: l('Item', 'Item'),
                  type: 'text',
                  required: true,
                  admin: { description: l('One included item.', 'Satu fasilitas yang termasuk.') },
                },
              ],
            },
          ],
        },
        {
          label: l('Photos', 'Foto'),
          description: l('Main photo and gallery.', 'Foto utama dan galeri.'),
          fields: [
            {
              name: 'image',
              label: l('Main photo', 'Foto utama'),
              type: 'upload',
              relationTo: 'media',
              required: true,
              admin: { description: l('Shown on the trek card.', 'Tampil di kartu paket.') },
            },
            {
              name: 'gallery',
              label: l('Gallery', 'Galeri'),
              type: 'upload',
              relationTo: 'media',
              hasMany: true,
              admin: { description: l('Extra photos on the treks page.', 'Foto tambahan di halaman trekking.') },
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
      hooks: { beforeValidate: [autoSlug('name')] },
      admin: { position: 'sidebar', description: l('Filled from the name if left empty.', 'Diisi otomatis dari nama jika kosong.') },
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
