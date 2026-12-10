/**
 * Days that change daily life in Bali, for every faith on the island: national holidays and
 * collective leave (SKB 3 Menteri), the Hindu holidays the Ministry of Religious Affairs sets for
 * Hindus (Bali's government offices and schools close on them), and Ramadan.
 *
 * Sources:
 * - National holidays and collective leave 2027: SKB No. 1205/3/2 of 2026 (see holidays.ts).
 * - Hindu optional holidays 2027: Kemenag circular B-307/DJ.VI/Dt.VI.I.3/BA.03/09/2026 of 18 Sept 2026,
 *   as listed in Bank Indonesia's 2027 holiday calendar.
 * - Ramadan: Kemenag's Hijri calendar 1448 H (estimate until the sidang isbat), see hijri.ts.
 */
import { PUBLIC_HOLIDAYS, holidayName, HOLIDAYS_UNTIL } from './holidays'
import { RAMADAN } from './hijri'
import { localizedItem, localizedRecord } from './i18n'

export type Faith = 'hindu' | 'islam' | 'christian' | 'buddhist' | 'confucian' | 'all'
export type DayStatus = 'national' | 'collective' | 'hindu' | 'period'

export const FAITH_LABEL: Record<Faith, string> = localizedRecord('closures.faith', {
  hindu: 'Hindu',
  islam: 'Muslim',
  christian: 'Christian',
  buddhist: 'Buddhist',
  confucian: 'Chinese and Confucian',
  all: 'Everyone',
})

export const STATUS_LABEL: Record<DayStatus, string> = localizedRecord('closures.status', {
  national: 'National holiday',
  collective: 'Collective leave',
  hindu: 'Hindu holiday in Bali',
  period: 'Month of fasting',
})

/** Hindu holidays for 2027 from the Kemenag circular. Offices and schools in Bali close; banks mostly open. */
const HINDU_DAYS: Record<string, { name: string; guide: GuideKey }> = {
  '2027-01-06': { name: 'Siwaratri', guide: 'siwaratri' },
  '2027-01-12': { name: 'Penampahan Galungan', guide: 'penampahan' },
  '2027-01-13': { name: 'Galungan', guide: 'galungan' },
  '2027-01-14': { name: 'Umanis Galungan', guide: 'umanis' },
  '2027-01-22': { name: 'Penampahan Kuningan', guide: 'penampahan-kuningan' },
  '2027-01-23': { name: 'Kuningan', guide: 'kuningan' },
  '2027-03-07': { name: 'Tawur Agung Kesanga (eve of Nyepi)', guide: 'tawur' },
  '2027-03-09': { name: 'Ngembak Geni', guide: 'ngembak-geni' },
  '2027-05-29': { name: 'Saraswati', guide: 'saraswati' },
  '2027-06-02': { name: 'Pagerwesi', guide: 'pagerwesi' },
  '2027-08-10': { name: 'Penampahan Galungan', guide: 'penampahan' },
  '2027-08-11': { name: 'Galungan', guide: 'galungan' },
  '2027-08-12': { name: 'Umanis Galungan', guide: 'umanis' },
  '2027-08-20': { name: 'Penampahan Kuningan', guide: 'penampahan-kuningan' },
  '2027-08-21': { name: 'Kuningan', guide: 'kuningan' },
  '2027-10-29': { name: 'Deepavali', guide: 'deepavali' },
  '2027-12-25': { name: 'Saraswati', guide: 'saraswati' },
  '2027-12-29': { name: 'Pagerwesi', guide: 'pagerwesi' },
}

type Guide = { faith: Faith; title: string; closed: string; changes: string; href?: string }
type GuideKey =
  | 'siwaratri' | 'penampahan' | 'galungan' | 'umanis' | 'penampahan-kuningan' | 'kuningan' | 'tawur' | 'nyepi' | 'ngembak-geni'
  | 'saraswati' | 'pagerwesi' | 'deepavali'
  | 'ramadan' | 'idul-fitri' | 'idul-adha' | 'isra-miraj' | 'islamic-new-year' | 'maulid'
  | 'christmas' | 'good-friday' | 'easter' | 'ascension' | 'vesak' | 'chinese-new-year'
  | 'new-year' | 'labour' | 'pancasila' | 'independence'

