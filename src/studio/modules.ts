import { l, type Bilingual, type Tone } from '@/lib/l10n'

/**
 * Studio module registry: the ONLY place where menu groups are declared.
 * Collections and globals point at a module with `custom.studio.module`, and
 * Payload's own admin groups use the same labels (`admin.group`). The Studio
 * home grid, sidebar and breadcrumbs are generated from this + the config.
 */
export type StudioModuleDef = {
  label: Bilingual
  hint: Bilingual
  /** lucide-react icon name (see studio/ui/icons.tsx). */
  icon: string
  tone: Tone
  order: number
}

export const studioModules = {
  inbox: {
    label: l('Inbox', 'Kotak masuk'),
    hint: l('Quote requests, trek inquiries and messages', 'Permintaan penawaran, trekking dan pesan'),
    icon: 'Inbox',
    tone: 'brand',
    order: 1,
  },
  catalogue: {
    label: l('Catalogue', 'Katalog'),
    hint: l('Products, categories and enterprises', 'Produk, kategori dan unit usaha'),
    icon: 'Package',
    tone: 'amber',
    order: 2,
  },
  lelana: {
    label: l('Treks & visits', 'Trekking & kunjungan'),
    hint: l('Munti Lelana experiences', 'Paket pengalaman Munti Lelana'),
    icon: 'Mountain',
    tone: 'green',
    order: 3,
  },
  pages: {
    label: l('Website pages', 'Halaman website'),
    hint: l('Texts and photos on the website', 'Teks dan foto di website'),
    icon: 'PanelsTopLeft',
    tone: 'blue',
    order: 4,
  },
  media: {
    label: l('Photos', 'Foto'),
    hint: l('All uploaded photos', 'Semua foto yang diunggah'),
    icon: 'Images',
    tone: 'violet',
    order: 5,
  },
  settings: {
    label: l('Settings', 'Pengaturan'),
    hint: l('Contacts, addresses and team accounts', 'Kontak, alamat dan akun tim'),
    icon: 'Settings',
    tone: 'gray',
    order: 6,
  },
} satisfies Record<string, StudioModuleDef>

export type StudioModuleId = keyof typeof studioModules

/** How a collection is listed in the Studio. */
export type StudioView = 'table' | 'cards' | 'inbox' | 'media'

/** Studio metadata stored in `custom.studio` of a collection or global. */
export type StudioMeta = {
  module: StudioModuleId
  icon: string
  order: number
  view?: StudioView
  /** Field shown as the record title (defaults to admin.useAsTitle). */
  titleField?: string
  subtitleField?: string
  /** Upload field used as the record thumbnail. */
  imageField?: string
  /** Columns in table view (field paths). */
  columns?: string[]
  /** Select / relationship / checkbox fields offered as list filters. */
  filters?: string[]
  /** Select field whose value is shown as the record's status badge. */
  statusField?: string
  /** Public website path; `{field}` is replaced with the record value. */
  publicPath?: string
  /** Value of `statusField` that means "archived" (offers the Archive bulk action). */
  archiveValue?: string
  /** Long text field the team edits right inside the inbox (e.g. internal notes). */
  notesField?: string
  /** Show on the home "at a glance" panel. */
  glance?: boolean
}

export const studio = (meta: StudioMeta) => ({ studio: meta })
