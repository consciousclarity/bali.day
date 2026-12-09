import type { Payload } from 'payload'

/**
 * Yearly festivals whose 2027 dates are not announced yet. They go in with the usual month(s)
 * and datesConfirmed: false; set the real dates and tick the box once organisers publish them.
 * Indonesian is written alongside (machine status, so a reviewer can still check it).
 */
type Seed = {
  slug: string
  type: 'festival' | 'ceremony'
  from: string // first day of the usual month, YYYY-MM-DD
  to: string // last day of the usual (last) month
  destination?: string
  venue?: string
  externalUrl?: string
  en: { title: string; excerpt: string }
  id: { title: string; excerpt: string }
}

const EVENTS: Seed[] = [
  { slug: 'semarapura-festival-2027', type: 'festival', from: '2027-04-01', to: '2027-04-30', destination: 'klungkung', venue: 'Semarapura, Klungkung',
    en: { title: 'Semarapura Festival 2027', excerpt: 'Klungkung’s regency festival in the old royal capital of Semarapura, with performances, parades and local crafts around the Kerta Gosa.' },
    id: { title: 'Semarapura Festival 2027', excerpt: 'Festival Kabupaten Klungkung di bekas ibu kota kerajaan Semarapura, dengan pertunjukan, pawai, dan kerajinan lokal di sekitar Kerta Gosa.' } },
  { slug: 'ubud-food-festival-2027', type: 'festival', from: '2027-05-01', to: '2027-05-31', destination: 'ubud', venue: 'Taman Kuliner, Ubud', externalUrl: 'https://ubudfoodfestival.com/',
    en: { title: 'Ubud Food Festival 2027', excerpt: 'Indonesia’s leading food festival: a market of Indonesian dishes, cooking demonstrations, food talks and special dinners in Ubud restaurants. Entry to the main site is free; dinners and tours need tickets.' },
    id: { title: 'Ubud Food Festival 2027', excerpt: 'Festival kuliner terkemuka di Indonesia: pasar hidangan Nusantara, demo memasak, diskusi kuliner, dan makan malam spesial di restoran-restoran Ubud. Masuk ke lokasi utama gratis; makan malam dan tur perlu tiket.' } },
  { slug: 'perang-pandan-tenganan-2027', type: 'ceremony', from: '2027-06-01', to: '2027-06-30', destination: 'candidasa', venue: 'Tenganan Pegringsingan, Karangasem',
    en: { title: 'Perang Pandan (Mekare-kare) in Tenganan 2027', excerpt: 'In the Bali Aga village of Tenganan, young men duel with bundles of thorny pandan leaves and rattan shields, an offering to the god Indra. The date follows the village’s own calendar; it usually falls in June, during the Tenganan Pegringsingan culture festival.' },
    id: { title: 'Perang Pandan (Mekare-kare) di Tenganan 2027', excerpt: 'Di desa Bali Aga Tenganan, para pemuda saling berhadapan dengan ikatan daun pandan berduri dan perisai rotan, sebagai persembahan kepada Dewa Indra. Tanggalnya mengikuti kalender desa sendiri; biasanya jatuh pada bulan Juni, saat Festival Budaya Tenganan Pegringsingan.' } },
  { slug: 'bali-arts-festival-2027', type: 'festival', from: '2027-06-01', to: '2027-07-31', destination: 'denpasar-city', venue: 'Taman Werdhi Budaya Art Centre, Denpasar',
    en: { title: 'Bali Arts Festival 2027 (Pesta Kesenian Bali)', excerpt: 'Bali’s largest cultural event, held every year since 1979: a month of dance, gamelan, drama and craft from every regency, opening with a big parade in Denpasar. Free to attend.' },
    id: { title: 'Pesta Kesenian Bali 2027', excerpt: 'Acara budaya terbesar di Bali, digelar setiap tahun sejak 1979: sebulan penuh tari, gamelan, drama, dan kerajinan dari seluruh kabupaten, dibuka dengan pawai besar di Denpasar. Gratis untuk umum.' } },
  { slug: 'bali-kite-festival-2027', type: 'festival', from: '2027-07-01', to: '2027-08-31', destination: 'sanur', venue: 'Padang Galak and Mertasari beaches, Sanur',
    en: { title: 'Bali Kite Festival 2027', excerpt: 'In the windy dry season, banjar teams fly giant traditional kites, some needing dozens of people to launch, over the beaches of Sanur. The Rare Angon festival is the best known; exact days depend on the wind.' },
    id: { title: 'Festival Layang-Layang Bali 2027', excerpt: 'Pada musim kemarau yang berangin, tim-tim banjar menerbangkan layang-layang tradisional raksasa, sebagian perlu puluhan orang untuk menaikkannya, di atas pantai-pantai Sanur. Festival Rare Angon adalah yang paling terkenal; harinya bergantung pada angin.' } },
  { slug: 'ubud-village-jazz-festival-2027', type: 'festival', from: '2027-08-01', to: '2027-08-31', destination: 'ubud', venue: 'Ubud', externalUrl: 'https://www.ubudvillagejazzfestival.com/',
    en: { title: 'Ubud Village Jazz Festival 2027', excerpt: 'Two evenings of jazz by the river in Ubud, with Indonesian and international musicians, run by local musicians since 2013.' },
    id: { title: 'Ubud Village Jazz Festival 2027', excerpt: 'Dua malam musik jazz di tepi sungai di Ubud, bersama musisi Indonesia dan mancanegara, diselenggarakan oleh musisi lokal sejak 2013.' } },
  { slug: 'buleleng-festival-2027', type: 'festival', from: '2027-08-01', to: '2027-08-31', destination: 'buleleng', venue: 'Singaraja, Buleleng',
    en: { title: 'Buleleng Festival 2027', excerpt: 'North Bali’s regency festival in Singaraja: several days of performances, culinary stalls and exhibitions from the villages of Buleleng.' },
    id: { title: 'Buleleng Festival 2027', excerpt: 'Festival Kabupaten Buleleng di Singaraja: beberapa hari pertunjukan, stan kuliner, dan pameran dari desa-desa di Buleleng.' } },
  { slug: 'makepung-festival-2027', type: 'festival', from: '2027-08-01', to: '2027-08-31', destination: 'jembrana', venue: 'Jembrana',
    en: { title: 'Makepung buffalo races 2027', excerpt: 'In Jembrana, west Bali, pairs of decorated water buffalo pull small chariots in races along dirt tracks between the rice fields. The festival is in August; local races run through the second half of the year.' },
    id: { title: 'Balap Kerbau Makepung 2027', excerpt: 'Di Jembrana, Bali barat, pasangan kerbau berhias menarik kereta kecil dalam balapan di lintasan tanah di antara sawah. Festivalnya pada bulan Agustus; balapan lokal berlangsung sepanjang paruh kedua tahun.' } },
  { slug: 'jembrana-cultural-parade-2027', type: 'festival', from: '2027-08-01', to: '2027-08-31', destination: 'negara', venue: 'Negara, Jembrana',
    en: { title: 'Jembrana Cultural Parade 2027', excerpt: 'A parade of west Bali’s arts through Negara, including the jegog bamboo orchestras that are special to Jembrana.' },
    id: { title: 'Pawai Budaya Jembrana 2027', excerpt: 'Pawai seni Bali barat di Negara, termasuk orkestra bambu jegog yang khas Jembrana.' } },
  { slug: 'tanah-lot-art-food-festival-2027', type: 'festival', from: '2027-08-01', to: '2027-08-31', destination: 'tanah-lot', venue: 'Tanah Lot, Tabanan',
    en: { title: 'Tanah Lot Art & Food Festival 2027', excerpt: 'Performances and food stalls in the grounds of Tanah Lot, with the sea temple as the backdrop at sunset.' },
    id: { title: 'Tanah Lot Art & Food Festival 2027', excerpt: 'Pertunjukan dan stan kuliner di kawasan Tanah Lot, dengan pura laut sebagai latar saat matahari terbenam.' } },
  { slug: 'sanur-village-festival-2027', type: 'festival', from: '2027-11-01', to: '2027-11-30', destination: 'sanur', venue: 'Sanur',
    en: { title: 'Sanur Village Festival 2027', excerpt: 'Sanur’s community festival on the beach: dance and music, local food, a fun run, water sports and environmental events, organised by the village since 2006.' },
    id: { title: 'Sanur Village Festival 2027', excerpt: 'Festival komunitas Sanur di tepi pantai: tari dan musik, kuliner lokal, fun run, olahraga air, dan kegiatan lingkungan, diselenggarakan oleh warga desa sejak 2006.' } },
]