const G = (key: GuideKey, g: Guide) => localizedItem(`closures.guide.${key}`, g, ['title', 'closed', 'changes'])

export const GUIDES: Record<GuideKey, Guide> = {
  siwaratri: G('siwaratri', { faith: 'hindu', title: 'Siwaratri', closed: 'Optional holiday for Hindus: most government offices and schools in Bali close. Banks stay open.', changes: 'Hindus fast and keep a night-long vigil at temples, so temples are busy after dark.', href: '/events/balinese-calendar/siwaratri/' }),
  penampahan: G('penampahan', { faith: 'hindu', title: 'Penampahan Galungan', closed: 'Government offices and schools in Bali. Many Balinese-owned shops close early.', changes: 'The day before Galungan: families slaughter pigs, cook and put up penjor. Markets are crowded in the morning and roads out of Denpasar fill up as people go home to their villages.', href: '/events/balinese-calendar/galungan/' }),
  galungan: G('galungan', { faith: 'hindu', title: 'Galungan', closed: 'Government offices, schools and most banks in Bali. Many Balinese-owned shops, warungs and market stalls. Tourist businesses mostly stay open.', changes: 'Families pray at home, village and family temples from early morning; expect processions and slow traffic near temples. Denpasar is unusually quiet.', href: '/events/balinese-calendar/galungan/' }),
  umanis: G('umanis', { faith: 'hindu', title: 'Umanis Galungan', closed: 'Government offices and schools in Bali. Traditional markets are still quiet.', changes: 'A day for visiting family; popular beaches and parks are busy with local families.' }),
  'penampahan-kuningan': G('penampahan-kuningan', { faith: 'hindu', title: 'Penampahan Kuningan', closed: 'Optional holiday for Hindus: most government offices and schools in Bali close. Banks stay open.', changes: 'Preparations for Kuningan: offerings and cooking. Markets are busy in the morning.' }),
  kuningan: G('kuningan', { faith: 'hindu', title: 'Kuningan', closed: 'Government offices and schools in Bali, and many Balinese-owned shops and some banks in Denpasar.', changes: 'Ceremonies finish by midday, so mornings are busy at temples and quiet on the roads.', href: '/events/balinese-calendar/kuningan/' }),
  tawur: G('tawur', { faith: 'hindu', title: 'Tawur Agung Kesanga', closed: 'Optional holiday for Hindus: most government offices and schools in Bali close. Many shops close early in the evening.', changes: 'Purification ceremonies at crossroads in the afternoon, then ogoh-ogoh parades after dark. Many roads close in the evening; supermarkets are crowded with Nyepi shoppers.', href: '/events/balinese-calendar/pengerupukan/' }),
  nyepi: G('nyepi', { faith: 'all', title: 'Nyepi, the Day of Silence', closed: 'Everything, for 24 hours from 6 am: the airport, ports, roads, shops, restaurants and beaches. Only hospitals and emergency services work.', changes: 'Everyone in Bali stays indoors, with no lights, noise or travel; the pecalang (village guards) patrol the streets. Hotels look after guests inside. Mobile data has been switched off in some years. Buy food, water, medicine and fuel the day before.', href: '/events/balinese-calendar/nyepi/' }),
  'ngembak-geni': G('ngembak-geni', { faith: 'hindu', title: 'Ngembak Geni', closed: 'Optional holiday for Hindus: most government offices and schools in Bali close. Banks stay open.', changes: 'The day after Nyepi: families visit each other and life restarts slowly. The Omed-Omedan ritual takes place in Sesetan, Denpasar.', href: '/events/balinese-calendar/omed-omedan/' }),
  saraswati: G('saraswati', { faith: 'hindu', title: 'Saraswati', closed: 'Optional holiday for Hindus: most government offices close. Schools hold their own ceremonies in the morning.', changes: 'The day of knowledge: books and lontar manuscripts receive offerings and are not read. Students pray at school and temples.', href: '/events/balinese-calendar/saraswati/' }),
  pagerwesi: G('pagerwesi', { faith: 'hindu', title: 'Pagerwesi', closed: 'Optional holiday for Hindus: most government offices and schools in Bali close. Banks stay open.', changes: 'Celebrated especially in Buleleng (north Bali), where it is almost as big as Galungan, with penjor and family visits.', href: '/events/balinese-calendar/pagerwesi/' }),
  deepavali: G('deepavali', { faith: 'hindu', title: 'Deepavali', closed: 'Government offices may give Hindu staff the day off. Most of Bali works as usual.', changes: 'Celebrated mainly by Bali’s Indian community.' }),
  ramadan: G('ramadan', { faith: 'islam', title: 'Ramadan', closed: 'Nothing closes for the month. Some Muslim-owned warungs open only around sunset or put up curtains during the day.', changes: 'Muslims fast from imsak (before dawn) to maghrib (sunset). Mosques are busy at night with tarawih prayers, and stalls selling food for breaking the fast (takjil) appear around mosques in the late afternoon. Please don’t eat or drink in front of fasting colleagues.', href: '/living/prayer-times/' }),
  'idul-fitri': G('idul-fitri', { faith: 'islam', title: 'Idul Fitri (Lebaran)', closed: 'Banks and government offices. Many Muslim-owned shops, warungs, laundries and workshops close for up to a week as staff go home to Java and Lombok.', changes: 'Before and after the holiday the Gilimanuk–Ketapang ferry, the airport and the road from Gilimanuk are extremely busy (mudik). Prices for transport and some food go up. Mosques and fields fill for the Eid prayer early on the first morning.', href: '/living/prayer-times/' }),
  'idul-adha': G('idul-adha', { faith: 'islam', title: 'Idul Adha', closed: 'Banks and government offices.', changes: 'Eid prayers in the morning, then animals are sacrificed at mosques and the meat is shared with neighbours.', href: '/living/prayer-times/' }),
  'isra-miraj': G('isra-miraj', { faith: 'islam', title: 'Isra Mi’raj', closed: 'Banks and government offices.', changes: 'Gatherings and talks at mosques. Most businesses work as usual.' }),
  'islamic-new-year': G('islamic-new-year', { faith: 'islam', title: 'Islamic New Year (1 Muharram)', closed: 'Banks and government offices.', changes: 'Prayers and processions at some mosques. Most businesses work as usual.' }),
  maulid: G('maulid', { faith: 'islam', title: 'Maulid Nabi', closed: 'Banks and government offices.', changes: 'Celebrations at mosques, especially in old Muslim villages such as Pegayaman in Buleleng.' }),
  christmas: G('christmas', { faith: 'christian', title: 'Christmas', closed: 'Banks and government offices; on the collective-leave day before, many offices close too.', changes: 'Churches hold services on the evening of the 24th and the morning of the 25th; hotels and the south of the island are at their busiest of the year.' }),
  'good-friday': G('good-friday', { faith: 'christian', title: 'Good Friday', closed: 'Banks and government offices.', changes: 'Services at churches. Most businesses work as usual.' }),
  easter: G('easter', { faith: 'christian', title: 'Easter', closed: 'Falls on a Sunday.', changes: 'Services at churches, including the Balinese Christian communities of Blimbingsari (Jembrana) and Tuka (Dalung).' }),
  ascension: G('ascension', { faith: 'christian', title: 'Ascension Day', closed: 'Banks and government offices.', changes: 'Most businesses work as usual.' }),
  vesak: G('vesak', { faith: 'buddhist', title: 'Vesak (Waisak)', closed: 'Banks and government offices.', changes: 'Ceremonies at Buddhist temples (vihara), such as Brahmavihara-Arama in Banjar, Buleleng.' }),
  'chinese-new-year': G('chinese-new-year', { faith: 'confucian', title: 'Chinese New Year (Imlek)', closed: 'Banks and government offices. Many Chinese-owned shops close for a few days.', changes: 'Celebrations and lion dances (barongsai) at Chinese temples (klenteng), such as in Kuta, Denpasar and Singaraja.' }),
  'new-year': G('new-year', { faith: 'all', title: 'New Year', closed: 'Banks and government offices.', changes: 'Heavy traffic in the south on New Year’s Eve, fireworks at midnight, a slow morning after.' }),
  labour: G('labour', { faith: 'all', title: 'Labour Day', closed: 'Banks and government offices.', changes: 'Most shops and tourism work as usual.' }),
  pancasila: G('pancasila', { faith: 'all', title: 'Pancasila Day', closed: 'Banks and government offices.', changes: 'Most shops and tourism work as usual.' }),
  independence: G('independence', { faith: 'all', title: 'Independence Day', closed: 'Banks and government offices.', changes: 'Flag ceremonies in the morning, then village games and parades in the afternoon; red-and-white decorations go up all August.' }),
}

