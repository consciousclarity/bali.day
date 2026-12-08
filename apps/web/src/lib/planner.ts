/**
 * Calendar-aware trip planner. Rule-based and deterministic: the same inputs always give the same plan.
 *
 * Each day is planned from a curated list of outings (OUTINGS), scored by the traveller's interests,
 * the approximate drive from their base, and what the Balinese calendar holds that day:
 * - Nyepi: nothing planned, everyone stays in; the evening before, ogoh-ogoh parades.
 * - Temple ceremonies (odalan): the temple is suggested on its ceremony days, or skipped if closed to visitors.
 * - Galungan and Kuningan: penjor-lined villages; Kuningan rites end by midday.
 * - Purnama and Tilem: holy springs are busy with people praying; go early.
 * - Public holidays: busy at domestic favourites.
 * Calendar-boosted outings are placed on their day first, then the remaining days are filled.
 * Drive times are typical one-way times in normal traffic, rounded; they are estimates.
 */
import { holyDays, type HolyDay } from './balinese'
import type { Temple } from './cms'
import { PUBLIC_HOLIDAYS, type PublicHoliday } from './holidays'
import { odalanDates } from './odalan'
import { intlLocale, localizedItem, localizedRecord, t as tr } from './i18n'
import { lunarDay } from './wariga'

export type Interest = 'culture' | 'nature' | 'beaches' | 'food' | 'wellness' | 'adventure'
export type Base = 'ubud' | 'seminyak' | 'uluwatu' | 'nusa-dua' | 'sanur' | 'amed' | 'lovina' | 'munduk'
export type Pace = 'relaxed' | 'full'
type Region = 'south' | 'bukit' | 'sanur' | 'ubud' | 'batur' | 'bedugul' | 'north' | 'east' | 'klungkung' | 'west' | 'penida'
export type Slot = 'sunrise' | 'morning' | 'fullday' | 'afternoon' | 'sunset' | 'evening'

export const INTEREST_LABEL: Record<Interest, string> = localizedRecord('plan.interest', {
  culture: 'Culture and temples', nature: 'Nature and rice terraces', beaches: 'Beaches and the sea',
  food: 'Food and cooking', wellness: 'Wellness and yoga', adventure: 'Adventure',
})
export const BASE_LABEL: Record<Base, string> = localizedRecord('plan.base', {
  ubud: 'Ubud', seminyak: 'Seminyak, Canggu or Kuta', uluwatu: 'Uluwatu or Jimbaran', 'nusa-dua': 'Nusa Dua',
  sanur: 'Sanur', amed: 'Amed or Candidasa (east)', lovina: 'Lovina (north)', munduk: 'Munduk or Bedugul',
})
export const REGION_LABEL: Record<Region, string> = localizedRecord('plan.region', {
  south: 'Seminyak and Canggu', bukit: 'Bukit peninsula', sanur: 'Sanur and Denpasar', ubud: 'Ubud', batur: 'Kintamani',
  bedugul: 'Bedugul and Munduk', north: 'North Bali', east: 'East Bali', klungkung: 'Klungkung and Bangli', west: 'Tabanan', penida: 'Nusa Penida',
})
export const SLOT_LABEL: Record<Slot, string> = localizedRecord('plan.slot', {
  sunrise: 'Before dawn', morning: 'Morning', fullday: 'All day', afternoon: 'Afternoon', sunset: 'Sunset', evening: 'Evening',
})
/** Approximate local times, for the calendar export. */
export const SLOT_TIME: Record<Slot, [string, string]> = {
  sunrise: ['03:30', '11:00'], morning: ['08:30', '12:30'], fullday: ['07:30', '18:00'],
  afternoon: ['13:30', '16:30'], sunset: ['16:00', '19:30'], evening: ['19:00', '21:00'],
}