/** Bali dates as UTC instants (WITA, UTC+8): midnight at the start, the end of the last day. */
const start = (d: string) => new Date(Date.parse(`${d}T00:00:00Z`) - 8 * 3600_000).toISOString()
const end = (d: string) => new Date(Date.parse(`${d}T23:59:00Z`) - 8 * 3600_000).toISOString()

export async function seedEvents2027(payload: Payload): Promise<void> {
  let created = 0
  for (const e of EVENTS) {
    const exists = await payload.find({ collection: 'events', where: { slug: { equals: e.slug } }, limit: 1, depth: 0 })
    if (exists.docs.length) continue
    const dest = e.destination
      ? (await payload.find({ collection: 'destinations', where: { slug: { equals: e.destination } }, limit: 1, depth: 0 })).docs[0]?.id
      : undefined
    const doc = await payload.create({
      collection: 'events',
      locale: 'en',
      data: {
        ...e.en, slug: e.slug, type: e.type, startDate: start(e.from), endDate: end(e.to), allDay: true, datesConfirmed: false,
        venue: e.venue, externalUrl: e.externalUrl, destination: dest, status: 'published',
      } as never,
      depth: 0,
    })
    await payload.update({ collection: 'events', id: doc.id, locale: 'id', data: { ...e.id, translation: 'machine', slug: e.slug } as never, depth: 0 })
    created++
  }
  payload.logger.info(`[task seed-events-2027] created ${created} events`)
}
