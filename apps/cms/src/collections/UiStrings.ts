import type { CollectionConfig } from 'payload'
import { isLoggedIn } from '../access'
import { syncStrings, translate } from '../i18n/tasks'

/**
 * Interface text of the website (menus, headings, labels, calendar explanations), one entry per key.
 * The English source comes from the website code and is synced by the `sync-strings` task;
 * translations are filled by the `translate` task (DeepL) and corrected here by reviewers.
 * Switch the language at the top of the edit screen to edit Indonesian or French.
 */
export const UiStrings: CollectionConfig = {
  slug: 'ui-strings',
  labels: { singular: 'Interface text', plural: 'Interface texts' },
  admin: {
    useAsTitle: 'key',
    defaultColumns: ['key', 'source', 'text', 'translation'],
    group: 'Translations',
    listSearchableFields: ['key', 'source'],
    pagination: { defaultLimit: 100 },
  },
  access: { read: () => true, create: isLoggedIn, update: isLoggedIn, delete: isLoggedIn },
  defaultSort: 'key',
  endpoints: [
    {
      // POST /api/ui-strings/run-translation (logged-in editors or an editor API key): sync the
      // interface texts, then machine-translate anything missing. Runs in the background.
      path: '/run-translation',
      method: 'post',
      handler: async (req) => {
        if (!req.user) return Response.json({ error: 'Log in first' }, { status: 401 })
        void (async () => {
          try { await syncStrings(req.payload); await translate(req.payload) } catch (e) { req.payload.logger.error(`[i18n] ${(e as Error).message}`) }
        })()
        return Response.json({ started: true }, { status: 202 })
      },
    },
  ],
  fields: [
    { name: 'key', type: 'text', required: true, unique: true, index: true, admin: { readOnly: true } },
    { name: 'source', type: 'textarea', required: true, admin: { readOnly: true, description: 'English original from the website code.' } },
    { name: 'text', type: 'textarea', localized: true, admin: { description: 'The translation shown on the site in this language. Keep {placeholders} as they are.' } },
    {
      name: 'translation',
      type: 'select',
      localized: true,
      options: [
        { label: 'Machine translated (not reviewed)', value: 'machine' },
        { label: 'Reviewed by a person', value: 'reviewed' },
      ],
      admin: { position: 'sidebar' },
    },
    { name: 'sourceChanged', type: 'checkbox', defaultValue: false, admin: { position: 'sidebar', description: 'The English changed since this was translated; check the translation.' } },
    { name: 'context', type: 'text', admin: { position: 'sidebar', description: 'Where the text appears.' } },
  ],
}