// Typical one-way drive in hours from each base (Nusa Penida includes the fast boat from Sanur).
const R: Region[] = ['south', 'bukit', 'sanur', 'ubud', 'batur', 'bedugul', 'north', 'east', 'klungkung', 'west', 'penida']
const MATRIX: Record<Base, number[]> = {
  ubud: [1.25, 1.5, 0.75, 0.25, 1, 1.5, 2.25, 1.75, 0.75, 1.25, 1.75],
  seminyak: [0.25, 0.75, 0.6, 1.25, 2.25, 1.5, 3, 2.5, 1.5, 0.75, 1.75],
  uluwatu: [0.75, 0.25, 0.75, 1.5, 2.5, 2.25, 3.5, 2.75, 1.75, 1.25, 1.75],
  'nusa-dua': [0.5, 0.4, 0.5, 1.25, 2.25, 2, 3.25, 2.5, 1.25, 1.25, 1.5],
  sanur: [0.5, 0.75, 0.15, 0.75, 1.75, 1.75, 3, 2, 0.75, 1.25, 0.75],
  amed: [2.5, 2.75, 2, 1.75, 1.75, 2.75, 2.5, 0.5, 1.25, 2.75, 2.5],
  lovina: [2.75, 3.25, 2.75, 2.25, 1.5, 1, 0.5, 2.5, 2.5, 2.25, 3.25],
  munduk: [2, 2.5, 2, 1.75, 2, 0.5, 1, 3, 2.25, 1.5, 2.75],
}
export const driveHours = (base: Base, region: Region) => MATRIX[base][R.indexOf(region)]
const BASE_REGION: Record<Base, Region> = { ubud: 'ubud', seminyak: 'south', uluwatu: 'bukit', 'nusa-dua': 'bukit', sanur: 'sanur', amed: 'east', lovina: 'north', munduk: 'bedugul' }
const NEAR: [Region, Region][] = [['ubud', 'klungkung'], ['ubud', 'batur'], ['ubud', 'sanur'], ['west', 'bedugul'], ['west', 'south'], ['bukit', 'south'], ['sanur', 'south'], ['sanur', 'bukit'], ['klungkung', 'east'], ['batur', 'north'], ['bedugul', 'north'], ['batur', 'klungkung'], ['sanur', 'klungkung']]
const near = (a: Region, b: Region) => a === b || NEAR.some(([x, y]) => (x === a && y === b) || (x === b && y === a))

type Tag = 'village' | 'holy-spring' | 'big-temple' | 'domestic-favourite' | 'water' | 'trek'
export type Outing = {
  slug: string
  title: string
  region: Region
  slot: Slot
  interests: Interest[]
  summary: string
  tip?: string
  temple?: string
  tours?: string[]
  tags?: Tag[]
  /** Needs a long trip to be worth it (far from most bases). */
  long?: boolean
}

