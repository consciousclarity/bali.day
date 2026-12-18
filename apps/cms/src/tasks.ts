import path from 'node:path'
import fs from 'node:fs'
import type { Payload } from 'payload'
import { importTranslations } from './i18n/import'
import { syncStrings, translate } from './i18n/tasks'
import { seedEvents2027 } from './seed/events-2027'
import { seedGuides } from './seed/guides'
import { importPlaces, seedPlaceGuides } from './seed/places'
import { fetchNews } from './news/fetch'

/**
 * One-off maintenance tasks, run on CMS start when CMS_TASKS lists them (comma-separated).
 * Each task is idempotent; remove it from CMS_TASKS after it has run.
 */
const tasks: Record<string, (payload: Payload) => Promise<void>> = {
  /** Interface texts from the website code into the CMS (see i18n/tasks.ts). */
  'sync-strings': syncStrings,
  /** Yearly festivals with only the usual month known (see seed/events-2027.ts). */
  'seed-events-2027': seedEvents2027,
  /** Living in Bali guides, created once per slug (see seed/guides.ts). */
  'seed-guides': seedGuides,
  /** Beaches, markets, malls… from the staged OpenStreetMap files (seed/places/*.json). */
  'import-places': importPlaces,
  /** Written place guides and verified market days (seed/places/editorial.ts); fills empty fields only. */
  'seed-place-guides': seedPlaceGuides,
  /** Fetch the Bali news feeds once now (it also runs every half hour in production). */
  'fetch-news': fetchNews,
  /** Machine-translate what has no translation yet (DeepL). */
  translate,
  /** Load checked translation files (Claude, MiniMax, Gemini, people) into the CMS. */
  'import-translations': importTranslations,

  /** Publish every top-level destination (the regencies; towns keep their status). */
  'publish-regencies': async (payload) => {
    const result = await payload.update({
      collection: 'destinations',
      where: { and: [{ parent: { exists: false } }, { status: { not_equals: 'published' } }] },
      data: { status: 'published' },
      depth: 0,
    })
    const titles = result.docs.map((d) => (d as { title?: string }).title).join(', ')
    payload.logger.info(`[task publish-regencies] published ${result.docs.length}: ${titles}`)
    for (const e of result.errors) payload.logger.error(`[task publish-regencies] ${e.id}: ${e.message}`)
  },

  /**
   * Seed the first temples with their published odalan rules (idempotent by slug; existing
   * temples are left as edited in the CMS). Rules were checked against the pawukon engine and,
   * where possible, against dated news reports. Sources are stored with each temple.
   */
  'seed-temples': async (payload) => {
    type Seed = {
      name: string; slug: string; kind: string; destination: string; village: string
      odalan: Record<string, string | number>; visitors?: string; visitorNote?: string
      excerpt: string; confidence: 'confirmed' | 'single'; sources: { label: string; url?: string }[]; geo?: { lat: number; lng: number }
    }
    const temples: Seed[] = [
      { name: 'Pura Luhur Tanah Lot', slug: 'tanah-lot', kind: 'sea', destination: 'tanah-lot', village: 'Beraban, Kediri, Tabanan',
        odalan: { system: 'pawukon', wuku: 'Langkir', saptawara: 'Buda', pancawara: 'Wage', days: 3 }, visitors: 'outer',
        visitorNote: 'Visitors not in temple dress stay below the temple; holy water blessings are given at the spring at its foot.',
        excerpt: 'The sea temple on a rock off the Tabanan coast, linked to the priest Dang Hyang Nirartha. Its odalan falls four days after Kuningan.',
        confidence: 'confirmed', geo: { lat: -8.62107, lng: 115.08716 },
        sources: [{ label: 'templefolks.com: Tanah Lot temple', url: 'https://templefolks.com/temple-pedia/tanah-lot-temple.html' }, { label: 'visitbali.id: Piodalan at Tanah Lot', url: 'https://visitbali.id/property/piodalan-sacred-ceremony-at-tanah-lot-temple-bali' }] },
      { name: 'Pura Luhur Uluwatu', slug: 'uluwatu', kind: 'sad-kahyangan', destination: 'uluwatu', village: 'Pecatu, South Kuta, Badung',
        odalan: { system: 'pawukon', wuku: 'Medangsia', saptawara: 'Anggara', pancawara: 'Kliwon', days: 3 }, visitors: 'outer',
        visitorNote: 'The clifftop paths stay open but parts of the temple close to visitors during the ceremony; the Kecak show may be cancelled.',
        excerpt: 'One of the Sad Kahyangan, on a cliff at the south-west tip of the Bukit peninsula. Its companion temples, including Pura Dalem Selonding, share the same odalan.',
        confidence: 'confirmed',
        sources: [{ label: 'budayabali.com: Pura Dalem Selonding of Pecatu', url: 'https://budayabali.com/pura-dalem-selonding-of-pecatu-and-its-sacred-water-cave-a-healing-sanctuary-on-the-cliffs-of-uluwatu-5092' }, { label: 'The Bali Sun: changes at Uluwatu Temple during the piodalan', url: 'https://thebalisun.com/tourists-visiting-bali-must-be-aware-of-changes-to-uluwatu-temple-this-week/' }] },
      { name: 'Pura Taman Ayun', slug: 'taman-ayun', kind: 'royal', destination: 'badung-denpasar', village: 'Mengwi, Badung',
        odalan: { system: 'pawukon', wuku: 'Medangsia', saptawara: 'Anggara', pancawara: 'Kliwon', days: 3 }, visitors: 'outer',
        excerpt: 'The royal temple of the Mengwi kingdom, built in 1634 and surrounded by a moat; part of the UNESCO-listed subak landscape.',
        confidence: 'confirmed', geo: { lat: -8.5416083, lng: 115.1726028 },
        sources: [{ label: 'audiala.com: Pura Taman Ayun', url: 'https://audiala.com/en/indonesia/badung/pura-taman-ayun' }, { label: 'lokalee.app: Taman Ayun temple', url: 'https://www.lokalee.app/fr/tours/half-day-taman-ayun-unesco-and-tanah-lot-temple-with-private-car' }] },
      { name: 'Pura Ulun Danu Beratan', slug: 'ulun-danu-beratan', kind: 'water', destination: 'bedugul', village: 'Candikuning, Baturiti, Tabanan',
        odalan: { system: 'pawukon', wuku: 'Julungwangi', saptawara: 'Anggara', pancawara: 'Kliwon', days: 4 }, visitors: 'outer',
        excerpt: 'The lake temple of Dewi Danu on Lake Beratan, built by the Mengwi kingdom. After the peak day, nganyarin ceremonies continue for three days.',
        confidence: 'confirmed', geo: { lat: -8.27528, lng: 115.16639 },
        sources: [{ label: 'Hotels.com guide: Ulun Danu Beratan', url: 'https://id.hotels.com/go/indonesia/ulun-danu-beratan-temple' }, { label: 'Bali Post: piodalan closed on Sukra Pon after three days of nganyarin', url: 'https://www.balipost.com/?p=80546' }] },
      { name: 'Pura Lempuyang', slug: 'lempuyang', kind: 'sad-kahyangan', destination: 'karangasem', village: 'Purwayu, Abang, Karangasem',
        odalan: { system: 'pawukon', wuku: 'Dungulan', saptawara: 'Wraspati', pancawara: 'Umanis', days: 5 }, visitors: 'closed',
        visitorNote: 'The temple, including the famous gate at Pura Penataran Agung, closes to tourists for about five days around the pujawali.',
        excerpt: 'The temples of Mount Lempuyang, one of the Sad Kahyangan and the guardian of the east. The pujawali falls the day after Galungan.',
        confidence: 'confirmed',
        sources: [{ label: 'Wikipedia: Pura Penataran Agung Lempuyang', url: 'https://en.wikipedia.org/wiki/Pura_Penataran_Agung_Lempuyang' }, { label: 'detikBali: Pura Lempuyang closed 5 days for tourists during pujawali', url: 'https://www.detik.com/bali/berita/d-7878503/ada-pujawali-pura-lempuyang-ditutup-5-hari-untuk-wisatawan' }] },
      { name: 'Pura Luhur Batukaru', slug: 'batukaru', kind: 'sad-kahyangan', destination: 'tabanan', village: 'Wongaya Gede, Penebel, Tabanan',
        odalan: { system: 'pawukon', wuku: 'Dungulan', saptawara: 'Wraspati', pancawara: 'Umanis', days: 3 }, visitors: 'outer',
        excerpt: 'The forest temple on the slopes of Mount Batukaru, dedicated to Mahadewa and guardian of the west. Its odalan is the day after Galungan.',
        confidence: 'confirmed',
        sources: [{ label: 'govacation-bali: Batukaru temple festival', url: 'https://govacation-bali.blogspot.com/2013/01/batukaru-or-watukaru-temple-holy-temple.html' }, { label: 'visitbali.id: Batukaru temple', url: 'https://visitbali.id/property/batukaru-temple-holy-place-on-the-slopes-of-batukaru-mountain-bali' }] },
      { name: 'Pura Petitenget', slug: 'petitenget', kind: 'sea', destination: 'seminyak', village: 'Kerobokan, North Kuta, Badung',
        odalan: { system: 'pawukon', wuku: 'Merakih', saptawara: 'Buda', pancawara: 'Wage', days: 3 }, visitors: 'outer',
        excerpt: 'The beachfront temple between Seminyak and Canggu, linked to Dang Hyang Nirartha. On the peak day the whole of Kerobokan comes to pray.',
        confidence: 'single',
        sources: [{ label: 'Vidya Wertta (UNHI): piodalan at Pura Petitenget', url: 'https://ejournal.unhi.ac.id/index.php/vidyawertta/article/download/672/517' }] },
      { name: 'Pura Sakenan', slug: 'sakenan', kind: 'sea', destination: 'badung-denpasar', village: 'Serangan, South Denpasar',
        odalan: { system: 'pawukon', wuku: 'Kuningan', saptawara: 'Saniscara', pancawara: 'Kliwon', days: 4 }, visitors: 'outer',
        visitorNote: 'Thousands of worshippers come on Kuningan; expect heavy traffic to Serangan.',
        excerpt: 'The temple on Serangan island whose great odalan coincides with Kuningan, drawing worshippers from across south Bali for several days.',
        confidence: 'confirmed',
        sources: [{ label: 'Antara Bali: Kuningan coincides with the piodalan at Pura Sakenan', url: 'https://bali.antaranews.com/berita/95882/umat-hindu-rayakan-hari-suci-kuningan' }, { label: 'Antara Bali: Balinese Hindus celebrate Kuningan', url: 'https://bali.antaranews.com/berita/75533/balinese-hindu-celebrates-holy-kuningan-day' }] },
      { name: 'Pura Besakih', slug: 'besakih', kind: 'kahyangan-jagat', destination: 'karangasem', village: 'Besakih, Rendang, Karangasem',
        odalan: { ceremony: 'Bhatara Turun Kabeh', system: 'saka', sasih: 'Kedasa', moon: 'purnama', days: 11 }, visitors: 'outer',
        visitorNote: 'The mother temple has many odalan through the year; Bhatara Turun Kabeh is the biggest, lasting about eleven days with huge crowds.',
        excerpt: 'The mother temple of Bali on the slopes of Mount Agung. During Bhatara Turun Kabeh all the gods are believed to descend together.',
        confidence: 'confirmed',
        sources: [{ label: 'Antara Bali: Pura Besakih crowded with worshippers', url: 'https://bali.antaranews.com/berita/36250/pura-besakih-dipadati-umat-hindu' }, { label: 'theindonesia.co: Ngusaba Kedasa and Ida Bhatara Turun Kabeh', url: 'https://www.theindonesia.co/bali/2025/04/17/090000/badung-officials-join-ritual-at-ulun-danu-batur-temple' }] },
      { name: 'Pura Ulun Danu Batur', slug: 'ulun-danu-batur', kind: 'sad-kahyangan', destination: 'kintamani', village: 'Batur, Kintamani, Bangli',
        odalan: { ceremony: 'Ngusaba Kedasa', system: 'saka', sasih: 'Kedasa', moon: 'purnama', days: 11 }, visitors: 'outer',
        excerpt: 'The great temple of Lake Batur and the goddess Dewi Danu, rebuilt on the caldera rim after the 1926 eruption. Ngusaba Kedasa is its yearly peak.',
        confidence: 'confirmed', geo: { lat: -8.254719, lng: 115.335851 },
        sources: [{ label: 'Wikipedia: Pura Ulun Danu Batur', url: 'https://en.wikipedia.org/wiki/Pura_Ulun_Danu_Batur' }, { label: 'detikBali: Mapepada Agung before the peak of Ngusaba Kadasa', url: 'https://www.detik.com/bali/budaya/d-7259271/semarak-prosesi-mapepada-agung-jelang-puncak-karya-ngusaba-kadasa-di-batur' }] },
      { name: 'Pura Goa Lawah', slug: 'goa-lawah', kind: 'sad-kahyangan', destination: 'klungkung', village: 'Pesinggahan, Dawan, Klungkung',
        odalan: { system: 'pawukon', wuku: 'Medangsia', saptawara: 'Anggara', pancawara: 'Kliwon', days: 3 }, visitors: 'outer',
        excerpt: 'The bat cave temple on the coast road east of Klungkung, counted among the great directional temples. It shares its odalan day with Uluwatu.',
        confidence: 'single', geo: { lat: -8.5516, lng: 115.4689 },
        sources: [{ label: 'Hotels.com guide: Goa Lawah Temple', url: 'https://www.hotels.com/go/indonesia/goa-lawah' }] },
      { name: 'Pura Kehen', slug: 'kehen', kind: 'royal', destination: 'bangli-city', village: 'Cempaga, Bangli',
        odalan: { system: 'pawukon', wuku: 'Sinta', saptawara: 'Buda', pancawara: 'Kliwon', days: 3 }, visitors: 'outer',
        excerpt: 'The terraced state temple of the old Bangli kingdom, mentioned in inscriptions from the 9th century. Its odalan falls on Pagerwesi.',
        confidence: 'single', geo: { lat: -8.441827, lng: 115.359902 },
        sources: [{ label: 'Hotels.com guide: Kehen Temple', url: 'https://www.hotels.com/go/indonesia/kehen-temple' }] },
      { name: 'Pura Goa Gajah', slug: 'goa-gajah', kind: 'other', destination: 'ubud', village: 'Bedulu, Blahbatuh, Gianyar',
        odalan: { system: 'pawukon', wuku: 'Prangbakat', saptawara: 'Anggara', pancawara: 'Kliwon', days: 3 }, visitors: 'outer',
        excerpt: 'The Elephant Cave east of Ubud: an 11th-century meditation cave with a demon-mouth entrance and ancient bathing pools.',
        confidence: 'single',
        sources: [{ label: 'Elephant Cave in Bali: Goa Gajah', url: 'https://farebucket.blogspot.com/2016/01/elephant-cave-in-bali-goa-gajah.html' }] },
      { name: 'Pura Penataran Agung Ped', slug: 'penataran-ped', kind: 'kahyangan-jagat', destination: 'nusa-penida', village: 'Ped, Nusa Penida, Klungkung',
        odalan: { system: 'pawukon', wuku: 'Klawu', saptawara: 'Buda', pancawara: 'Wage', days: 3 }, visitors: 'outer',
        visitorNote: 'Pilgrims from all over Bali cross to Nusa Penida for the odalan; boats from Sanur and Kusamba are busy.',
        excerpt: 'Also called Pura Dalem Ped: the great temple of Nusa Penida, linked to Ratu Gede Mas Macaling and visited by pilgrims seeking protection.',
        confidence: 'confirmed',
        sources: [{ label: 'budayabali.com: Penataran Ped Temple', url: 'https://budayabali.com/penataran-ped-temple-from-the-origin-to-the-mystery-of-the-disappearance-of-3-tapels-belonging-to-ida-pedanda-abian-semal' }, { label: 'detikBali: piodalan list for Buda Wage Kelawu, 5 October 2022', url: 'https://www.detik.com/bali/bali-bungah/d-6329750/daftar-piodalan-pura-di-bali-hari-ini-rabu-5-oktober-2022' }] },
      { name: 'Pura Agung Pulaki', slug: 'pulaki', kind: 'sea', destination: 'pemuteran', village: 'Banyupoh, Gerokgak, Buleleng',
        odalan: { ceremony: 'Pujawali', system: 'saka', sasih: 'Kapat', moon: 'purnama', days: 3 }, visitors: 'outer',
        visitorNote: 'During the pujawali the Wanaralaba ritual feeds the temple monkeys with fruit and flowers.',
        excerpt: 'The clifftop temple on the north-west coast near Pemuteran, linked to Dang Hyang Nirartha and home to a large troop of monkeys.',
        confidence: 'confirmed', geo: { lat: -8.145668, lng: 114.680338 },
        sources: [{ label: 'Antara Bali: Wanaralaba ritual at the Pura Pulaki pujawali on Purnama Kapat', url: 'https://bali.antaranews.com/berita/211421/umat-hindu-bali-lakukan-ritual-wanaralaba-untuk-pemberian-makan-kera-di-pura-pulaki-buleleng' }, { label: 'balinese-temple.blogspot.com: Temple of Pulaki', url: 'https://balinese-temple.blogspot.com/p/pura-lempuyang-luhur-location_28.html' }] },
      { name: 'Pura Andakasa', slug: 'andakasa', kind: 'kahyangan-jagat', destination: 'candidasa', village: 'Gegelang, Manggis, Karangasem',
        odalan: { system: 'pawukon', wuku: 'Medangsia', saptawara: 'Anggara', pancawara: 'Kliwon', days: 3 }, visitors: 'outer',
        excerpt: 'A hilltop Kahyangan Jagat above the coast between Padangbai and Candidasa, guardian of the south-east.',
        confidence: 'single',
        sources: [{ label: 'balinese-temple.blogspot.com: Andakasa temple', url: 'https://balinese-temple.blogspot.com/p/andakasa-temple-andakasa-temple-is-one.html' }] },
      { name: 'Pura Silawana Hyang Sari', slug: 'silawana-hyang-sari', kind: 'kahyangan-jagat', destination: 'buleleng', village: 'Buleleng',
        odalan: { system: 'pawukon', wuku: 'Pahang', saptawara: 'Buda', pancawara: 'Kliwon', days: 3 }, visitors: 'outer',
        excerpt: 'An ancient Kahyangan Jagat in Buleleng, said to have been the hermitage of Danghyang Gnijaya, with shrines set in a circle.',
        confidence: 'single',
        sources: [{ label: 'UHN Sugriwa journal: Pura Silawana Hyang Sari', url: 'https://ojs.uhnsugriwa.ac.id/index.php/VS/article/download/5041/2858/20544' }] },
      { name: 'Pura Pucak Tedung', slug: 'pucak-tedung', kind: 'other', destination: 'tabanan', village: 'Tabanan highlands',
        odalan: { system: 'pawukon', wuku: 'Krulut', saptawara: 'Saniscara', pancawara: 'Kliwon', days: 3 }, visitors: 'outer',
        excerpt: 'A misty hilltop sanctuary in the Tabanan highlands whose main festival falls on Tumpek Krulut.',
        confidence: 'single',
        sources: [{ label: 'What\'s New Indonesia: Pura Pucak Tedung', url: 'https://whatsnewindonesia.com/bali/feature/misty-highlands-spiritual-refuge-pura-pucak-tedung' }] },
    ]
    let created = 0
    for (const t of temples) {
      const exists = await payload.find({ collection: 'temples', where: { slug: { equals: t.slug } }, limit: 1, depth: 0 })
      if (exists.docs.length) continue
      const dest = await payload.find({ collection: 'destinations', where: { slug: { equals: t.destination } }, limit: 1, depth: 0 })
      await payload.create({
        collection: 'temples',
        data: { ...t, destination: dest.docs[0]?.id, status: 'published' } as never,
      })
      created++
    }
    payload.logger.info(`[task seed-temples] created ${created} temples`)
  },

  /**
   * Re-create every image's sizes from its stored file, so all sizes are WebP and the new sizes
   * (cardLarge, wide) exist. Runs in the background so the CMS starts and passes its health check.
   */
  'regenerate-images': async (payload) => {
    const upload = payload.collections.media.config.upload as { staticDir: string }
    const dir = path.isAbsolute(upload.staticDir) ? upload.staticDir : path.resolve(process.cwd(), upload.staticDir)
    void (async () => {
      const all = await payload.find({ collection: 'media', limit: 1000, depth: 0, pagination: false })
      let done = 0
      for (const doc of all.docs as { id: number; filename?: string }[]) {
        const file = doc.filename && path.join(dir, doc.filename)
        if (!file || !fs.existsSync(file)) {
          payload.logger.warn(`[task regenerate-images] missing file for media ${doc.id}`)
          continue
        }
        try {
          await payload.update({ collection: 'media', id: doc.id, data: {}, filePath: file, overwriteExistingFiles: true, depth: 0 })
          done++
        } catch (error) {
          payload.logger.error(`[task regenerate-images] ${doc.id}: ${(error as Error).message}`)
        }
      }
      payload.logger.info(`[task regenerate-images] regenerated ${done} of ${all.docs.length}`)
    })()
  },

  /**
   * Hide test, duplicate and placeholder tours from the WordPress import (back to draft, nothing
   * deleted) with a 301 to the closest real tour, and mark the curated tours as featured.
   */
  'curate-tours': async (payload) => {
    const hide: Record<string, string> = {
      '7-days-guided-tour-in-bali': '/tours/7-day-ultimate-bali-complete-island-immersion/',
      '5-days-private-tour-of-bali': '/tours/5-day-bali-complete-tour-temples-beaches-volcano-views/',
      'best-of-bali-ubud-to-kintamani': '/tours/arts-of-ubud-kintamani-volcano-gaze-bali-paradise-holiday/',
      'bali-highlights-tour': '/tours/3-day-bali-highlights-ubud-temples-beaches/',
      'wild-bali-side-tour': '/tours/',
      'snorkeling-tour-1': '/tours/menjangan-island-snorkeling-day-trip/',
      'snorkeling-tour-2': '/tours/menjangan-island-snorkeling-day-trip/',
      'scuba-diving-tour-1': '/tours/?category=beaches-islands',
      'scuba-diving-tour-2': '/tours/?category=beaches-islands',
      'surfing-tour-1': '/tours/seminyak-beach-guided-surf-lesson/',
      'surfing-tour-2': '/tours/seminyak-beach-guided-surf-lesson/',
      'windsurfing-tour-2': '/tours/thursday-windsurfing-lessons-in-uluwatu/',
      'parasailing-tour-2': '/tours/monday-parasailing/',
      'abc-hiking-tour': '/tours/mount-batur-sunrise-trekking-tour/',
      '7-day-tour-with-bali-paradise-holiday': '/tours/7-day-ultimate-bali-complete-island-immersion/',
      'bali-seasonal-events-limited-time-experiences': '/events/',
      'bali-mondays-weekly-events-happenings': '/events/',
      'bali-one-time-events-festivals-ceremonies-special-occasions': '/events/',
    }
    // Only tours whose photo actually shows the place (several generated images are wrong).
    const featured = [
      'mount-batur-sunrise-trekking-tour',
      'tirta-empul-holy-water-temple-purification-experience',
      'sekumpul-waterfall-guided-trekking-adventure',
      'tegalalang-rice-terrace-cultural-walking-tour',
      'menjangan-island-snorkeling-day-trip',
      'campuhan-ridge-walk-scenic-trekking-tour',
      'jatiluwih-rice-terraces-guided-e-bike-cycling-tour',
      'paon-bali-cooking-class-in-ubud',
    ]
    const hidden = await payload.update({ collection: 'tours', where: { slug: { in: Object.keys(hide) } }, data: { status: 'draft' }, depth: 0 })
    payload.logger.info(`[task curate-tours] hid ${hidden.docs.length} tours`)
    let added = 0
    for (const [slug, to] of Object.entries(hide)) {
      const from = `/tours/${slug}/`
      const exists = await payload.find({ collection: 'redirects', where: { from: { equals: from } }, limit: 1, depth: 0 })
      if (exists.docs.length) continue
      await payload.create({ collection: 'redirects', data: { from, to, code: '301' } })
      added++
    }
    payload.logger.info(`[task curate-tours] added ${added} redirects`)
    await payload.update({ collection: 'tours', where: { featured: { equals: true } }, data: { featured: false }, depth: 0 })
    const feat = await payload.update({ collection: 'tours', where: { slug: { in: featured } }, data: { featured: true }, depth: 0 })
    payload.logger.info(`[task curate-tours] featured ${feat.docs.length} tours`)
    // House style: no em-dashes in titles.
    const dashed = await payload.find({ collection: 'events', where: { title: { like: '—' } }, limit: 100, depth: 0 })
    for (const e of dashed.docs as { id: number; title: string }[]) {
      await payload.update({ collection: 'events', id: e.id, data: { title: e.title.replace(/\s*—\s*/g, ': ') }, depth: 0 })
    }
  },
}

export async function runTasks(payload: Payload, list: string | undefined): Promise<void> {
  for (const name of (list ?? '').split(',').map((s) => s.trim()).filter(Boolean)) {
    const task = tasks[name]
    if (!task) {
      payload.logger.warn(`[task] unknown task "${name}"`)
      continue
    }
    try {
      await task(payload)
    } catch (error) {
      payload.logger.error(`[task ${name}] failed: ${(error as Error).message}`)
    }
  }
}
