/**
 * Balinese pawukon calendar (210-day cycle) and the holy days that follow from it.
 *
 * Every day has a wuku (30 seven-day weeks), a saptawara (7-day weekday), a pancawara (5-day market week)
 * and a triwara (3-day week). Holy days are fixed combinations of these, so they can be computed exactly.
 *
 * Anchor: Sunday 1 November 2026 is Redite Paing Sinta, day 1 of the cycle (Banyu Pinaruh).
 * Checked against published dates: Galungan 17 Jun 2026, 13 Jan 2027 and 11 Aug 2027;
 * Kuningan 23 Jan 2027; Saraswati 29 May 2027; Pagerwesi 2 Jun 2027.
 *
 * Lunar dates (Purnama, Tilem, Nyepi) are not computed here: they follow the Saka calendar and are
 * entered as events in the CMS from official announcements instead.
 */

export const WUKU = [
  'Sinta', 'Landep', 'Ukir', 'Kulantir', 'Tolu', 'Gumbreg', 'Wariga', 'Warigadean', 'Julungwangi', 'Sungsang',
  'Dungulan', 'Kuningan', 'Langkir', 'Medangsia', 'Pujut', 'Pahang', 'Krulut', 'Merakih', 'Tambir', 'Medangkungan',
  'Matal', 'Uye', 'Menail', 'Prangbakat', 'Bala', 'Ugu', 'Wayang', 'Klawu', 'Dukut', 'Watugunung',
] as const
export const SAPTAWARA = ['Redite', 'Soma', 'Anggara', 'Buda', 'Wraspati', 'Sukra', 'Saniscara'] as const
export const PANCAWARA = ['Umanis', 'Paing', 'Pon', 'Wage', 'Kliwon'] as const
export const TRIWARA = ['Pasah', 'Beteng', 'Kajeng'] as const

const ANCHOR_UTC = Date.UTC(2026, 10, 1) // 2026-11-01, Redite Paing Sinta
const DAY = 86_400_000

export type Pawukon = {
  /** 0–209 */
  day: number
  wuku: (typeof WUKU)[number]
  /** 1–30 */
  wukuNumber: number
  saptawara: (typeof SAPTAWARA)[number]
  pancawara: (typeof PANCAWARA)[number]
  triwara: (typeof TRIWARA)[number]
}

/** Pawukon for a calendar date (year, month 1–12, day). */
export function pawukon(year: number, month: number, date: number): Pawukon {
  const diff = Math.round((Date.UTC(year, month - 1, date) - ANCHOR_UTC) / DAY)
  const day = ((diff % 210) + 210) % 210
  return {
    day,
    wuku: WUKU[Math.floor(day / 7)],
    wukuNumber: Math.floor(day / 7) + 1,
    saptawara: SAPTAWARA[day % 7],
    pancawara: PANCAWARA[(day + 1) % 5],
    triwara: TRIWARA[day % 3],
  }
}

import { localizedItem } from './i18n'
import { LUNAR_FROM, LUNAR_HOLY, LUNAR_UNTIL, MOON_DAYS } from './lunar'

export type HolyDay = {
  slug: string
  name: string
  /** One sentence, written for visitors. */
  summary: string
  /** Major days affect traffic, opening hours and temple access. */
  major: boolean
  /** How the date is set, shown on the holy day's page. */
  cycle: string
  /** Longer explanation for the holy day's own page. */
  details?: string[]
  /** Practical notes for visitors. */
  tips?: string[]
}

const d = (wuku: number, saptawara: number) => (wuku - 1) * 7 + saptawara
const EVERY_210 = 'Every 210 days (pawukon cycle)'
const TUMPEK = 'Every 210 days; one of six Tumpek days, which fall every 35 days on Saniscara Kliwon'

