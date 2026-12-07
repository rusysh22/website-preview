import type { CollectionConfig } from 'payload'
import { l } from '@/lib/l10n'
import { studio, studioModules } from '@/studio/modules'
import { autoSlug } from './hooks'

export const BUSINESS_USES = [
  { label: l('Hotels & resorts', 'Hotel & resor'), value: 'hotels' },
  { label: l('Corporate gifts', 'Hadiah perusahaan'), value: 'gifts' },
  { label: l('Retail & stockists', 'Toko & reseller'), value: 'retail' },
  { label: l('Custom production', 'Produksi khusus'), value: 'custom' },
]

export const Products: CollectionConfig = {
  slug: 'products',
  labels: { singular: l('Product', 'Produk'), plural: l('Products', 'Produk') },
  admin: {
    useAsTitle: 'name',
    group: studioModules.catalogue.label,
    defaultColumns: ['name', 'code', 'enterprise', 'category', 'status', 'featured'],
    listSearchableFields: ['name', 'code'],
    description: l(
      'Prices are never shown on the website. Buyers request a quote instead.',
      'Harga tidak pernah tampil di website. Pembeli mengirim permintaan penawaran.',
    ),
  },
  custom: studio({
    module: 'catalogue',
    icon: 'Package',
    order: 1,
    view: 'cards',
    subtitleField: 'code',
    imageField: 'images',
    columns: ['name', 'code', 'enterprise', 'category', 'status', 'featured'],
    filters: ['enterprise', 'category', 'status', 'featured'],
    statusField: 'status',
    archiveValue: 'hidden',
    publicPath: '/product/{slug}',
    glance: true,
  }),
  access: { read: () => true },
  defaultSort: 'order',
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: l('Details', 'Detail'),
          description: l('What buyers read about the product.', 'Informasi produk yang dibaca pembeli.'),
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'name',
                  label: l('Product name', 'Nama produk'),
                  type: 'text',
                  required: true,
                  admin: { description: l('Shown as the title on the website.', 'Tampil sebagai judul di website.') },
                },
                {
                  name: 'code',
                  label: l('Product code', 'Kode produk'),
                  type: 'text',
                  required: true,
                  admin: {
                    description: l('Code from the price list, e.g. SC21B.', 'Kode dari daftar harga, misalnya SC21B.'),
                  },
                },
              ],
            },
            {
              name: 'shortDescription',
              label: l('Short description', 'Deskripsi singkat'),
              type: 'textarea',
              required: true,
              admin: {
                description: l(
                  'One or two sentences shown on product cards.',
                  'Satu atau dua kalimat yang tampil di kartu produk.',
                ),
              },
            },
            {
              name: 'description',
              label: l('Full description', 'Deskripsi lengkap'),
              type: 'textarea',
              admin: {
                description: l('Longer story shown on the product page.', 'Cerita lebih panjang di halaman produk.'),
              },
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'material',
                  label: l('Material', 'Bahan'),
                  type: 'text',
                  admin: { description: l('e.g. Organic cotton, natural dye.', 'Misalnya katun organik, pewarna alami.') },
                },
                {
                  name: 'size',
                  label: l('Size', 'Ukuran'),
                  type: 'text',
                  admin: { description: l('e.g. 200 × 110 cm.', 'Misalnya 200 × 110 cm.') },
                },
              ],
            },
            {
              name: 'leadTime',
              label: l('Production time', 'Waktu produksi'),
              type: 'text',
              admin: {
                description: l('e.g. 2–3 weeks for 20–50 pcs.', 'Misalnya 2–3 minggu untuk 20–50 pcs.'),
              },
            },
            {
              name: 'care',
              label: l('Care instructions', 'Cara perawatan'),
              type: 'textarea',
              admin: { description: l('How to wash or store it.', 'Cara mencuci atau menyimpan produk.') },
            },
          ],
        },
        {
          label: l('Photos', 'Foto'),
          description: l(
            'The first photo is the main image; the second shows on hover.',
            'Foto pertama jadi foto utama; foto kedua muncul saat kursor diarahkan.',
          ),
          fields: [
            {
              name: 'images',
              label: l('Product photos', 'Foto produk'),
              type: 'upload',
              relationTo: 'media',
              hasMany: true,
              required: true,
              admin: {
                description: l(
                  'Drag to reorder. The first photo is used as the main image.',
                  'Geser untuk mengubah urutan. Foto pertama dipakai sebagai foto utama.',
                ),
              },
            },
          ],
        },
        {
          label: l('Options & order', 'Pilihan & pemesanan'),
          description: l('Colours, finishes and minimum order.', 'Warna, finishing dan minimum pemesanan.'),
          fields: [
            {
              name: 'variants',
              label: l('Colours / options', 'Warna / pilihan'),
              type: 'array',
              labels: { singular: l('Option', 'Pilihan'), plural: l('Colours / options', 'Warna / pilihan') },
              admin: {
                description: l(
                  'Colours, flavours or sizes the buyer can pick.',
                  'Warna, rasa atau ukuran yang bisa dipilih pembeli.',
                ),
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'label',
                      label: l('Name', 'Nama'),
                      type: 'text',
                      required: true,
                      admin: { description: l('e.g. Indigo, Natural.', 'Misalnya Indigo, Natural.') },
                    },
                    {
                      name: 'swatch',
                      label: l('Colour', 'Warna'),
                      type: 'text',
                      admin: {
                        description: l('Optional colour dot, e.g. #1F2A4F.', 'Opsional, titik warna misalnya #1F2A4F.'),
                      },
                      custom: { widget: 'color' },
                    },
                  ],
                },
                {
                  name: 'image',
                  label: l('Photo', 'Foto'),
                  type: 'upload',
                  relationTo: 'media',
                  admin: {
                    description: l('Optional. Shown when this option is selected.', 'Opsional. Tampil saat pilihan ini dipilih.'),
                  },
                },
              ],
            },
            {
              name: 'finishes',
              label: l('Finishes', 'Finishing'),
              type: 'array',
              labels: { singular: l('Finish', 'Finishing'), plural: l('Finishes', 'Finishing') },
              admin: {
                description: l('e.g. With fringe, Without fringe.', 'Misalnya dengan rumbai, tanpa rumbai.'),
              },
              fields: [
                {
                  name: 'label',
                  label: l('Name', 'Nama'),
                  type: 'text',
                  required: true,
                  admin: { description: l('Name of the finish.', 'Nama finishing.') },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'moqQty',
                  label: l('Minimum order (wholesale)', 'Minimum pemesanan (grosir)'),
                  type: 'number',
                  min: 1,
                  admin: { description: l('Leave empty if not confirmed yet.', 'Kosongkan jika belum pasti.') },
                },
                {
                  name: 'unit',
                  label: l('Unit', 'Satuan'),
                  type: 'text',
                  defaultValue: 'pcs',
                  required: true,
                  admin: { description: l('e.g. pcs, packs, kg.', 'Misalnya pcs, pak, kg.') },
                },
              ],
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
      admin: {
        position: 'sidebar',
        description: l(
          'Last part of the product link. Filled from the name if left empty.',
          'Bagian akhir link produk. Diisi otomatis dari nama jika kosong.',
        ),
      },
    },
    {
      name: 'status',
      label: l('Visibility', 'Tampil di website'),
      type: 'select',
      defaultValue: 'published',
      required: true,
      options: [
        { label: l('Shown', 'Tampil'), value: 'published' },
        { label: l('Hidden', 'Disembunyikan'), value: 'hidden' },
      ],
      custom: { tones: { published: 'green', hidden: 'gray' } },
      admin: {
        position: 'sidebar',
        description: l('Hidden products stay saved but are not on the website.', 'Produk tersembunyi tetap tersimpan tapi tidak tampil.'),
      },
    },
    {
      name: 'enterprise',
      label: l('Enterprise', 'Unit usaha'),
      type: 'relationship',
      relationTo: 'enterprises',
      required: true,
      filterOptions: { type: { equals: 'catalogue' } },
      admin: {
        position: 'sidebar',
        description: l('Which team makes this product.', 'Tim yang membuat produk ini.'),
      },
    },
    {
      name: 'category',
      label: l('Category', 'Kategori'),
      type: 'relationship',
      relationTo: 'categories',
      required: true,
      admin: { position: 'sidebar', description: l('Used for shop filters.', 'Dipakai untuk filter di toko.') },
    },
    {
      name: 'featured',
      label: l('Featured on home page', 'Unggulan di beranda'),
      type: 'checkbox',
      defaultValue: false,
      admin: { position: 'sidebar', description: l('Shown in the home page carousel.', 'Tampil di carousel beranda.') },
    },
    {
      name: 'isNew',
      label: l('Mark as new', 'Tandai baru'),
      type: 'checkbox',
      defaultValue: false,
      admin: { position: 'sidebar', description: l('Adds a “New” label to the card.', 'Menambah label “Baru” di kartu produk.') },
    },
    {
      name: 'forBusiness',
      label: l('Good for', 'Cocok untuk'),
      type: 'select',
      hasMany: true,
      options: BUSINESS_USES,
      admin: {
        position: 'sidebar',
        description: l('Business types this product suits.', 'Jenis bisnis yang cocok dengan produk ini.'),
      },
    },
    {
      name: 'tags',
      label: l('Search keywords', 'Kata kunci pencarian'),
      type: 'text',
      hasMany: true,
      admin: {
        position: 'sidebar',
        description: l('Extra words buyers might search for.', 'Kata tambahan yang mungkin dicari pembeli.'),
      },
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