const OUTING_DATA: Outing[] = [
  // Ubud and around
  { slug: 'tegallalang', title: 'Tegallalang rice terraces', region: 'ubud', slot: 'morning', interests: ['nature'],
    summary: 'Walk down into the terraces north of Ubud before the tour buses arrive.', tip: 'Go before 9 am; small donations are asked at several paths.',
    tours: ['tegalalang-rice-terrace-cultural-walking-tour', 'tegallalang-trekking-tour'] },
  { slug: 'tirta-empul', title: 'Tirta Empul holy spring', region: 'ubud', slot: 'morning', interests: ['culture'], tags: ['holy-spring'],
    summary: 'The spring temple at Tampaksiring where Balinese come to purify themselves under the fountains.', tip: 'Sarong and sash are lent at the gate. To bathe, ask about the order of the spouts and bring a change of clothes.',
    tours: ['tirta-empul-holy-spring-purification', 'tirta-empul-holy-water-temple-purification-experience'] },
  { slug: 'goa-gajah', title: 'Goa Gajah, the Elephant Cave', region: 'ubud', slot: 'afternoon', interests: ['culture'], temple: 'goa-gajah',
    summary: 'An 11th-century meditation cave with a carved demon mouth, bathing pools and a jungle stream below.' },
  { slug: 'campuhan', title: 'Campuhan Ridge walk', region: 'ubud', slot: 'sunrise', interests: ['nature', 'wellness'], tags: ['trek'],
    summary: 'An easy ridge path between two rivers, best at first light.', tip: 'Start by 6 am; there is no shade later.',
    tours: ['campuhan-ridge-walk-scenic-trekking-tour'] },
  { slug: 'monkey-forest', title: 'Sacred Monkey Forest', region: 'ubud', slot: 'afternoon', interests: ['nature'],
    summary: 'Long-tailed macaques among three temples and giant banyan trees in the middle of Ubud.', tip: 'Leave food and loose sunglasses in the car.',
    tours: ['ubud-sacred-monkey-forest-walking-tour'] },
  { slug: 'ubud-cooking', title: 'Balinese cooking class', region: 'ubud', slot: 'morning', interests: ['food'],
    summary: 'Market visit, then a morning cooking the spice pastes and dishes of a Balinese family kitchen.',
    tours: ['paon-bali-cooking-class-in-ubud', 'bali-cooking-class-market-tour-traditional-dishes-rice-'] },
  { slug: 'ayung-rafting', title: 'Rafting on the Ayung river', region: 'ubud', slot: 'morning', interests: ['adventure', 'nature'], tags: ['water'],
    summary: 'Grade II to III rapids through a jungle gorge with carvings in the rock walls.',
    tours: ['ayung-river-white-water-rafting', 'bali-white-water-rafting-on-the-ayung-river-jungle-rapi'] },
  { slug: 'ubud-yoga', title: 'Sunrise yoga in the rice fields', region: 'ubud', slot: 'sunrise', interests: ['wellness'],
    summary: 'A gentle class at first light with the rice fields waking up around you.', tours: ['bali-sunrise-yoga-meditation-session-in-ubud-rice-field'] },
  { slug: 'ubud-spa', title: 'Balinese massage and spa', region: 'ubud', slot: 'afternoon', interests: ['wellness'],
    summary: 'A traditional Balinese massage or boreh scrub after a morning out.', tours: ['bali-wellness-journey-spa-yoga-traditional-healing'] },
  { slug: 'ubud-jungle-swing', title: 'Jungle swing and natural pools', region: 'ubud', slot: 'afternoon', interests: ['adventure'],
    summary: 'Swings, zip lines and spring-fed pools in the valleys around Ubud.', tours: ['ubud-jungle-adventure-zipline-swing-natural-pools'] },
  { slug: 'batubulan-barong', title: 'Barong dance at Batubulan', region: 'ubud', slot: 'morning', interests: ['culture'],
    summary: 'The morning Barong and Keris dance, the struggle between good and evil, in a village stage south of Ubud.', tip: 'Performances start around 9:30 am.' },
  { slug: 'ubud-art', title: 'Ubud art and craft villages', region: 'ubud', slot: 'afternoon', interests: ['culture'],
    summary: 'Woodcarvers of Mas, silversmiths of Celuk and the painters of Ubud and Penestanan.',
    tours: ['ubud-art-and-culture-tour', 'bali-silver-gold-jewellery-making-class-artisan-worksho', 'wood-carving-class'] },

  // Klungkung and Bangli
  { slug: 'penglipuran', title: 'Penglipuran village', region: 'klungkung', slot: 'morning', interests: ['culture'], tags: ['village'],
    summary: 'A traditional Bangli village of matching gates and bamboo forest, laid out along one stepped street.',
    tip: 'Busy with domestic visitors on holidays; go early.', tours: ['explore-penglipuran-traditional-village', 'penglipuran-village-and-beyond-a-dive-into-balis-authen'] },
  { slug: 'kehen', title: 'Pura Kehen', region: 'klungkung', slot: 'afternoon', interests: ['culture'], temple: 'kehen',
    summary: 'A terraced state temple in Bangli with a great banyan and Chinese porcelain set into its walls.' },
  { slug: 'goa-lawah', title: 'Goa Lawah and Kerta Gosa', region: 'klungkung', slot: 'afternoon', interests: ['culture'], temple: 'goa-lawah',
    summary: 'The bat-cave temple by the sea, then the painted ceilings of the old Klungkung court of justice.' },

  // East
  { slug: 'besakih', title: 'Besakih, the mother temple', region: 'east', slot: 'fullday', interests: ['culture'], temple: 'besakih', tags: ['big-temple'],
    summary: 'The largest temple complex in Bali, climbing the slopes of Mount Agung.', tip: 'Use the official guides at the visitor centre; ignore touts on the road.',
    tours: ['besakih-great-mother-temple-cultural-tour'] },
  { slug: 'lempuyang', title: 'Lempuyang and Tirta Gangga', region: 'east', slot: 'fullday', interests: ['culture'], temple: 'lempuyang', tags: ['big-temple'],
    summary: 'The split gate framing Mount Agung, then the water palace of Tirta Gangga on the way back.', tip: 'Queues for the gate photo can run to hours; leave before dawn.',
    tours: ['lempuyang-temple-gates-of-heaven-tour', 'gates-of-heaven-eastern-bali-exploration-private-day-to'], long: true },
  { slug: 'sidemen', title: 'Sidemen valley', region: 'east', slot: 'fullday', interests: ['nature'], tags: ['trek'],
    summary: 'Terraces, songket weavers and views of Agung in a quiet valley that still farms the old way.', tours: ['sidemen-valley-guided-trekking-tour'] },
  { slug: 'east-coast', title: 'Taman Ujung and Virgin Beach', region: 'east', slot: 'fullday', interests: ['beaches', 'culture'],
    summary: 'The royal water palace of Karangasem and a white-sand cove near Candidasa.', tours: ['east-bali-discovery-tour-taman-ujung-water-palace-virgi'], long: true },
  { slug: 'amed-snorkel', title: 'Snorkelling at Amed and Jemeluk', region: 'east', slot: 'morning', interests: ['beaches', 'adventure'], tags: ['water'],
    summary: 'Coral gardens straight off the black-sand beach, with the Japanese wreck nearby.' },

  // Kintamani
  { slug: 'batur-sunrise', title: 'Mount Batur sunrise trek', region: 'batur', slot: 'sunrise', interests: ['nature', 'adventure'], tags: ['trek'],
    summary: 'Two hours up an active volcano in the dark to watch the sun rise over Lake Batur and Mount Abang.', tip: 'Pickups are around 2 to 3 am. Bring a warm layer and good shoes.',
    tours: ['mount-batur-sunrise-trekking-tour', 'mount-batur-sunrise-trekking-experience-with-breakfast-', 'mount-batur-sunrise-4wd-adventure-a-day-of-thrills-and-'] },
  { slug: 'batur-springs', title: 'Batur hot springs', region: 'batur', slot: 'afternoon', interests: ['wellness', 'nature'],
    summary: 'Volcanic hot-spring pools on the shore of Lake Batur.', tours: ['batur-natural-hot-spring-relaxation'] },
  { slug: 'ulun-danu-batur', title: 'Pura Ulun Danu Batur', region: 'batur', slot: 'afternoon', interests: ['culture'], temple: 'ulun-danu-batur',
    summary: 'The temple of the lake goddess on the crater rim, which governs water for the subak below.' },

  // Bedugul, Munduk and Tabanan
  { slug: 'ulun-danu-beratan', title: 'Ulun Danu Beratan', region: 'bedugul', slot: 'morning', interests: ['culture', 'nature'], temple: 'ulun-danu-beratan', tags: ['domestic-favourite'],
    summary: 'The lake temple at Bedugul, its shrines seeming to float on Lake Beratan in the morning mist.', tours: ['bedugul-scenic-lakes-and-temple-guided-tour'] },
  { slug: 'munduk-trek', title: 'Twin lakes and Munduk waterfalls', region: 'bedugul', slot: 'morning', interests: ['nature', 'adventure'], tags: ['trek'],
    summary: 'Ridge views over Buyan and Tamblingan, then a trail through clove and coffee gardens to the falls.', tours: ['north-bali-nature-wonders-twin-lakes-and-waterfall-trek'] },
  { slug: 'jatiluwih', title: 'Jatiluwih rice terraces', region: 'west', slot: 'morning', interests: ['nature'],
    summary: 'The UNESCO-listed subak terraces under Mount Batukaru, far larger and calmer than Tegallalang.', tours: ['jatiluwih-rice-terraces-guided-e-bike-cycling-tour'] },
  { slug: 'batukaru', title: 'Pura Luhur Batukaru', region: 'west', slot: 'afternoon', interests: ['culture', 'nature'], temple: 'batukaru',
    summary: 'A mossy forest temple on the slopes of Batukaru, one of the six great temples of Bali.' },
  { slug: 'taman-ayun', title: 'Taman Ayun', region: 'west', slot: 'afternoon', interests: ['culture'], temple: 'taman-ayun',
    summary: 'The moated royal temple of Mengwi with its tiers of meru towers.' },
  { slug: 'tanah-lot', title: 'Tanah Lot at sunset', region: 'west', slot: 'sunset', interests: ['culture', 'beaches'], temple: 'tanah-lot', tags: ['domestic-favourite'],
    summary: 'The sea temple on its rock in the surf, silhouetted at sunset.', tip: 'Crowded at sunset; the cliff path to the north gives the classic view.',
    tours: ['tanah-lot-temple-sunset-tour-with-dinner'] },

  // North
  { slug: 'sekumpul', title: 'Sekumpul waterfalls', region: 'north', slot: 'fullday', interests: ['nature', 'adventure'], tags: ['trek'],
    summary: 'A cluster of tall falls in a green amphitheatre, reached by steep steps.', tip: 'Go with a local guide; in the wet season check conditions first.',
    tours: ['sekumpul-waterfall-guided-trekking-adventure', 'north-bali-waterfall-trekking-adventure-private-day-tou'], long: true },
  { slug: 'lovina-dolphins', title: 'Dolphins at Lovina', region: 'north', slot: 'sunrise', interests: ['beaches', 'nature'], tags: ['water'],
    summary: 'An outrigger at dawn to see the dolphin pods off the north coast.' },
  { slug: 'menjangan', title: 'Menjangan island snorkelling', region: 'north', slot: 'fullday', interests: ['beaches', 'adventure'], tags: ['water'],
    summary: 'Wall reefs in West Bali National Park, some of the clearest water in Bali.', tours: ['menjangan-island-snorkeling-day-trip', 'west-bali-national-park-snorkeling-adventure-coral-reef'], long: true },

  // South and the Bukit
  { slug: 'uluwatu-kecak', title: 'Uluwatu temple and the Kecak dance', region: 'bukit', slot: 'sunset', interests: ['culture'], temple: 'uluwatu',
    summary: 'The cliff temple at the end of the island, then the Kecak fire dance as the sun goes down.', tip: 'Arrive 45 minutes early for a sunset-side seat. Keep sunglasses away from the monkeys.',
    tours: ['uluwatu-temple-sunset-and-kecak-fire-dance-tour', 'uluwatu-sunset-kecak-dance-jimbaran-seafood-dinner-tour'] },
  { slug: 'bukit-beaches', title: 'Bukit beaches', region: 'bukit', slot: 'morning', interests: ['beaches'],
    summary: 'Melasti, Padang Padang and Bingin: white sand below limestone cliffs.', tip: 'Check the tide; some coves disappear at high water.' },
  { slug: 'jimbaran-seafood', title: 'Seafood on Jimbaran beach', region: 'bukit', slot: 'evening', interests: ['food', 'beaches'],
    summary: 'Grilled fish at tables on the sand as the planes come in over the bay.' },
  { slug: 'surf-lesson', title: 'Surf lesson', region: 'south', slot: 'morning', interests: ['beaches', 'adventure'], tags: ['water'],
    summary: 'Beginner lessons on the sandy beach breaks of Kuta, Legian and Seminyak.', tours: ['seminyak-beach-guided-surf-lesson'] },
  { slug: 'canggu-sunset', title: 'Sunset at Echo Beach or Batu Bolong', region: 'south', slot: 'sunset', interests: ['beaches'],
    summary: 'Surfers, beanbags and the west-coast sunset.' },
  { slug: 'sanur-morning', title: 'Sanur beachfront at sunrise', region: 'sanur', slot: 'sunrise', interests: ['beaches', 'wellness'],
    summary: 'The paved promenade along the reef-sheltered beach, with jukung boats pulled up on the sand.' },
  { slug: 'denpasar', title: 'Denpasar markets and Bali Museum', region: 'sanur', slot: 'morning', interests: ['culture', 'food'],
    summary: 'Badung market, the flower stalls of Kumbasari and the Bali Museum beside Puputan square.', tours: ['denpasar-discovery-a-glimpse-into-balis-heart-and-histo'] },

  // Islands
  { slug: 'nusa-penida', title: 'Nusa Penida day trip', region: 'penida', slot: 'fullday', interests: ['beaches', 'adventure'], tags: ['water'],
    summary: 'Fast boat from Sanur to Kelingking cliff, Broken Beach and Crystal Bay.', tip: 'Roads on Penida are rough and the boat can be cancelled in high swell. A long day.',
    tours: ['nusa-penida-island-day-trip-kelingking-beach-crystal-ba', 'nusa-penida-private-exploration-island-wonders-tailored'], long: true },
]
/** Places stay as named; titles, descriptions and tips come back in the page's language. */
export const OUTINGS: Outing[] = OUTING_DATA.map((o) => localizedItem(`outing.${o.slug}`, o, ['title', 'summary', 'tip']))

