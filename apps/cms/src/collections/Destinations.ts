import type { CollectionConfig } from 'payload'
import { isLoggedIn, publishedOrLoggedIn } from '../access'
import { geoField, legacyField, seoField, slugField, statusField } from '../fields'
import { translationField } from '../fields'

export const REGENCIES = [
  'badung',
  'bangli',
  'buleleng',
  'denpasar',
  'gianyar',
  'jembrana',
  'karangasem',
  'klungkung',
  'tabanan',
] as const

/** Regencies and towns. A town points to its regency through `parent`. */
export const Destinations: CollectionConfig = {
  slug: 'destinations',
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'regency', 'parent', 'status'], group: 'Content' },
  access: { read: publishedOrLoggedIn, create: isLoggedIn, update: isLoggedIn, delete: isLoggedIn },
  fields: [
    { name: 'title', type: 'text', required: true, localized: true },
    slugField(),
    statusField,
    translationField,
    { name: 'regency', type: 'select', options: [...REGENCIES], index: true },
    {
      name: 'parent',
      type: 'relationship',
      relationTo: 'destinations',
      admin: { description: 'Leave empty for a regency-level page.' },
    },
    { name: 'excerpt', type: 'textarea', localized: true },
    { name: 'body', type: 'richText', localized: true },
    { name: 'heroImage', type: 'upload', relationTo: 'media' },
    geoField,
    seoField,
    legacyField,
  ],
}