const DAYS: HolyDay[] = [
  { slug: 'banyu-pinaruh', name: 'Banyu Pinaruh', major: false, cycle: EVERY_210,
    summary: 'The morning after Saraswati, Balinese bathe in the sea or at springs to purify themselves.',
    details: ['Banyu Pinaruh opens the new pawukon cycle on Redite Paing Sinta. Before dawn families go to the beach, a river or a holy spring to bathe and pray, then share a simple meal of yellow rice and jamu.'],
    tips: ['Beaches such as Sanur, Kuta and Pantai Klotok near Klungkung are busy with families early in the morning.'] },
  { slug: 'soma-ribek', name: 'Soma Ribek', major: false, cycle: EVERY_210,
    summary: 'Day of thanks for rice and food; rice is left untouched in the granary.',
    details: ['Soma Ribek honours Dewi Sri, the goddess of rice. Offerings are placed at the rice barn and kitchen, and by custom no rice is pounded or sold that day.'] },
  { slug: 'sabuh-mas', name: 'Sabuh Mas', major: false, cycle: EVERY_210,
    summary: 'Offerings for wealth, jewellery and valuables.',
    details: ['On Sabuh Mas shops, markets and households make offerings for gold, money and valuables, giving thanks for prosperity.'] },
  { slug: 'pagerwesi', name: 'Pagerwesi', major: true, cycle: EVERY_210,
    summary: 'Day of spiritual strength; temple ceremonies across Bali, especially in the north (Buleleng).',
    details: ['Pagerwesi means “iron fence”: a day to strengthen the mind against harmful influences, dedicated to Sang Hyang Pramesti Guru. It falls four days after Saraswati.', 'In Buleleng (north Bali) it is celebrated almost like Galungan, with penjor and family feasts; elsewhere it is a quieter temple day.'],
    tips: ['Expect temple processions and some road closures in Singaraja and the north.'] },
  { slug: 'tumpek-landep', name: 'Tumpek Landep', major: false, cycle: TUMPEK,
    summary: 'Blessing of metal objects: krises, tools, and today cars and motorbikes decorated with offerings.',
    details: ['Landep means sharp. Krises and metal tools are blessed, and in modern Bali so are cars, motorbikes and computers: you will see vehicles wearing palm-leaf decorations all day.'] },
  { slug: 'tumpek-wariga', name: 'Tumpek Wariga (Tumpek Uduh)', major: false, cycle: TUMPEK,
    summary: 'Blessing of trees and plants, 25 days before Galungan, asking for a good harvest.',
    details: ['Also called Tumpek Bubuh or Tumpek Pengatag. Fruit trees and plants receive offerings and a rice porridge (bubuh), with a prayer that they bear fruit in time for Galungan, 25 days later.'] },
  { slug: 'sugihan-jawa', name: 'Sugihan Jawa', major: false, cycle: EVERY_210,
    summary: 'Purification of temples and family shrines ahead of Galungan.',
    details: ['Sugihan Jawa cleanses the outer world, the temples and shrines, six days before Galungan.'] },
  { slug: 'sugihan-bali', name: 'Sugihan Bali', major: false, cycle: EVERY_210,
    summary: 'Personal purification ahead of Galungan.',
    details: ['The day after Sugihan Jawa, Sugihan Bali is for cleansing oneself, often with holy water from a priest.'] },
  { slug: 'penyekeban', name: 'Penyekeban', major: false, cycle: EVERY_210,
    summary: 'Galungan preparations begin; bananas are ripened for offerings.',
    details: ['Three days before Galungan, bananas and fruit are covered (nyekeb) so they ripen in time for offerings. The next day, Penyajaan, is for making jaja rice cakes.'] },
  { slug: 'penampahan-galungan', name: 'Penampahan Galungan', major: true, cycle: EVERY_210,
    summary: 'Eve of Galungan: pigs are slaughtered for the feast and tall penjor poles go up along every road.',
    details: ['Penampahan means slaughter. Early in the morning families prepare lawar and babi guling for the feast, and by evening tall curved bamboo penjor line every road on the island.'],
    tips: ['One of the most photogenic days to drive through villages: the penjor are freshly up.'] },
  { slug: 'galungan', name: 'Galungan', major: true, cycle: 'Every 210 days, on Buda Kliwon Dungulan',
    summary: 'The victory of dharma over adharma; ancestral spirits return home. Families pray at temples in white and festive dress. A public holiday in Bali.',
    details: ['Galungan celebrates the victory of dharma (good) over adharma (evil). The ancestors are believed to return to their family homes, and stay for ten days until Kuningan.', 'Families pray at the house temple, the village temples and often their ancestral village, dressed in white and gold. Schools and government offices in Bali close, and many Balinese staff take the days around Galungan off.'],
    tips: ['Visitors are welcome to watch; wear a sarong and sash if you enter a temple.', 'Roads are busy in the morning as families travel to their home villages; plan day trips for the afternoon.', 'Some local warungs and family-run businesses close for several days.'] },
  { slug: 'umanis-galungan', name: 'Umanis Galungan', major: true, cycle: EVERY_210,
    summary: 'The day after Galungan: family visits and outings; beaches and attractions are busy with locals.',
    details: ['Umanis Galungan is for visiting relatives and enjoying a day out. Children in some villages perform the ngelawang, taking a barong from house to house.'],
    tips: ['Popular spots such as waterfalls, beaches and Bedugul are crowded; go early.'] },
  { slug: 'penampahan-kuningan', name: 'Penampahan Kuningan', major: false, cycle: EVERY_210,
    summary: 'Preparations for Kuningan.' },
  { slug: 'kuningan', name: 'Kuningan', major: true, cycle: 'Every 210 days, ten days after Galungan',
    summary: 'Ten days after Galungan the ancestors return to heaven. Yellow rice offerings; ceremonies end by midday. A public holiday in Bali.',
    details: ['Kuningan closes the Galungan period. Offerings of yellow rice (kuning means yellow) and hanging decorations such as tamiang and endongan are made, and prayers are finished before midday, when the ancestors depart.'],
    tips: ['Go to temple ceremonies in the morning; by early afternoon they are over.'] },
  { slug: 'tumpek-krulut', name: 'Tumpek Krulut', major: false, cycle: TUMPEK,
    summary: 'Blessing of gamelan and musical instruments; a day dedicated to art and love.',
    details: ['Gamelan orchestras and dance costumes are blessed. Krulut is linked with lulut, affection, and the day is sometimes called Balinese Valentine’s Day.'] },
  { slug: 'tumpek-kandang', name: 'Tumpek Kandang', major: false, cycle: TUMPEK,
    summary: 'Blessing of animals and livestock; cows and pigs are decorated with offerings.',
    details: ['Also called Tumpek Uye. Cows, pigs, chickens and pets receive offerings and are dressed with palm-leaf ornaments in thanks for their service.'] },
  { slug: 'tumpek-wayang', name: 'Tumpek Wayang', major: false, cycle: TUMPEK,
    summary: 'Blessing of wayang shadow puppets and performing arts; purification ceremonies for children born in the wuku Wayang.',
    details: ['Shadow puppets and the performing arts are blessed. Wuku Wayang is considered a vulnerable week, so children born in it receive a purification (sapuh leger) with a special wayang performance.'] },
  { slug: 'saraswati', name: 'Saraswati', major: true, cycle: 'Every 210 days, on the last day of the cycle',
    summary: 'Day of the goddess of knowledge: books and schools receive offerings; students pray at temples in the morning.',
    details: ['Saraswati honours the goddess of knowledge, learning and the arts. Lontar manuscripts and books receive offerings and by custom are not read that day.', 'Students go to school and to temples in their traditional dress in the morning; the next day is Banyu Pinaruh.'],
    tips: ['Temples near schools and universities are especially lively in the morning.'] },
  { slug: 'anggar-kasih', name: 'Anggar Kasih', major: false, cycle: 'Every 35 days, on Anggara Kliwon',
    summary: 'Anggara Kliwon: a day for offerings and self-reflection; many temples hold their anniversary (odalan).',
    details: ['Anggar Kasih (Tuesday Kliwon) is a day to calm the mind and make offerings at the family temple; a number of temples celebrate their odalan on it.'] },
  { slug: 'buda-kliwon', name: 'Buda Kliwon', major: false, cycle: 'Every 35 days, on Buda Kliwon',
    summary: 'Buda Kliwon: offerings at family temples; a favoured day for temple anniversaries.',
    details: ['Wednesday Kliwon is considered auspicious. Galungan and Pagerwesi both fall on a Buda Kliwon.'] },
]

