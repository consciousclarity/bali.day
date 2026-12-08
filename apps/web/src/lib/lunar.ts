/**
 * Days that follow the lunar Saka calendar, which cannot be derived from the pawukon:
 * Purnama (full moon) and Tilem (new moon) as set by the Balinese calendar, plus Siwaratri
 * and Ngembak Geni. Balinese dates can differ by a day from the astronomical moon phase,
 * so these are taken from published Balinese calendars, not computed.
 *
 * Source: Kalender Bali (kalenderbali.org) for Dec 2026 and 2027, cross-checked against
 * detikBali "Kalender Bali 2027" and kalenderlibur.id. Extend the table when the 2028 calendar is published.
 */

export const LUNAR_FROM = '2026-12-01'
export const LUNAR_UNTIL = '2027-12-31'

type Moon = { kind: 'purnama' | 'tilem'; sasih: string }

export const MOON_DAYS: Record<string, Moon> = {
  // Derived, not from the table source: 15 Nov 2026 was penanggal 6 and no ngunaratri falls in that half-month;
  // BMKG gives the astronomical full moon on 24 Nov 2026. Lets lunar days (wariga.ts) start on 25 Nov.
  '2026-11-24': { kind: 'purnama', sasih: 'Kenem' },
  '2026-12-09': { kind: 'tilem', sasih: 'Kenem' },
  '2026-12-23': { kind: 'purnama', sasih: 'Kepitu' },
  '2027-01-07': { kind: 'tilem', sasih: 'Kepitu' },
  '2027-01-22': { kind: 'purnama', sasih: 'Kewulu' },
  '2027-02-06': { kind: 'tilem', sasih: 'Kewulu' },
  '2027-02-20': { kind: 'purnama', sasih: 'Kesanga' },
  '2027-03-07': { kind: 'tilem', sasih: 'Kesanga' },
  '2027-03-22': { kind: 'purnama', sasih: 'Kedasa' },
  '2027-04-06': { kind: 'tilem', sasih: 'Kedasa' },
  '2027-04-20': { kind: 'purnama', sasih: 'Jiyestha' },
  '2027-05-05': { kind: 'tilem', sasih: 'Jiyestha' },
  '2027-05-20': { kind: 'purnama', sasih: 'Mala Jiyestha' },
  '2027-06-04': { kind: 'tilem', sasih: 'Mala Jiyestha' },
  '2027-06-19': { kind: 'purnama', sasih: 'Sadha' },
  '2027-07-03': { kind: 'tilem', sasih: 'Sadha' },
  '2027-07-18': { kind: 'purnama', sasih: 'Kasa' },
  '2027-08-02': { kind: 'tilem', sasih: 'Kasa' },
  '2027-08-17': { kind: 'purnama', sasih: 'Karo' },
  '2027-08-31': { kind: 'tilem', sasih: 'Karo' },
  '2027-09-15': { kind: 'purnama', sasih: 'Katiga' },
  '2027-09-30': { kind: 'tilem', sasih: 'Katiga' },
  '2027-10-15': { kind: 'purnama', sasih: 'Kapat' },
  '2027-10-29': { kind: 'tilem', sasih: 'Kapat' },
  '2027-11-13': { kind: 'purnama', sasih: 'Kelima' },
  '2027-11-28': { kind: 'tilem', sasih: 'Kelima' },
  '2027-12-13': { kind: 'purnama', sasih: 'Kenem' },
  '2027-12-28': { kind: 'tilem', sasih: 'Kenem' },
}

/** Lunar holy days other than Purnama/Tilem (Nyepi itself is a CMS event). */
export const LUNAR_HOLY: Record<string, string> = {
  '2027-01-06': 'siwaratri',
  '2027-03-09': 'ngembak-geni',
}
