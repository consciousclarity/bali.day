import type { CollectionConfig } from 'payload'
import { isLoggedIn, publishedOrLoggedIn } from '../access'
import { statusField } from '../fields'

/**
 * Live notices for "Today in Bali": road closures, processions, temple closures, traffic,
 * airport or harbour changes. Entered by editors (or an agent with an editor API key), always
 * with a source and an end time, so nothing stale stays on the site.
 */
export const Notices: CollectionConfig = {
  slug: 'notices',
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'kind', 'severity', 'startsAt', 'endsAt', 'status'], group: 'Content' },
  access: { read: publishedOrLoggedIn, create: isLoggedIn, update: isLoggedIn, delete: isLoggedIn },
  defaultSort: '-startsAt',
  fields: [
    { name: 'title', type: 'text', required: true, localized: true, admin: { description: 'Short and specific, e.g. "Jl. Raya Ubud closed for a cremation procession".' } },
    statusField,
    {
      type: 'row',
      fields: [
        { name: 'kind', type: 'select', required: true, defaultValue: 'road', admin: { width: '50%' },
          options: [
            { label: 'Road closure or procession', value: 'road' },
            { label: 'Temple closed to visitors', value: 'temple' },
            { label: 'Heavy traffic', value: 'traffic' },
            { label: 'Airport, harbour or ferry', value: 'transport' },
            { label: 'Weather or nature', value: 'nature' },
            { label: 'Other', value: 'other' },
          ] },
        { name: 'severity', type: 'select', required: true, defaultValue: 'info', admin: { width: '50%', description: 'Urgent notices also show as a banner on every page.' },
          options: [{ label: 'Info', value: 'info' }, { label: 'Important', value: 'important' }, { label: 'Urgent', value: 'urgent' }] },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'startsAt', type: 'date', required: true, index: true, admin: { width: '50%', date: { pickerAppearance: 'dayAndTime' } } },
        { name: 'endsAt', type: 'date', required: true, index: true, admin: { width: '50%', date: { pickerAppearance: 'dayAndTime' }, description: 'The notice disappears after this time.' } },
      ],
    },
    { name: 'area', type: 'text', localized: true, admin: { description: 'Where, in words: "Ubud centre", "Bypass Ngurah Rai near Sanur".' } },
    { name: 'destination', type: 'relationship', relationTo: 'destinations' },
    { name: 'temple', type: 'relationship', relationTo: 'temples' },
    { name: 'details', type: 'textarea', localized: true },
    {
      type: 'row',
      fields: [
        { name: 'sourceLabel', type: 'text', required: true, admin: { width: '50%', description: 'Who says so: "NusaBali", "Polres Gianyar Instagram", "Klian banjar (phone)".' } },
        { name: 'sourceUrl', type: 'text', admin: { width: '50%' } },
      ],
    },
  ],
}
