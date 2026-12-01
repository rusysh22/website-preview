import { sqliteAdapter } from '@payloadcms/db-sqlite'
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
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: sqliteAdapter({
    client: {
      url: process.env.DATABASE_URL || 'file:./muntigunung.db',
    },
  }),
  sharp,
  plugins: [],
})
