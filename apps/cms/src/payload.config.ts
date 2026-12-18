import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { buildConfig } from 'payload'
import sharp from 'sharp'

import { Destinations } from './collections/Destinations'
import { Events } from './collections/Events'
import { Media } from './collections/Media'
import { Categories, Faqs, Pages, Redirects } from './collections/Taxonomies'
import { Notices } from './collections/Notices'
import { News } from './collections/News'
import { startNewsFetcher } from './news/fetch'
import { UiStrings } from './collections/UiStrings'
import { Temples } from './collections/Temples'
import { Places } from './collections/Places'
import { Tours } from './collections/Tours'
import { Users } from './collections/Users'
import { importWordPress } from './import/wordpress'
import { runTasks } from './tasks'
import { migrations } from './migrations'

const dirname = path.dirname(fileURLToPath(import.meta.url))

const required = (name: string): string => {
  const value = process.env[name]
  if (!value && process.env.NODE_ENV === 'production') {
    throw new Error(`Missing environment variable ${name}`)
  }
  return value ?? ''
}

const corsOrigins = (process.env.CORS_ORIGINS ?? '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean)

export default buildConfig({
  serverURL: process.env.PAYLOAD_PUBLIC_SERVER_URL || undefined,
  secret: required('PAYLOAD_SECRET') || 'dev-only-secret-change-me',
  admin: {
    user: Users.slug,
    meta: { titleSuffix: ' · Bali Day CMS' },
    importMap: { baseDir: path.resolve(dirname) },
  },
  collections: [Tours, Destinations, Events, Temples, Places, Notices, News, Categories, Faqs, Pages, Media, Redirects, UiStrings, Users],
  editor: lexicalEditor(),
  localization: {
    locales: [
      { code: 'en', label: 'English' },
      { code: 'id', label: 'Bahasa Indonesia' },
      { code: 'de', label: 'Deutsch' },
      { code: 'fr', label: 'Français' },
      { code: 'zh', label: '中文（简体）' },
      { code: 'ko', label: '한국어' },
      { code: 'ja', label: '日本語' },
      { code: 'ru', label: 'Русский' },
      { code: 'es', label: 'Español' },
    ],
    defaultLocale: 'en',
    fallback: true,
  },
  db: postgresAdapter({
    pool: { connectionString: required('DATABASE_URI') },
    // Schema changes go through committed migrations, never automatic pushes in production.
    push: process.env.NODE_ENV !== 'production',
    migrationDir: path.resolve(dirname, 'migrations'),
    // Pending migrations run automatically when the production server starts.
    prodMigrations: migrations,
  }),
  cors: corsOrigins,
  csrf: corsOrigins,
  sharp,
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  graphQL: { disable: true },
  // One-off content import from the old WordPress site; enable with WP_IMPORT=true.
  onInit: async (payload) => {
    await runTasks(payload, process.env.CMS_TASKS)
    startNewsFetcher(payload)
    if (process.env.WP_IMPORT !== 'true') return
    importWordPress(payload, process.env.WP_IMPORT_URL || 'https://wp.bali.day').catch((error) =>
      payload.logger.error(`[wp-import] failed: ${(error as Error).message}`),
    )
  },
})