/* ---------- Calendar for one day ---------- */

export type DayCalendar = {
  date: string
  holy: HolyDay[]
  holiday?: PublicHoliday
  ceremonies: { temple: Temple; day: number; of: number }[]
  nyepi: boolean
  nyepiEve: boolean
  purnama: boolean
  tilem: boolean
}

const DAY = 86_400_000
export const addDays = (iso: string, n: number) => new Date(Date.parse(`${iso}T00:00:00Z`) + n * DAY).toISOString().slice(0, 10)

export function dayCalendar(iso: string, temples: Temple[]): DayCalendar {
  const [y, m, d] = iso.split('-').map(Number)
  const holiday = PUBLIC_HOLIDAYS[iso]
  const ceremonies = temples.flatMap((t) => {
    const of = Math.max(1, t.odalan.days ?? 1)
    const peaks = odalanDates(t, addDays(iso, -(of - 1)), iso)
    return peaks.map((p) => ({ temple: t, day: Math.round((Date.parse(iso) - Date.parse(p)) / DAY) + 1, of }))
  })
  const ld = lunarDay(iso)
  return {
    date: iso, holy: holyDays(y, m, d), holiday, ceremonies,
    nyepi: !!holiday?.name.startsWith('Nyepi'),
    nyepiEve: !!PUBLIC_HOLIDAYS[addDays(iso, 1)]?.name.startsWith('Nyepi'),
    purnama: !!ld?.purnama, tilem: !!ld?.tilem,
  }
}

