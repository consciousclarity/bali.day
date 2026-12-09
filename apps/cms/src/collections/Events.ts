import type { CollectionConfig } from 'payload'
import { isLoggedIn, publishedOrLoggedIn } from '../access'
import { geoField, legacyField, seoField, slugField, statusField } from '../fields'
import { translationField } from '../fields'

/**
 * Dated happenings: ceremonies, festivals, markets, performances.
 * Balinese-calendar fields (wuku, sasih) are stored alongside the
 * Gregorian date so the calendar view can show both.
 */
export const Events: CollectionConfig = {
  slug: 'events',
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'startDate', 'type', 'status'], group: 'Content' },
  access: { read: publishedOrLoggedIn, create: isLoggedIn, update: isLoggedIn, delete: isLoggedIn },
  defaultSort: 'startDate',
  fields: [
    { name: 'title', type: 'text', required: true, localized: true },
    slugField(),
    statusField,
    translationField,
    {
      name: 'type',
      type: 'select',
      options: ['ceremony', 'festival', 'performance', 'market', 'holiday', 'other'],
      index: true,
    },
    {
      type: 'row',
      fields: [
        { name: 'startDate', type: 'date', required: true, index: true, admin: { width: '50%', date: { pickerAppearance: 'dayAndTime' } } },
        { name: 'endDate', type: 'date', admin: { width: '50%', date: { pickerAppearance: 'dayAndTime' } } },
      ],
    },
    { name: 'allDay', type: 'checkbox', defaultValue: true },
    {
      name: 'datesConfirmed',
      type: 'checkbox',
      defaultValue: true,
      admin: { description: 'Untick while only the usual month is known. The site then shows "expected in <month>" and keeps the event off day calendars and .ics files.' },
    },
    {
      name: 'balinese',
      type: 'group',
      admin: { description: 'Balinese calendar reference (optional).' },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'wuku', type: 'text', admin: { width: '33%' } },
            { name: 'sasih', type: 'text', admin: { width: '33%' } },
            { name: 'recurrence', type: 'select', options: ['none', 'pawukon-210', 'sasih-yearly', 'gregorian-yearly'], defaultValue: 'none', admin: { width: '33%' } },
          ],
        },
      ],
    },
    { name: 'destination', type: 'relationship', relationTo: 'destinations', index: true },
    { name: 'venue', type: 'text' },
    { name: 'excerpt', type: 'textarea', localized: true },
    { name: 'body', type: 'richText', localized: true },
    { name: 'heroImage', type: 'upload', relationTo: 'media' },
    { name: 'relatedTours', type: 'relationship', relationTo: 'tours', hasMany: true },
    { name: 'externalUrl', type: 'text' },
    geoField,
    seoField,
    legacyField,
  ],
}