/** Which guide a national-holiday name (holidays.ts) belongs to. */
function guideFor(name: string): GuideKey | null {
  const n = name.toLowerCase()
  if (n.startsWith('christmas')) return 'christmas'
  if (n.startsWith("new year")) return 'new-year'
  if (n.startsWith('isra')) return 'isra-miraj'
  if (n.startsWith('chinese new year')) return 'chinese-new-year'
  if (n.startsWith('nyepi')) return 'nyepi'
  if (n.startsWith('eid al-fitr')) return 'idul-fitri'
  if (n.startsWith('good friday')) return 'good-friday'
  if (n.startsWith('easter')) return 'easter'
  if (n.startsWith('labour')) return 'labour'
  if (n.startsWith('ascension')) return 'ascension'
  if (n.startsWith('eid al-adha')) return 'idul-adha'
  if (n.startsWith('vesak')) return 'vesak'
  if (n.startsWith('pancasila')) return 'pancasila'
  if (n.startsWith('islamic new year')) return 'islamic-new-year'
  if (n.startsWith('prophet')) return 'maulid'
  if (n.startsWith('independence')) return 'independence'
  return null
}

export type ClosureDay = { date: string; name: string; status: DayStatus }
/** Consecutive days of the same occasion (Galungan, Lebaran …), shown together. */
export type Occasion = { guide: GuideKey; faith: Faith; title: string; closed: string; changes: string; href?: string; start: string; end: string; days: ClosureDay[]; estimate?: boolean }

