import type { CollectionConfig } from 'payload'
import { isLoggedIn, publishedOrLoggedIn } from '../access'
import { geoField, seoField, slugField, statusField, translationField } from '../fields'

/**
 * Everyday places: beaches, markets, malls, playgrounds, parks, town squares (alun-alun),
 * waterfalls. The facts (name, type, position, hours, facilities) come from OpenStreetMap through
 * the "import-places" task and are refreshed by it; the editorial fields (excerpt, body, fee,
 * safety, sources) are written by people and never touched by the import.
 * A place without a written body is a fact card: shown on the map and in lists, but noindex.
 */
export const PLACE_TYPES = [
  { label: 'Beach', value: 'beach' },
  { label: 'Market (pasar)', value: 'market' },
  { label: 'Mall or shopping centre', value: 'mall' },
  { label: 'Playground', value: 'playground' },
  { label: 'Park or garden', value: 'park' },
  { label: 'Town square (alun-alun, lapangan)', value: 'square' },
  { label: 'Waterfall', value: 'waterfall' },
] as const

/** Markets that follow the Balinese market week, or open every day. */
export const MARKET_DAYS = ['daily', 'Umanis', 'Paing', 'Pon', 'Wage', 'Kliwon', 'Pasah', 'Beteng', 'Kajeng'] as const

export const FACILITIES = [
  { label: 'Parking', value: 'parking' },
  { label: 'Toilets', value: 'toilets' },
  { label: 'Food and drinks', value: 'food' },
  { label: 'Shade', value: 'shade' },
  { label: 'Lifeguards', value: 'lifeguard' },
  { label: 'Prayer room (musala)', value: 'prayer-room' },
  { label: 'Wheelchair access', value: 'wheelchair' },
  { label: 'Changing rooms or showers', value: 'showers' },
  { label: 'Cash machine', value: 'atm' },
] as const

export const GOOD_FOR = [
  { label: 'Children', value: 'kids' },
  { label: 'Swimming', value: 'swimming' },
  { label: 'Surfing', value: 'surfing' },
  { label: 'Snorkelling', value: 'snorkelling' },
  { label: 'Sunset', value: 'sunset' },
  { label: 'Local life', value: 'local-life' },
] as const

export const Places: CollectionConfig = {
  slug: 'places',
  admin: { useAsTitle: 'name', defaultColumns: ['name', 'type', 'destination', 'status'], group: 'Content', listSearchableFields: ['name', 'area'] },
  access: { read: publishedOrLoggedIn, create: isLoggedIn, update: isLoggedIn, delete: isLoggedIn },
  defaultSort: 'name',
  fields: [
    { name: 'name', type: 'text', required: true, admin: { description: 'The local name, as signposted (not translated).' } },
    slugField('name'),
    statusField,
    translationField,
    { name: 'type', type: 'select', required: true, index: true, options: [...PLACE_TYPES] },
    { name: 'destination', type: 'relationship', relationTo: 'destinations', index: true, admin: { description: 'The town or area on bali.day it belongs to.' } },
    { name: 'area', type: 'text', admin: { description: 'Village, district and regency, e.g. "Pererenan, Mengwi, Badung".' } },
    { name: 'address', type: 'text' },
    geoField,
    {
      type: 'row',
      fields: [
        { name: 'osmRef', type: 'text', unique: true, index: true, admin: { width: '50%', description: 'OpenStreetMap object, e.g. "way/123456". Set by the import.' } },
        { name: 'wikidata', type: 'text', admin: { width: '50%', description: 'Wikidata ID, e.g. "Q123".' } },
      ],
    },
    { name: 'openingHours', type: 'text', admin: { description: 'In OpenStreetMap format, e.g. "Mo-Su 06:00-18:00".' } },
    { name: 'website', type: 'text' },
    {
      name: 'marketDay',
      type: 'select',
      hasMany: true,
      options: [...MARKET_DAYS],
      admin: { condition: (d) => d?.type === 'market', description: 'Its market day in the Balinese week (5-day or 3-day). If it opens every day, choose daily too: "daily" + "Kajeng" means open every day, busiest on Kajeng.' },
    },
    { name: 'marketHours', type: 'text', admin: { condition: (d) => d?.type === 'market', description: 'e.g. "05:00-10:00" or "17:00-23:00" for a night market.' } },
    { name: 'facilities', type: 'select', hasMany: true, options: [...FACILITIES] },
    { name: 'goodFor', type: 'select', hasMany: true, options: [...GOOD_FOR] },
    { name: 'feeNote', type: 'text', localized: true, admin: { description: 'Entry or parking fee as signposted, e.g. "IDR 10,000 per person".' } },
    { name: 'safety', type: 'textarea', localized: true, admin: { description: 'Rip currents, red flags, slippery paths…' } },
    { name: 'excerpt', type: 'textarea', localized: true },
    { name: 'body', type: 'richText', localized: true, admin: { description: 'The written guide. A place with a body gets an indexed page; without, it is a fact card.' } },
    { name: 'heroImage', type: 'upload', relationTo: 'media' },
    { name: 'lastChecked', type: 'date', admin: { position: 'sidebar', date: { pickerAppearance: 'dayOnly' } } },
    {
      name: 'sources',
      type: 'array',
      admin: { description: 'Where the written facts come from. OpenStreetMap is credited automatically.' },
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'url', type: 'text' },
      ],
    },
    seoField,
  ],
}