const KAJENG_KLIWON: HolyDay = {
  slug: 'kajeng-kliwon', name: 'Kajeng Kliwon', major: false, cycle: 'Every 15 days, when Kajeng and Kliwon coincide',
  summary: 'Every 15 days: small offerings at gates and crossroads to keep negative forces at bay.',
  details: ['When the third day of the 3-day week (Kajeng) meets the fifth day of the 5-day week (Kliwon), segehan offerings for the bhuta kala, the unseen lower forces, are placed at house gates and crossroads.', 'It is also known as a night when black magic is strong, so many Balinese stay home after dark.'],
}

const PURNAMA: HolyDay = {
  slug: 'purnama', name: 'Purnama', major: false, cycle: 'Every full moon, as set by the Balinese Saka calendar',
  summary: 'Full moon: a day of prayer and temple offerings; many temples hold their anniversary.',
  details: ['On Purnama, the full moon, Balinese pray at their family and village temples to receive blessings. Many temples hold their odalan (anniversary) on a full moon, so it is a good day to see a ceremony.', 'The Balinese date follows the Saka calendar and can differ by a day from the astronomical full moon.'],
  tips: ['Ask your host which temples nearby are celebrating; visitors in temple dress are usually welcome.'],
}
const TILEM: HolyDay = {
  slug: 'tilem', name: 'Tilem', major: false, cycle: 'Every new moon, as set by the Balinese Saka calendar',
  summary: 'New moon: a day of purification and prayer at temples.',
  details: ['Tilem, the dark moon, is a day for cleansing and prayer. Tilem Kesanga, the new moon before Nyepi, is the most important: it is the day of the Melasti and Pengerupukan rituals and the Ogoh-Ogoh parades.', 'The Balinese date follows the Saka calendar and can differ by a day from the astronomical new moon.'],
}
const LUNAR_DAYS: HolyDay[] = [
  { slug: 'siwaratri', name: 'Siwaratri', major: true, cycle: 'Yearly, the night before Tilem Kepitu',
    summary: 'Night of Shiva: devotees stay awake all night in prayer and fasting at temples.',
    details: ['Siwaratri is the night of Lord Shiva, the darkest night of the year. Devotees fast and keep vigil (mekemit) through the night at temples, reflecting on their actions over the past year.'],
    tips: ['Temples are busy through the night; visitors should keep quiet and dress respectfully.'] },
  { slug: 'ngembak-geni', name: 'Ngembak Geni', major: true, cycle: 'Yearly, the day after Nyepi',
    summary: 'The day after Nyepi: families and friends visit each other to forgive and start the new year fresh.',
    details: ['Ngembak Geni (“relighting the fire”) ends the silence of Nyepi. People visit relatives and friends to ask forgiveness. In Sesetan, Denpasar, young people hold the Omed-Omedan, the famous “kissing ritual”.'],
    tips: ['Traffic, shops and the airport return to normal from 6 am; expect busy roads.'] },
]

