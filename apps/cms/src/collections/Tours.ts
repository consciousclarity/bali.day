import type { CollectionConfig } from 'payload'
import { isLoggedIn, publishedOrLoggedIn } from '../access'
import { geoField, legacyField, seoField, slugField, statusField } from '../fields'
import { translationField } from '../fields'

export const PROVIDERS = ['getyourguide', 'klook', 'viator', 'direct'] as const

/**
 * A bookable experience. Bookings leave the site through `booking.url`
 * (an affiliate link), so the site never handles payments itself.
 */
export const Tours: CollectionConfig = {
  slug: 'tours',
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'destination', 'booking.provider', 'status'], group: 'Content' },
  access: { read: publishedOrLoggedIn, create: isLoggedIn, update: isLoggedIn, delete: isLoggedIn },
  fields: [
    { name: 'title', type: 'text', required: true, localized: true },
    slugField(),
    statusField,
    translationField,
    { name: 'featured', type: 'checkbox', defaultValue: false, admin: { position: 'sidebar' } },
    { name: 'destination', type: 'relationship', relationTo: 'destinations', index: true },
    { name: 'categories', type: 'relationship', relationTo: 'categories', hasMany: true },
    { name: 'excerpt', type: 'textarea', localized: true },
    { name: 'body', type: 'richText', localized: true },
    {
      name: 'highlights',
      type: 'array',
      localized: true,
      fields: [{ name: 'text', type: 'text', required: true }],
    },
    { name: 'heroImage', type: 'upload', relationTo: 'media' },
    { name: 'gallery', type: 'upload', relationTo: 'media', hasMany: true },
    {
      type: 'row',
      fields: [
        { name: 'durationHours', type: 'number', min: 0, admin: { width: '33%' } },
        { name: 'pickupTime', type: 'text', admin: { width: '33%', description: 'e.g. 08:00' } },
        { name: 'groupSize', type: 'text', admin: { width: '33%' } },
      ],
    },
    {
      name: 'price',
      type: 'group',
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'from', type: 'number', min: 0, admin: { width: '50%' } },
            { name: 'currency', type: 'select', defaultValue: 'IDR', options: ['IDR', 'USD', 'EUR', 'AUD'], admin: { width: '50%' } },
          ],
        },
      ],
    },
    {
      name: 'booking',
      type: 'group',
      fields: [
        { name: 'provider', type: 'select', options: [...PROVIDERS], index: true },
        { name: 'url', type: 'text', admin: { description: 'Affiliate/deep link the "Book" button opens.' } },
        { name: 'productId', type: 'text', admin: { description: "Provider's own product ID, for syncing prices later." } },
      ],
    },
    geoField,
    seoField,
    legacyField,
  ],
}
