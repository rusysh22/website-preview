import { postgresAdapter } from '@payloadcms/db-postgres'
import { sqliteAdapter } from '@payloadcms/db-sqlite'
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'
import { en } from '@payloadcms/translations/languages/en'
import { id } from '@payloadcms/translations/languages/id'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { Enterprises } from './collections/Enterprises'
import { Categories } from './collections/Categories'
import { Products } from './collections/Products'
import { Experiences } from './collections/Experiences'
import { Inquiries } from './collections/Inquiries'
import { BusinessPage, HomePage, SiteSettings, StoryPage } from './globals'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

// Local preview: SQLite file + /media folder. On Vercel: Postgres (e.g. Neon) + Vercel Blob,
// picked automatically from the environment variables.
const databaseUrl = process.env.DATABASE_URL || 'file:./muntigunung.db'
const usePostgres = /^postgres(ql)?:\/\//.test(databaseUrl)
const blobToken = process.env.BLOB_READ_WRITE_TOKEN

if (process.env.VERCEL && !usePostgres) {
  throw new Error(
    'DATABASE_URL must be a Postgres connection string on Vercel (SQLite files cannot be used there). See README → Deploy to Vercel.',
  )
}

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
    meta: {
      titleSuffix: ' · Muntigunung CMS',
      icons: [{ rel: 'icon', type: 'image/png', url: '/logo.png' }],
    },
    components: {
      graphics: {
        Logo: '/components/admin/Brand#Logo',
        Icon: '/components/admin/Brand#Icon',
      },
      beforeDashboard: ['/components/admin/Brand#Welcome'],
    },
  },
  collections: [Products, Categories, Enterprises, Experiences, Inquiries, Media, Users],
  globals: [HomePage, StoryPage, BusinessPage, SiteSettings],
  // Admin UI language follows the user's choice; every label in the config is bilingual (src/lib/l10n.ts).
  i18n: { supportedLanguages: { en, id }, fallbackLanguage: 'en' },
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: usePostgres
    ? postgresAdapter({ pool: { connectionString: databaseUrl } })
    : sqliteAdapter({ client: { url: databaseUrl } }),
  sharp,
  plugins: [
    vercelBlobStorage({
      enabled: Boolean(blobToken),
      token: blobToken,
      collections: { media: { disablePayloadAccessControl: true } },
      // Admin uploads go straight from the browser to Blob (Vercel functions cap request bodies at 4.5 MB).
      clientUploads: true,
    }),
  ],
})
