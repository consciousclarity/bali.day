import type { CollectionConfig } from 'payload'
import { isLoggedIn, publishedOrLoggedIn } from '../access'
import { seoField, slugField, statusField, translationField } from '../fields'

/** "Things to do" categories: temples, waterfalls, snorkelling, cooking classes… */
export const Categories: CollectionConfig = {
  slug: 'categories',
  admin: { useAsTitle: 'title', group: 'Content' },
  access: { read: () => true, create: isLoggedIn, update: isLoggedIn, delete: isLoggedIn },
  fields: [
    { name: 'title', type: 'text', required: true, localized: true },
    slugField(),
    { name: 'description', type: 'textarea', localized: true },
    { name: 'icon', type: 'text', admin: { description: 'Icon name used by the frontend.' } },
  ],
}

export const Faqs: CollectionConfig = {
  slug: 'faqs',
  labels: { singular: 'FAQ', plural: 'FAQs' },
  admin: { useAsTitle: 'question', defaultColumns: ['question', 'topic', 'order', 'status'], group: 'Content' },
  access: { read: publishedOrLoggedIn, create: isLoggedIn, update: isLoggedIn, delete: isLoggedIn },
  defaultSort: 'order',
  fields: [
    { name: 'question', type: 'text', required: true, localized: true },
    { name: 'answer', type: 'richText', required: true, localized: true },
    statusField,
    {
      name: 'topic',
      type: 'select',
      options: ['arriving', 'getting-around', 'money', 'culture', 'health-safety', 'booking', 'other'],
      index: true,
    },
    { name: 'order', type: 'number', defaultValue: 0 },
  ],
}

export const Pages: CollectionConfig = {
  slug: 'pages',
  admin: { useAsTitle: 'title', group: 'Content' },
  access: { read: publishedOrLoggedIn, create: isLoggedIn, update: isLoggedIn, delete: isLoggedIn },
  fields: [
    { name: 'title', type: 'text', required: true, localized: true },
    slugField(),
    statusField,
    translationField,
    {
      name: 'section',
      type: 'select',
      options: [{ label: 'Living in Bali guide (/living/…)', value: 'living' }],
      index: true,
      admin: { position: 'sidebar', description: 'Empty: the page lives at /<slug>/.' },
    },
    { name: 'order', type: 'number', defaultValue: 0, admin: { position: 'sidebar' } },
    { name: 'excerpt', type: 'textarea', localized: true, admin: { description: 'One or two sentences for lists and search results.' } },
    {
      name: 'lastChecked',
      type: 'date',
      admin: { position: 'sidebar', date: { pickerAppearance: 'dayOnly' }, description: 'When the facts were last checked against the sources. Shown on the page.' },
    },
    { name: 'body', type: 'richText', localized: true },
    {
      name: 'sources',
      type: 'array',
      admin: { description: 'Official sources the facts come from.' },
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'url', type: 'text' },
      ],
    },
    seoField,
  ],
}

/** Old WordPress URL -> new URL. The web app applies these as 301s. */
export const Redirects: CollectionConfig = {
  slug: 'redirects',
  admin: { useAsTitle: 'from', defaultColumns: ['from', 'to', 'code'], group: 'Admin' },
  access: { read: () => true, create: isLoggedIn, update: isLoggedIn, delete: isLoggedIn },
  fields: [
    { name: 'from', type: 'text', required: true, unique: true, index: true, admin: { description: 'Path only, e.g. /en/tour/bali-highlights-tour/' } },
    { name: 'to', type: 'text', required: true },
    { name: 'code', type: 'select', defaultValue: '301', options: ['301', '302', '410'] },
  ],
}
