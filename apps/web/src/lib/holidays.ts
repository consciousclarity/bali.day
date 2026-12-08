/**
 * Indonesian national public holidays (libur nasional) and collective leave days (cuti bersama),
 * from the joint ministerial decrees (SKB 3 Menteri) for 2026 and 2027 (SKB No. 1205/3/2 of 2026).
 * Banks and government offices close on national holidays; on cuti bersama many offices close
 * but shops and tourism keep running. Add 2028 once its SKB is published (usually September).
 */
export type PublicHoliday = { name: string; type: 'national' | 'collective' }
import { REGISTRY, t } from './i18n'
const holidayKey = (name: string) => `holiday.${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`
/** A holiday's name in the page's language (the data keeps the English name, which code checks rely on). */
export const holidayName = (h: PublicHoliday) => t(holidayKey(h.name), h.name)

export const HOLIDAYS_UNTIL = '2027-12-31'

export const PUBLIC_HOLIDAYS: Record<string, PublicHoliday> = {
  '2026-12-24': { name: 'Christmas (collective leave)', type: 'collective' },
  '2026-12-25': { name: 'Christmas Day', type: 'national' },
  '2027-01-01': { name: "New Year's Day", type: 'national' },
  '2027-01-05': { name: "Isra Mi'raj", type: 'national' },
  '2027-02-05': { name: 'Chinese New Year (collective leave)', type: 'collective' },
  '2027-02-06': { name: 'Chinese New Year', type: 'national' },
  '2027-03-08': { name: 'Nyepi, Balinese New Year', type: 'national' },
  '2027-03-09': { name: 'Eid al-Fitr (collective leave)', type: 'collective' },
  '2027-03-10': { name: 'Eid al-Fitr', type: 'national' },
  '2027-03-11': { name: 'Eid al-Fitr', type: 'national' },
  '2027-03-12': { name: 'Eid al-Fitr (collective leave)', type: 'collective' },
  '2027-03-15': { name: 'Eid al-Fitr (collective leave)', type: 'collective' },
  '2027-03-25': { name: 'Good Friday (collective leave)', type: 'collective' },
  '2027-03-26': { name: 'Good Friday', type: 'national' },
  '2027-03-28': { name: 'Easter Sunday', type: 'national' },
  '2027-05-01': { name: 'Labour Day', type: 'national' },
  '2027-05-06': { name: 'Ascension Day', type: 'national' },
  '2027-05-17': { name: 'Eid al-Adha', type: 'national' },
  '2027-05-18': { name: 'Eid al-Adha (collective leave)', type: 'collective' },
  '2027-05-19': { name: 'Vesak (collective leave)', type: 'collective' },
  '2027-05-20': { name: 'Vesak', type: 'national' },
  '2027-06-01': { name: 'Pancasila Day', type: 'national' },
  '2027-06-06': { name: 'Islamic New Year', type: 'national' },
  '2027-08-15': { name: "Prophet Muhammad's Birthday", type: 'national' },
  '2027-08-17': { name: 'Independence Day', type: 'national' },
  '2027-12-24': { name: 'Christmas (collective leave)', type: 'collective' },
  '2027-12-25': { name: 'Christmas Day', type: 'national' },
  '2027-12-26': { name: "Isra Mi'raj", type: 'national' },
}

for (const h of Object.values(PUBLIC_HOLIDAYS)) REGISTRY.set(holidayKey(h.name), h.name)
