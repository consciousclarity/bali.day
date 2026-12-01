import type { CollectionConfig } from 'payload'
import { isLoggedIn, publishedOrLoggedIn } from '../access'
import { seoField, slugField, statusField } from '../fields'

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
    { name: 'body', type: 'richText', localized: true },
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
