import type { CollectionConfig } from 'payload'
import { l, showIf } from '@/lib/l10n'
import { studio, studioModules } from '@/studio/modules'

const ro = (description: ReturnType<typeof l>) => ({ readOnly: true, description })

export const Inquiries: CollectionConfig = {
  slug: 'inquiries',
  labels: { singular: l('Request', 'Permintaan'), plural: l('Requests', 'Permintaan') },
  admin: {
    useAsTitle: 'reference',
    group: studioModules.inbox.label,
    defaultColumns: ['reference', 'type', 'name', 'company', 'routedTo', 'status', 'createdAt'],
    listSearchableFields: ['reference', 'name', 'email', 'company'],
    description: l(
      'Quote requests, trek inquiries and contact messages sent from the website.',
      'Permintaan penawaran, pertanyaan trekking dan pesan kontak dari website.',
    ),
  },
  custom: studio({
    module: 'inbox',
    icon: 'Inbox',
    order: 1,
    view: 'inbox',
    titleField: 'name',
    subtitleField: 'reference',
    columns: ['reference', 'type', 'name', 'company', 'status', 'createdAt'],
    filters: ['status', 'type'],
    statusField: 'status',
    archiveValue: 'closed',
    notesField: 'internalNotes',
    glance: true,
  }),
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
        {
          name: 'reference',
          label: l('Reference', 'Nomor referensi'),
          type: 'text',
          required: true,
          unique: true,
          admin: ro(l('Number the buyer received, e.g. MG-261201-AB12.', 'Nomor yang diterima pembeli, misalnya MG-261201-AB12.')),
        },
        {
          name: 'type',
          label: l('Request type', 'Jenis permintaan'),
          type: 'select',
          required: true,
          options: [
            { label: l('Quote request', 'Permintaan penawaran'), value: 'quote' },
            { label: l('Trek inquiry', 'Pertanyaan trekking'), value: 'trek' },
            { label: l('Contact message', 'Pesan kontak'), value: 'contact' },
          ],
          custom: { tones: { quote: 'brand', trek: 'green', contact: 'blue' } },
          admin: ro(l('Which website form was used.', 'Form website yang dipakai.')),
        },
        {
          name: 'status',
          label: l('Status', 'Status'),
          type: 'select',
          defaultValue: 'new',
          options: [
            { label: l('New', 'Baru'), value: 'new' },
            { label: l('In progress', 'Diproses'), value: 'in_progress' },
            { label: l('Quote sent', 'Penawaran dikirim'), value: 'quoted' },
            { label: l('Confirmed', 'Deal'), value: 'won' },
            { label: l('Closed', 'Selesai'), value: 'closed' },
          ],
          custom: {
            tones: { new: 'red', in_progress: 'amber', quoted: 'blue', won: 'green', closed: 'gray' },
            /** Rendered as a step bar in the Studio inbox. */
            widget: 'steps',
          },
          admin: {
            description: l(
              'Where this request is in the follow-up.',
              'Sampai mana permintaan ini ditindaklanjuti.',
            ),
          },
        },
      ],
    },
    {
      name: 'routedTo',
      label: l('Sent to teams', 'Dikirim ke tim'),
      type: 'text',
      hasMany: true,
      admin: ro(l('Teams that received this request by email.', 'Tim yang menerima permintaan ini lewat email.')),
    },
    {
      type: 'collapsible',
      label: l('Contact details', 'Data kontak'),
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'name',
              label: l('Name', 'Nama'),
              type: 'text',
              required: true,
              admin: { description: l('Name of the sender.', 'Nama pengirim.') },
            },
            {
              name: 'company',
              label: l('Company', 'Perusahaan'),
              type: 'text',
              admin: { description: l('Company or hotel, if given.', 'Perusahaan atau hotel, jika diisi.') },
            },
          ],
        },
        {
          type: 'row',
          fields: [
            {
              name: 'email',
              label: l('Email', 'Email'),
              type: 'email',
              required: true,
              admin: { description: l('Reply to this address.', 'Balas ke alamat ini.') },
            },
            {
              name: 'whatsapp',
              label: l('WhatsApp', 'WhatsApp'),
              type: 'text',
              admin: { description: l('Phone number for WhatsApp, if given.', 'Nomor WhatsApp, jika diisi.') },
              custom: { widget: 'phone' },
            },
            {
              name: 'country',
              label: l('Country', 'Negara'),
              type: 'text',
              admin: { description: l('Where the buyer is based.', 'Asal negara pembeli.') },
            },
          ],
        },
        {
          type: 'row',
          fields: [
            {
              name: 'purpose',
              label: l('Purpose', 'Keperluan'),
              type: 'text',
              admin: { description: l('What the order is for.', 'Untuk apa pesanan ini.') },
            },
            {
              name: 'neededBy',
              label: l('Needed by', 'Dibutuhkan tanggal'),
              type: 'text',
              admin: { description: l('Date the buyer needs the goods.', 'Tanggal barang dibutuhkan pembeli.') },
            },
          ],
        },
        {
          name: 'notes',
          label: l('Message', 'Pesan'),
          type: 'textarea',
          admin: { description: l('What the buyer wrote.', 'Pesan yang ditulis pembeli.') },
        },
      ],
    },
    {
      name: 'items',
      label: l('Requested products', 'Produk yang diminta'),
      type: 'array',
      ...showIf('type', 'quote'),
      admin: {
        ...showIf('type', 'quote').admin,
        description: l('Products and quantities in the quote list.', 'Produk dan jumlah di daftar penawaran.'),
      },
      labels: { singular: l('Item', 'Item'), plural: l('Requested products', 'Produk yang diminta') },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'enterprise',
              label: l('Enterprise', 'Unit usaha'),
              type: 'text',
              admin: { description: l('Team that makes it.', 'Tim yang membuat.') },
            },
            {
              name: 'code',
              label: l('Code', 'Kode'),
              type: 'text',
              admin: { description: l('Product code.', 'Kode produk.') },
            },
            {
              name: 'product',
              label: l('Product', 'Produk'),
              type: 'text',
              admin: { description: l('Product name.', 'Nama produk.') },
            },
          ],
        },
        {
          type: 'row',
          fields: [
            {
              name: 'variant',
              label: l('Option', 'Pilihan'),
              type: 'text',
              admin: { description: l('Chosen colour or option.', 'Warna atau pilihan yang dipilih.') },
            },
            {
              name: 'finish',
              label: l('Finish', 'Finishing'),
              type: 'text',
              admin: { description: l('Chosen finish.', 'Finishing yang dipilih.') },
            },
            {
              name: 'qty',
              label: l('Quantity', 'Jumlah'),
              type: 'number',
              admin: { description: l('How many the buyer wants.', 'Jumlah yang diminta pembeli.') },
            },
            {
              name: 'unit',
              label: l('Unit', 'Satuan'),
              type: 'text',
              admin: { description: l('pcs, packs, kg…', 'pcs, pak, kg…') },
            },
            {
              name: 'belowMoq',
              label: l('Below minimum', 'Di bawah minimum'),
              type: 'checkbox',
              admin: {
                description: l('Quantity is lower than the minimum order.', 'Jumlah lebih kecil dari minimum pemesanan.'),
              },
            },
          ],
        },
      ],
    },
    {
      name: 'trek',
      label: l('Trek details', 'Detail trekking'),
      type: 'group',
      ...showIf('type', 'trek'),
      admin: {
        ...showIf('type', 'trek').admin,
        description: l('What the group asked for.', 'Yang diminta rombongan.'),
      },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'experience',
              label: l('Experience', 'Paket'),
              type: 'text',
              admin: { description: l('Chosen trek or visit.', 'Paket trekking atau kunjungan yang dipilih.') },
            },
            {
              name: 'date',
              label: l('Preferred date', 'Tanggal pilihan'),
              type: 'text',
              admin: { description: l('Date the group would like.', 'Tanggal yang diinginkan rombongan.') },
            },
            {
              name: 'groupSize',
              label: l('Group size', 'Jumlah orang'),
              type: 'number',
              admin: { description: l('Number of guests.', 'Jumlah tamu.') },
            },
          ],
        },
        {
          type: 'row',
          fields: [
            {
              name: 'pickupArea',
              label: l('Pickup area', 'Area penjemputan'),
              type: 'text',
              admin: { description: l('Where the group stays.', 'Lokasi menginap rombongan.') },
            },
            {
              name: 'hotel',
              label: l('Hotel', 'Hotel'),
              type: 'text',
              admin: { description: l('Hotel name for pickup.', 'Nama hotel untuk penjemputan.') },
            },
          ],
        },
      ],
    },
    {
      name: 'topic',
      label: l('Topic', 'Topik'),
      type: 'text',
      ...showIf('type', 'contact'),
      admin: {
        ...showIf('type', 'contact').admin,
        description: l('Topic chosen in the contact form.', 'Topik yang dipilih di form kontak.'),
      },
    },
    {
      name: 'internalNotes',
      label: l('Internal notes', 'Catatan internal'),
      type: 'textarea',
      admin: {
        description: l('Only visible to the team, never to the buyer.', 'Hanya terlihat oleh tim, tidak oleh pembeli.'),
      },
    },
  ],
}