/* ---------- Planning ---------- */

export type PlanInput = { from: string; to: string; base: Base; interests: Interest[]; pace: Pace }
export type PlanItem = { slot: Slot; outing?: Outing; title: string; summary: string; why?: string; tip?: string; drive?: number; href?: string }
export type PlanDay = { date: string; cal: DayCalendar; kind: 'arrival' | 'departure' | 'nyepi' | 'day'; items: PlanItem[]; notes: string[] }
export type Plan = { input: PlanInput; days: PlanDay[]; highlights: { date: string; text: string; href?: string }[]; warnings: string[] }

const has = (cal: DayCalendar, ...slugs: string[]) => cal.holy.some((h) => slugs.includes(h.slug))

/** Calendar bonus (and reason) for an outing on a day; -Infinity if it should not be visited. */
function calendarFit(o: Outing, cal: DayCalendar): { score: number; why?: string } {
  let score = 0
  let why: string | undefined
  const cer = o.temple ? cal.ceremonies.find((c) => c.temple.slug === o.temple) : undefined
  if (cer) {
    if (cer.temple.visitors === 'closed') return { score: -Infinity }
    const peak = cer.day === 1
    score += peak ? 7 : 3
    const ceremony = cer.temple.odalan.ceremony && cer.temple.odalan.ceremony !== 'Odalan' ? cer.temple.odalan.ceremony : tr('plan.why.odalan-name', "Temple ceremony (odalan)")
    const when = cer.of > 1 ? tr('plan.why.day-of', "day {day} of about {of}", { day: cer.day, of: cer.of }) : tr('plan.why.today', "today")
    why = cer.temple.visitors === 'outer'
      ? tr('plan.why.ceremony-outer', "{ceremony} {when}: offerings, gamelan and processions. Dress respectfully; visitors stay in the outer courtyard.", { ceremony, when })
      : tr('plan.why.ceremony', "{ceremony} {when}: offerings, gamelan and processions. Dress respectfully.", { ceremony, when })
  }
  if (o.tags?.includes('village') && has(cal, 'galungan', 'umanis-galungan', 'kuningan', 'penampahan-galungan')) {
    score += has(cal, 'galungan', 'umanis-galungan') ? 5 : has(cal, 'kuningan') ? 4 : 2
    why = tr('plan.why.galungan', "Galungan time: tall penjor arch over the street outside every house.")
  }
  if (o.tags?.includes('holy-spring') && (cal.purnama || cal.tilem)) {
    score += 2; why = cal.purnama ? tr('plan.why.purnama', "Full moon: Balinese come to pray and purify. Go early and give worshippers space.") : tr('plan.why.tilem', "New moon: Balinese come to pray and purify. Go early and give worshippers space.")
  }
  if (has(cal, 'kuningan') && o.slot !== 'sunrise' && o.slot !== 'morning' && (o.temple || o.tags?.includes('village'))) score -= 3 // rites end by midday
  if ((cal.holiday || has(cal, 'galungan', 'kuningan')) && o.tags?.includes('domestic-favourite')) score -= 2
  return { score, why }
}

