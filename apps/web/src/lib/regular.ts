/**
 * Regular performances that run on a fixed schedule all year. Kept in code rather than as
 * hundreds of CMS events. Last checked against ticket sellers' published schedules: 2026-12-02.
 * Schedules change on big holy days and Nyepi (no shows), so the page says to check locally.
 */
import { localizedItem } from './i18n'
export type Regular = {
  slug: string
  title: string
  when: string
  where: string
  area: string
  mapsQuery: string
  summary: string
  tip: string
  /** Tour slugs in the CMS that include this performance. */
  tours: string[]
}

const REGULAR_DATA: Regular[] = [
  {
    slug: 'kecak-uluwatu',
    title: 'Kecak & Fire Dance at Uluwatu Temple',
    when: 'Daily, 6 pm and 7 pm (about an hour)',
    where: 'Clifftop amphitheatre, Uluwatu Temple',
    area: 'Uluwatu, south Bali',
    mapsQuery: 'Uluwatu Kecak Dance Amphitheater',
    summary: 'A choir of some 70 men chants “cak” in rhythm while dancers act out the Ramayana, ending with Hanuman in a ring of fire, as the sun sets over the Indian Ocean.',
    tip: 'The show ticket does not include temple entry, which is paid at the gate. Arrive 45 minutes early for a sunset-side seat; the 6 pm show is the sunset one.',
    tours: ['uluwatu-temple-sunset-and-kecak-fire-dance-tour', 'uluwatu-sunset-tour-kecak-dance-temple-jimbaran-seafood-dinner'],
  },
  {
    slug: 'ubud-palace-dance',
    title: 'Balinese dance at Ubud Palace',
    when: 'Nightly, 7:30 pm (75–90 minutes)',
    where: 'Courtyard of Puri Saren Agung (Ubud Palace)',
    area: 'Ubud',
    mapsQuery: 'Ubud Palace Puri Saren Agung',
    summary: 'Classical dances such as Legong, Barong and Ramayana by different village troupes on different nights, with a full gamelan orchestra, in the royal palace courtyard.',
    tip: 'Tickets are sold at the palace gate in the late afternoon. The programme changes nightly, so check the board at the entrance.',
    tours: ['friday-night-ubud-dinner-dance-local-arts', 'ubud-art-and-culture-tour'],
  },
]
/** Evening performances; titles and descriptions come back in the page's language. */
export const REGULAR: Regular[] = REGULAR_DATA.map((r) => localizedItem(`regular.${r.slug}`, r, ['title', 'when', 'where', 'area', 'summary', 'tip']))
