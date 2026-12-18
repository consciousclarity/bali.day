import type { CollectionConfig } from 'payload'
import { isLoggedIn } from '../access'

/**
 * Bali news headlines for "Today in Bali", fetched every half hour from the news feeds in
 * news/feeds.ts (see news/fetch.ts). Only the headline, link, source and time are kept: the
 * stories stay on the publishers' sites. Editors can hide a headline; hidden ones are never
 * fetched again. Headlines older than two weeks are removed.
 */
export const News: CollectionConfig = {
  slug: 'news',
  labels: { singular: 'News headline', plural: 'News headlines' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'source', 'topic', 'publishedAt', 'hidden'],
    group: 'Content',
    description: 'Fetched automatically from Bali news feeds. Tick "Hide" to take a headline off the site.',
  },
  access: {
    read: ({ req }) => (req.user ? true : { hidden: { not_equals: true } }),
    create: isLoggedIn,
    update: isLoggedIn,
    delete: isLoggedIn,
  },
  defaultSort: '-publishedAt',
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'url', type: 'text', required: true, unique: true, index: true, admin: { description: 'Link to the story on the publisher’s site.' } },
    {
      type: 'row',
      fields: [
        { name: 'source', type: 'text', required: true, admin: { width: '34%' } },
        { name: 'lang', type: 'select', required: true, defaultValue: 'en', admin: { width: '33%' },
          options: [{ label: 'English', value: 'en' }, { label: 'Indonesian', value: 'id' }] },
        { name: 'topic', type: 'select', required: true, defaultValue: 'other', admin: { width: '33%' },
          options: [
            { label: 'Weather and nature', value: 'weather' },
            { label: 'Roads and traffic', value: 'roads' },
            { label: 'Flights, ferries and transport', value: 'transport' },
            { label: 'Visas and immigration', value: 'immigration' },
            { label: 'Rules for visitors', value: 'rules' },
            { label: 'Culture and ceremonies', value: 'culture' },
            { label: 'Events and festivals', value: 'events' },
            { label: 'Power, water and fuel', value: 'services' },
            { label: 'Holidays and opening times', value: 'holidays' },
            { label: 'Health', value: 'health' },
            { label: 'Safety', value: 'safety' },
            { label: 'Other', value: 'other' },
          ] },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'publishedAt', type: 'date', required: true, index: true, admin: { width: '50%', date: { pickerAppearance: 'dayAndTime' } } },
        { name: 'hidden', type: 'checkbox', defaultValue: false, index: true, label: 'Hide', admin: { width: '50%', description: 'Hidden headlines stay off the site and are not fetched again.' } },
      ],
    },
  ],
}
