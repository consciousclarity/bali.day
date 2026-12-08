import type { Field } from 'payload'

/** Turn a title into a URL slug: "Ubud & Tegallalang" -> "ubud-tegallalang". */
export const slugify = (value: string): string =>
  value
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

/** Unique, indexed slug that fills itself from `title` when left empty. */
export const slugField = (from = 'title'): Field => ({
  name: 'slug',
  type: 'text',
  required: true,
  unique: true,
  index: true,
  admin: { position: 'sidebar', description: `Leave empty to generate from ${from}.` },
  hooks: {
    beforeValidate: [
      ({ value, data }) => {
        if (typeof value === 'string' && value.trim()) return slugify(value)
        const source = data?.[from]
        return typeof source === 'string' ? slugify(source) : value
      },
    ],
  },
})

/** SEO overrides; the site falls back to title/excerpt when these are empty. */
export const seoField: Field = {
  name: 'seo',
  type: 'group',
  admin: { position: 'sidebar' },
  fields: [
    { name: 'title', type: 'text', localized: true, maxLength: 70 },
    { name: 'description', type: 'textarea', localized: true, maxLength: 170 },
    { name: 'image', type: 'upload', relationTo: 'media' },
    { name: 'noindex', type: 'checkbox', defaultValue: false },
  ],
}

/** Map point. Stored as plain lat/lng so MapLibre can use it directly. */
export const geoField: Field = {
  name: 'geo',
  type: 'group',
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'lat', type: 'number', min: -9.2, max: -8.0, admin: { step: 0.000001, width: '50%' } },
        { name: 'lng', type: 'number', min: 114.4, max: 115.8, admin: { step: 0.000001, width: '50%' } },
      ],
    },
  ],
  admin: { description: 'Bali only (lat −9.2…−8.0, lng 114.4…115.8).' },
}

/** Where the item came from in the old WordPress site; used for 301 redirects and audits. */
export const legacyField: Field = {
  name: 'legacy',
  type: 'group',
  admin: { position: 'sidebar', description: 'Imported from wp.bali.day' },
  fields: [
    { name: 'wpId', type: 'number', index: true },
    { name: 'url', type: 'text' },
  ],
}

export const statusField: Field = {
  name: 'status',
  type: 'select',
  defaultValue: 'draft',
  options: ['draft', 'published', 'archived'],
  admin: { position: 'sidebar' },
  index: true,
}

/**
 * Translation state of this document in the language being edited. Empty = not translated yet.
 * "Machine" pages are shown but kept out of search engines; "Reviewed" pages are indexed.
 * Set per language with the locale switcher at the top of the edit screen.
 */
export const translationField: Field = {
  name: 'translation',
  type: 'select',
  localized: true,
  options: [
    { label: 'Machine translated (not reviewed)', value: 'machine' },
    { label: 'Reviewed by a person', value: 'reviewed' },
  ],
  admin: { position: 'sidebar', description: 'For Indonesian and French: switch to Reviewed once a person has checked this translation.' },
}