const WEEKLY_EVENING_DATA: Partial<Record<Region, { title: string; summary: string; href: string }>> = {
  ubud: { title: 'Balinese dance at Ubud Palace', summary: 'Legong, Barong or Ramayana in the palace courtyard, 7:30 pm.', href: '/events/#every-evening' },
}
const WEEKLY_EVENING = Object.fromEntries(Object.entries(WEEKLY_EVENING_DATA).map(([k, v]) => [k, localizedItem(`plan.evening.${k}`, v!, ['title', 'summary'])])) as typeof WEEKLY_EVENING_DATA

export function planTrip(input: PlanInput, temples: Temple[], tourSlugs: Set<string>): Plan {
  const { from, to, base, interests, pace } = input
  const dates: string[] = []
  for (let d = from; d <= to && dates.length < 31; d = addDays(d, 1)) dates.push(d)
  const cals = dates.map((d) => dayCalendar(d, temples))
  const fullDays = cals.filter((c, i) => i > 0 && i < dates.length - 1 && !c.nyepi).length
  const maxDrive = pace === 'full' ? 2.5 : 1.5
  const used = new Set<string>()
  const regionByDay: (Region | undefined)[] = []
  let longTrips = 0

  const linkTours = (o: Outing) => (o.tours ?? []).filter((s) => tourSlugs.has(s))
  const interestScore = (o: Outing) => {
    const m = o.interests.filter((i) => interests.includes(i)).length
    return m ? 3 + (m - 1) : -4
  }
  const score = (o: Outing, cal: DayCalendar, i: number, slots: Slot[]) => {
    if (used.has(o.slug) || !slots.includes(o.slot)) return { s: -Infinity }
    const drive = driveHours(base, o.region)
    const fit = calendarFit(o, cal)
    if (fit.score === -Infinity) return { s: -Infinity }
    if (drive > maxDrive && !(fit.score >= 6 && drive <= maxDrive + 1)) return { s: -Infinity }
    if (o.long && drive > 1.5 && (fullDays < 4 || longTrips >= Math.max(1, Math.floor(fullDays / 4)))) return { s: -Infinity }
    if (cal.nyepiEve && drive > 1) return { s: -Infinity }
    let s = interestScore(o) + fit.score - drive * 1.2
    if (regionByDay[i - 1] === o.region) s -= 2
    else if (regionByDay.includes(o.region) && o.region !== BASE_REGION[base]) s -= 1
    return { s, why: fit.why, drive }
  }

  const days: PlanDay[] = cals.map((cal, i) => ({
    date: cal.date, cal, items: [], notes: [],
    kind: cal.nyepi ? 'nyepi' : i === 0 ? 'arrival' : i === dates.length - 1 && dates.length > 1 ? 'departure' : 'day',
  }))

  const put = (day: PlanDay, i: number, o: Outing, why?: string) => {
    used.add(o.slug)
    regionByDay[i] = regionByDay[i] ?? o.region
    if (o.long && driveHours(base, o.region) > 1.5) longTrips++
    const tours = linkTours(o)
    day.items.push({ slot: o.slot, outing: o, title: o.title, summary: o.summary, why, tip: o.tip, drive: driveHours(base, o.region), href: o.temple ? `/temples/${o.temple}/` : tours[0] ? `/tours/${tours[0]}/` : undefined })
  }
  const MAIN: Slot[] = ['sunrise', 'morning', 'fullday']
  const SECOND: Slot[] = ['afternoon', 'sunset']

  // 1. Calendar-led picks first, so a ceremony or Galungan outing lands on its best day.
  const led = days.flatMap((day, i) => day.kind !== 'day' ? [] : OUTINGS.map((o) => ({ i, o, fit: calendarFit(o, day.cal).score, r: score(o, day.cal, i, [...MAIN, ...SECOND]) })))
    .filter((x) => x.fit >= 4 && x.r.s > -Infinity && interestScore(x.o) > 0)
    .sort((a, b) => b.r.s - a.r.s || a.i - b.i)
  for (const x of led) if (!used.has(x.o.slug) && !days[x.i].items.length) put(days[x.i], x.i, x.o, x.r.why)

  // 2. Fill each day: one main outing, plus an afternoon or sunset nearby when the pace is full.
  days.forEach((day, i) => {
    const cal = day.cal
    if (day.kind === 'nyepi') {
      day.items.push({ slot: 'fullday', title: tr('plan.nyepi.title', "Nyepi: a day of silence"), summary: tr('plan.nyepi.summary', "From 6 am to 6 am the next day nobody goes out, works or lights fires; the airport is closed. Hotels serve guests inside. Enjoy a day off and a sky full of stars.") })
      return
    }
    if (day.kind === 'arrival') {
      day.items.push({ slot: 'evening', title: tr('plan.arrive.title', "Arrive and settle in"), summary: tr('plan.arrive.summary', "Get to {base} and keep the first evening easy.", { base: BASE_LABEL[base] }) })
    } else if (day.kind === 'departure') {
      day.items.push({ slot: 'morning', title: tr('plan.last.title', "Last morning"), summary: tr('plan.last.summary', "Keep it near your base. Allow at least 1 hour to the airport from the south and 1.5 to 2 hours from Ubud, more in the late afternoon.") })
    } else {
      const hasSlot = (slots: Slot[]) => day.items.some((it) => slots.includes(it.slot))
      const pick = (slots: Slot[], regionNear?: Region) =>
        OUTINGS.map((o) => ({ o, r: score(o, cal, i, slots) }))
          .filter((x) => x.r.s > -Infinity && (!regionNear || near(regionNear, x.o.region)))
          .sort((a, b) => b.r.s - a.r.s)[0]
      const led = regionByDay[i]
      if (!hasSlot(MAIN) && (pace === 'full' || !day.items.length)) {
        const m = pick(pace === 'full' ? MAIN : [...MAIN, 'sunset'], led)
        if (m) put(day, i, m.o, m.r.why)
      }
      const anchor = regionByDay[i]
      if (pace === 'full' && !hasSlot(['fullday']) && !hasSlot(SECOND)) {
        const s = pick(SECOND, anchor ?? BASE_REGION[base])
        if (s) put(day, i, s.o, s.r.why)
      }
      if (!day.items.length) day.items.push({ slot: 'morning', title: tr('plan.free.title', "Free day"), summary: tr('plan.free.summary', "Pool, beach or a walk around your neighbourhood.") })
    }
    // Evenings: Kecak or the Ubud Palace dance once per trip, when you are nearby.
    const region = regionByDay[i] ?? BASE_REGION[base]
    const ev = WEEKLY_EVENING[region === 'klungkung' || region === 'batur' ? 'ubud' : region]
    if (ev && !used.has('ubud-evening') && day.kind !== 'departure' && !day.items.some((it) => it.slot === 'evening' && it.outing) && driveHours(base, 'ubud') <= 0.5 && !cal.nyepiEve) {
      used.add('ubud-evening')
      day.items.push({ slot: 'evening', title: ev.title, summary: ev.summary, href: ev.href })
    }
    const seafood = OUTINGS.find((o) => o.slug === 'jimbaran-seafood')!
    if (pace === 'full' && interests.includes('food') && !used.has(seafood.slug) && day.kind === 'day' && driveHours(base, 'bukit') <= 0.75 && !day.items.some((it) => it.slot === 'evening') && !cal.nyepiEve) put(day, i, seafood)
    if (cal.nyepiEve) {
      day.items.push({ slot: 'evening', title: tr('plan.ogoh.title', "Ogoh-ogoh parades"), summary: tr('plan.ogoh.summary', "On the eve of Nyepi every banjar carries its giant demon effigy through the streets at dusk, then burns it. Watch near your base; roads close.") })
      day.notes.push(tr('plan.note.nyepi-eve', "Stock up today: shops and warungs close tomorrow, and hotels ask guests to stay inside."))
    }
    if (has(cal, 'ngembak-geni')) day.notes.push(tr('plan.note.ngembak-geni', "Ngembak Geni: families visit each other. In Sesetan, Denpasar, young people hold the Omed-omedan kissing festival in the afternoon."))
    if (has(cal, 'galungan')) day.notes.push(tr('plan.note.galungan', "Galungan: Balinese spend the day at family and village temples. Some drivers, shops and restaurants take the day off; book ahead."))
    if (has(cal, 'kuningan')) day.notes.push(tr('plan.note.kuningan', "Kuningan: rites finish by midday, so see temples in the morning."))
    if (cal.holiday && !cal.nyepi) day.notes.push(cal.holiday.type === 'national' ? tr('plan.note.holiday', "{name} (public holiday): expect domestic crowds at Bedugul, Kintamani and Tanah Lot.", { name: cal.holiday.name.replace(/\s*\([^)]*\)$/, '') }) : tr('plan.note.leave', "{name} (collective leave): expect domestic crowds at Bedugul, Kintamani and Tanah Lot.", { name: cal.holiday.name.replace(/\s*\([^)]*\)$/, '') }))
    for (const c of cal.ceremonies) {
      if (c.temple.visitors !== 'closed' || (c.day > 1 && i > 0)) continue
      const until = new Intl.DateTimeFormat(intlLocale(), { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(`${addDays(cal.date, c.of - c.day)}T00:00:00Z`))
      day.notes.push(tr('plan.note.temple-closed', "{temple} is closed to tourists for its ceremony until {until}.", { temple: c.temple.name, until }))
    }
  })

  // Order items within a day by time.
  const order: Slot[] = ['sunrise', 'morning', 'fullday', 'afternoon', 'sunset', 'evening']
  for (const d of days) d.items.sort((a, b) => order.indexOf(a.slot) - order.indexOf(b.slot))

  // Trip-level highlights and warnings.
  const highlights: Plan['highlights'] = []
  const warnings: string[] = []
  for (const cal of cals) {
    if (cal.nyepi) highlights.push({ date: cal.date, text: tr('plan.hl.nyepi', "Nyepi, the Day of Silence"), href: '/events/' })
    if (cal.nyepiEve) highlights.push({ date: cal.date, text: tr('plan.hl.ogoh-ogoh', "Ogoh-ogoh parades (eve of Nyepi)") })
    for (const h of cal.holy.filter((h) => h.major)) highlights.push({ date: cal.date, text: h.name, href: `/events/balinese-calendar/${h.slug}/` })
    if (cal.purnama) highlights.push({ date: cal.date, text: tr('plan.hl.purnama', "Purnama (full moon)"), href: '/events/balinese-calendar/purnama/' })
    for (const c of cal.ceremonies.filter((c) => c.day === 1 && (c.temple.kind === 'sad-kahyangan' || c.temple.kind === 'kahyangan-jagat' || c.temple.kind === 'sea'))) {
      highlights.push({ date: cal.date, text: (c.temple.visitors === 'closed' ? tr('plan.hl.odalan-closed', "{ceremony} at {temple} (closed to tourists)", { ceremony: c.temple.odalan.ceremony || 'Odalan', temple: c.temple.name }) : tr('plan.hl.odalan', "{ceremony} at {temple}", { ceremony: c.temple.odalan.ceremony || 'Odalan', temple: c.temple.name })), href: `/temples/${c.temple.slug}/` })
    }
  }
  if (cals[0]?.nyepi || cals.at(-1)?.nyepi) warnings.push(tr('plan.warn.nyepi-flight', "Your arrival or departure falls on Nyepi, when Bali airport is closed for 24 hours. Change the flight."))
  else if (cals.some((c) => c.nyepi)) warnings.push(tr('plan.warn.nyepi', "Nyepi falls during your trip: the whole island, including the airport, shuts down for 24 hours from 6 am. Plan to spend it at your hotel."))
  if (dates.length > 1 && cals.some((c) => has(c, 'galungan'))) warnings.push(tr('plan.warn.galungan', "Galungan falls during your trip: the best time to see Balinese life, but book drivers and tours early."))

  return { input, days, highlights, warnings }
}