const DAY = 86_400_000
const gap = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / DAY)

/** All occasions from `from` to the end of the published holiday data. */
export function occasions(from: string, until = HOLIDAYS_UNTIL): Occasion[] {
  const days: (ClosureDay & { guide: GuideKey })[] = []
  for (const [date, h] of Object.entries(PUBLIC_HOLIDAYS)) {
    const g = guideFor(h.name)
    if (g && date >= from && date <= until) days.push({ date, name: holidayName(h), status: h.type, guide: g })
  }
  for (const [date, h] of Object.entries(HINDU_DAYS)) {
    if (date >= from && date <= until && !PUBLIC_HOLIDAYS[date]?.name.startsWith('Nyepi')) days.push({ date, name: h.name, status: 'hindu', guide: h.guide })
  }
  days.sort((a, b) => a.date.localeCompare(b.date) || a.status.localeCompare(b.status))

  const out: Occasion[] = []
  for (const d of days) {
    // Galungan's three days, Kuningan's two, Lebaran's week … become one occasion.
    const family = (k: GuideKey) => (k === 'penampahan' || k === 'umanis' ? 'galungan' : k === 'penampahan-kuningan' ? 'kuningan' : k === 'tawur' || k === 'ngembak-geni' ? 'nyepi' : k)
    const last = [...out].reverse().find((o) => o.guide === family(d.guide) && gap(o.end, d.date) <= 6)
    if (last) {
      last.days.push({ date: d.date, name: d.name, status: d.status })
      last.end = d.date
      continue
    }
    const g = GUIDES[family(d.guide) as GuideKey]
    out.push({ ...g, guide: family(d.guide) as GuideKey, start: d.date, end: d.date, days: [{ date: d.date, name: d.name, status: d.status }] })
  }

  if (RAMADAN.idulFitri > from && RAMADAN.start <= until) {
    const end = new Date(Date.parse(RAMADAN.idulFitri) - DAY).toISOString().slice(0, 10)
    out.push({ ...GUIDES.ramadan, guide: 'ramadan', start: RAMADAN.start, end, days: [], estimate: !RAMADAN.confirmed })
  }
  return out.sort((a, b) => a.start.localeCompare(b.start))
}

/** The occasion covering a date, if any (for the Today page). */
export const occasionOn = (iso: string) => occasions(iso, iso)[0]