/** Village traditions set by the Balinese calendar: each belongs to one village or temple. */
const TRADITIONS: HolyDay[] = [
  { slug: 'omed-omedan', name: 'Omed-Omedan', major: false, cycle: 'Yearly, on Ngembak Geni, the day after Nyepi',
    summary: 'In Banjar Kaja, Sesetan (Denpasar), unmarried young men and women pull each other into an embrace while the crowd throws water.',
    details: ['Omed-Omedan (“pull-pull”) is a ritual of the youth of Banjar Kaja in Sesetan, south Denpasar, held on Ngembak Geni, the day after Nyepi. Two groups of unmarried young people face each other; one from each side is carried forward and the pair embrace, often kiss, until the elders douse them with water.'],
    tips: ['It takes place in the afternoon on the main road through Sesetan, which is closed and very crowded; arrive early.', 'Expect to get wet.'] },
  { slug: 'mekotek', name: 'Mekotek', major: false, cycle: 'Every 210 days, on Kuningan',
    summary: 'In Munggu (Mengwi, Badung), men clash long wooden poles into tall pyramids and climb them, a re-enactment of an old victory and a prayer for safety.',
    details: ['On Kuningan the men of Desa Munggu, dressed in temple clothes, carry long poles of pulet wood through the village. Groups lean the poles together into towering pyramids, and a brave man climbs to the top while the crowd pushes the groups against each other.', 'The tradition is linked to the troops of the Mengwi kingdom returning from battle, and to a wish to keep the village safe from misfortune.'],
    tips: ['It starts around midday after prayers at the village temple; watch from a safe distance as the pole pyramids can topple.'] },
  { slug: 'ngerebong', name: 'Ngerebong', major: false, cycle: 'Every 210 days, on Redite Pon Medangsia, eight days after Kuningan',
    summary: 'At Pura Petilan in Kesiman (Denpasar), men in trance turn kris daggers against their own chests in a ceremony to keep harmony between people and the unseen world.',
    details: ['Ngerebong is held at Pura Petilan (Pura Pengerebongan) in Kesiman, east Denpasar, on the Sunday eight days after Kuningan. Sacred barong and rangda masks are carried around the temple, gamelan plays, and many men fall into trance and press kris daggers against their chests without being hurt.', 'It is one of the strongest trance ceremonies on the island and draws people from all over Denpasar.'],
    tips: ['Wear temple dress and stand back from the people in trance; the procession around the temple is the best place to watch.'] },
]

