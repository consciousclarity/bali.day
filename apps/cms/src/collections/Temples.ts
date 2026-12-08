import type { CollectionConfig } from 'payload'
import { isLoggedIn, publishedOrLoggedIn } from '../access'
import { geoField, seoField, slugField, statusField } from '../fields'
import { translationField } from '../fields'

export const WUKU = ['Sinta', 'Landep', 'Ukir', 'Kulantir', 'Tolu', 'Gumbreg', 'Wariga', 'Warigadean', 'Julungwangi', 'Sungsang', 'Dungulan', 'Kuningan', 'Langkir', 'Medangsia', 'Pujut', 'Pahang', 'Krulut', 'Merakih', 'Tambir', 'Medangkungan', 'Matal', 'Uye', 'Menail', 'Prangbakat', 'Bala', 'Ugu', 'Wayang', 'Klawu', 'Dukut', 'Watugunung']
export const SAPTAWARA = ['Redite', 'Soma', 'Anggara', 'Buda', 'Wraspati', 'Sukra', 'Saniscara']
export const PANCAWARA = ['Umanis', 'Paing', 'Pon', 'Wage', 'Kliwon']
export const SASIH = ['Kasa', 'Karo', 'Katiga', 'Kapat', 'Kelima', 'Kenem', 'Kepitu', 'Kewulu', 'Kesanga', 'Kedasa', 'Jiyestha', 'Sadha']

/**
 * Temples and their odalan (temple anniversary) rule. The site computes every ceremony date
 * from the rule: a pawukon day (every 210 days) or a full/new moon of a given sasih (yearly).
 * Every temple needs at least one public source; publish only temples whose ceremonies are public.
 */
export const Temples: CollectionConfig = {
  slug: 'temples',
  admin: { useAsTitle: 'name', defaultColumns: ['name', 'kind', 'confidence', 'status'], group: 'Content' },
  access: { read: publishedOrLoggedIn, create: isLoggedIn, update: isLoggedIn, delete: isLoggedIn },
  defaultSort: 'name',
  fields: [
    { name: 'name', type: 'text', required: true },
    slugField('name'),
    statusField,
    translationField,
    {
      name: 'kind',
      type: 'select',
      options: [
        { label: 'Sad Kahyangan (one of the six great sanctuaries)', value: 'sad-kahyangan' },
        { label: 'Kahyangan Jagat (island-wide temple)', value: 'kahyangan-jagat' },
        { label: 'Sea temple', value: 'sea' },
        { label: 'Lake or water temple', value: 'water' },
        { label: 'Royal temple', value: 'royal' },
        { label: 'Village temple', value: 'village' },
        { label: 'Other', value: 'other' },
      ],
    },
    { name: 'destination', type: 'relationship', relationTo: 'destinations', index: true },
    { name: 'village', type: 'text', admin: { description: 'Village and district, e.g. "Beraban, Kediri, Tabanan".' } },
    {
      name: 'odalan',
      type: 'group',
      fields: [
        { name: 'ceremony', type: 'text', defaultValue: 'Odalan', admin: { description: 'Name of the ceremony, e.g. Odalan, Ngusaba Kedasa, Bhatara Turun Kabeh.' } },
        { name: 'system', type: 'select', required: true, options: [{ label: 'Pawukon (every 210 days)', value: 'pawukon' }, { label: 'Saka (yearly, by sasih)', value: 'saka' }], defaultValue: 'pawukon' },
        {
          type: 'row',
          fields: [
            { name: 'wuku', type: 'select', options: WUKU, admin: { width: '33%', condition: (_, s) => s?.system === 'pawukon' } },
            { name: 'saptawara', type: 'select', options: SAPTAWARA, admin: { width: '33%', condition: (_, s) => s?.system === 'pawukon' } },
            { name: 'pancawara', type: 'select', options: PANCAWARA, admin: { width: '33%', condition: (_, s) => s?.system === 'pawukon', description: 'Used to check the rule.' } },
          ],
        },
        {
          type: 'row',
          fields: [
            { name: 'sasih', type: 'select', options: SASIH, admin: { width: '50%', condition: (_, s) => s?.system === 'saka' } },
            { name: 'moon', type: 'select', options: ['purnama', 'tilem'], admin: { width: '50%', condition: (_, s) => s?.system === 'saka' } },
          ],
        },
        { name: 'days', type: 'number', min: 1, max: 15, defaultValue: 1, admin: { description: 'How many days the ceremony usually lasts (the peak is day one).' } },
      ],
    },
    {
      name: 'visitors',
      type: 'select',
      defaultValue: 'outer',
      options: [
        { label: 'Visitors welcome in temple dress', value: 'welcome' },
        { label: 'Visitors may watch from the outer courtyard', value: 'outer' },
        { label: 'Closed to tourists during the ceremony', value: 'closed' },
      ],
    },
    { name: 'visitorNote', type: 'textarea', localized: true },
    { name: 'excerpt', type: 'textarea', localized: true },
    { name: 'body', type: 'richText', localized: true },
    { name: 'heroImage', type: 'upload', relationTo: 'media' },
    {
      name: 'confidence',
      type: 'select',
      defaultValue: 'single',
      options: [
        { label: 'Confirmed by two or more independent sources', value: 'confirmed' },
        { label: 'Single source, check locally', value: 'single' },
      ],
    },
    {
      name: 'sources',
      type: 'array',
      minRows: 1,
      required: true,
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'url', type: 'text' },
      ],
    },
    geoField,
    seoField,
  ],
}