/** Holy day names stay Balinese; the explanations come back in the page's language. */
export const ALL_HOLY_DAYS: HolyDay[] = [...DAYS, KAJENG_KLIWON, PURNAMA, TILEM, ...LUNAR_DAYS, ...TRADITIONS].map((h) =>
  localizedItem(`holy.${h.slug}`, h, ['summary', 'cycle', 'details', 'tips']))
export const holyDayBySlug = (slug: string) => ALL_HOLY_DAYS.find((h) => h.slug === slug)

const bySlug = Object.fromEntries(ALL_HOLY_DAYS.map((h) => [h.slug, h])) as Record<string, HolyDay>
const PAWUKON: Record<number, string> = {
  [d(1, 0)]: 'banyu-pinaruh', [d(1, 1)]: 'soma-ribek', [d(1, 2)]: 'sabuh-mas', [d(1, 3)]: 'pagerwesi',
  [d(2, 6)]: 'tumpek-landep', [d(7, 6)]: 'tumpek-wariga', [d(10, 4)]: 'sugihan-jawa', [d(10, 5)]: 'sugihan-bali',
  [d(11, 0)]: 'penyekeban', [d(11, 2)]: 'penampahan-galungan', [d(11, 3)]: 'galungan', [d(11, 4)]: 'umanis-galungan',
  [d(12, 5)]: 'penampahan-kuningan', [d(12, 6)]: 'kuningan', [d(17, 6)]: 'tumpek-krulut', [d(22, 6)]: 'tumpek-kandang',
  [d(27, 6)]: 'tumpek-wayang', [d(30, 6)]: 'saraswati',
}
/** Village traditions on pawukon days: Mekotek on Kuningan, Ngerebong on Redite Pon Medangsia. */
const PAWUKON_TRADITIONS: Record<number, string> = { [d(12, 6)]: 'mekotek', [d(14, 0)]: 'ngerebong' }

const key = (y: number, m: number, day: number) => `${y}-${String(m).padStart(2, '0')}-${String(day).padStart(2, '0')}`

/** Is the lunar table available for this date? */
export const lunarKnown = (iso: string) => iso >= LUNAR_FROM && iso <= LUNAR_UNTIL

/** Holy days falling on a calendar date (empty when none). Purnama/Tilem get their sasih in the name. */
export function holyDays(year: number, month: number, date: number): HolyDay[] {
  const p = pawukon(year, month, date)
  const iso = key(year, month, date)
  const out: HolyDay[] = []
  if (PAWUKON[p.day]) out.push(bySlug[PAWUKON[p.day]])
  if (LUNAR_HOLY[iso]) out.push(bySlug[LUNAR_HOLY[iso]])
  if (PAWUKON_TRADITIONS[p.day]) out.push(bySlug[PAWUKON_TRADITIONS[p.day]])
  if (LUNAR_HOLY[iso] === 'ngembak-geni') out.push(bySlug['omed-omedan'])
  const moon = MOON_DAYS[iso]
  if (moon) {
    const base = bySlug[moon.kind]
    out.push({ ...base, name: `${base.name} ${moon.sasih}`, major: moon.kind === 'tilem' && moon.sasih === 'Kesanga' })
  }
  if (p.triwara === 'Kajeng' && p.pancawara === 'Kliwon') out.push(bySlug['kajeng-kliwon'])
  // Weekly Kliwon observances, unless a bigger day already falls on them (Galungan, Pagerwesi…).
  if (!PAWUKON[p.day] && p.pancawara === 'Kliwon') {
    if (p.saptawara === 'Anggara') out.push(bySlug['anggar-kasih'])
    if (p.saptawara === 'Buda') out.push(bySlug['buda-kliwon'])
  }
  return out
}

/** The next `count` dates (YYYY-MM-DD, Bali time) of a holy day, from `from` onwards, within ~2 years. */
export function nextDates(slug: string, from: [number, number, number], count = 3): string[] {
  const out: string[] = []
  for (let i = 0; i < 800 && out.length < count; i++) {
    const t = new Date(Date.UTC(from[0], from[1] - 1, from[2] + i))
    const [y, m, day] = [t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate()]
    if (holyDays(y, m, day).some((h) => h.slug === slug)) out.push(key(y, m, day))
  }
  return out
}
