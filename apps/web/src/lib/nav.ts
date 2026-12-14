/**
 * Site navigation, built from what is actually published in the CMS.
 * Sections without content are left out, so the menu never links to empty pages.
 * Cached in memory for 5 minutes.
 */
import { currentLocale, localizedItem, t } from './i18n'
import { imageUrl, list, type Destination, type Media } from './cms'

export type NavLink = { href: string; label: string; description?: string; image?: string }
export type NavGroup = { href: string; label: string; children: NavLink[] }

export type Nav = {
  thingsToDo: { all: NavLink; categories: NavLink[] }
  destinations: { bali: NavGroup[]; beyond: NavGroup[]; popular: NavLink[] }
  plan: NavLink[]
  /** Beaches, markets and parks, once any are published. */
  places: NavLink | null
  /** Not built yet. Flip to true (and add the route) when the map exists. */
  map: NavLink | null
}

/** Planning pages shown under "Plan your trip" once they are published in the CMS (Pages collection). */
export const PLAN_PAGES: { slug: string; label: string }[] = ([
  { slug: 'getting-around', label: 'Getting around' },
  { slug: 'best-time-to-visit', label: 'Best time to visit' },
  { slug: 'budget-guide', label: 'Budget guide' },
  { slug: 'travel-tips', label: 'Travel tips' },
] as { slug: string; label: string }[]).map((p) => localizedItem(`nav.${p.slug}`, p, ['label']))

type Category = { id: number; title: string; slug: string; description?: string }
type Page = { slug: string; title: string }

/** "Gianyar: The Beating Heart of Balinese Culture" -> "Gianyar" */
/** Shown with a photo at the side of the Destinations menu, when published. */
const POPULAR = ['Ubud', 'Canggu & Berawa', 'Uluwatu', 'Nusa Penida', 'Sidemen']

const firstImage = (docs: { heroImage?: Media | null }[]) => docs.map((d) => imageUrl(d.heroImage, 'thumb')).find(Boolean)

export const shortTitle = (title: string) => title.split(':')[0].trim()

const cache = new Map<string, { at: number; nav: Nav }>()

export async function getNav(): Promise<Nav> {
  const lang = currentLocale()
  const hit = cache.get(lang)
  if (hit && Date.now() - hit.at < 5 * 60 * 1000) return hit.nav
  try {
    const nav = await build()
    cache.set(lang, { at: Date.now(), nav })
    return nav
  } catch (error) {
    console.error(error)
    return hit?.nav ?? empty()
  }
}

function empty(): Nav {
  return { thingsToDo: { all: { href: '/tours/', label: 'All things to do' }, categories: [] }, destinations: { bali: [], beyond: [], popular: [] }, plan: [], places: null, map: { href: '/map/', label: t('nav.map', 'Map') } }
}

async function build(): Promise<Nav> {
  const [destinations, categories, pages, faqs] = await Promise.all([
    list<Destination>('destinations', { limit: 500, depth: 1, sort: 'title' }),
    list<Category>('categories', { limit: 100, depth: 0, sort: 'title', 'where[status][equals]': undefined }),
    list<Page>('pages', { limit: 100, depth: 0, 'where[slug][in]': PLAN_PAGES.map((p) => p.slug).join(',') }),
    list<{ id: number }>('faqs', { limit: 0, depth: 0 }),
  ])
  const places = await list<{ id: number }>('places', { limit: 1, depth: 0 }).catch(() => ({ totalDocs: 0 }))

  // Categories only appear when at least one published tour uses them; a photo from one of those tours.
  const withTours = await Promise.all(
    categories.docs.map(async (c) => {
      const r = await list<{ heroImage?: Media | null }>('tours', { limit: 24, depth: 1, 'where[categories][in]': c.id, sort: '-featured' })
      if (!r.docs.length) return null
      return { href: `/tours/?category=${c.slug}`, label: c.title, description: c.description, image: firstImage(r.docs) } as NavLink
    }),
  )

  const parentId = (d: Destination) => (typeof d.parent === 'object' ? d.parent?.id : d.parent) ?? null
  const top = destinations.docs.filter((d) => parentId(d) === null)
  const group = (d: Destination): NavGroup => ({
    href: `/destinations/${d.slug}/`,
    label: shortTitle(d.title),
    children: destinations.docs
      .filter((c) => parentId(c) === d.id)
      .map((c) => ({ href: `/destinations/${c.slug}/`, label: shortTitle(c.title) }))
      .sort((a, b) => a.label.localeCompare(b.label)),
  })
  const byLabel = (a: NavGroup, b: NavGroup) => a.label.localeCompare(b.label)

  // Popular places: their own photo, or one from a tour there.
  const popular: NavLink[] = await Promise.all(
    POPULAR.map((name) => destinations.docs.find((d) => shortTitle(d.title) === name))
      .filter((d): d is Destination => Boolean(d))
      .map(async (d) => {
        let image = imageUrl(d.heroImage, 'thumb')
        if (!image) image = firstImage((await list<{ heroImage?: Media | null }>('tours', { limit: 8, depth: 1, 'where[destination][equals]': d.id })).docs)
        return { href: `/destinations/${d.slug}/`, label: shortTitle(d.title), image }
      }),
  )

  const published = new Set(pages.docs.map((p) => p.slug))
  const plan: NavLink[] = PLAN_PAGES.filter((p) => published.has(p.slug)).map((p) => ({ href: `/${p.slug}/`, label: p.label }))
  if (faqs.totalDocs > 0) plan.push({ href: '/faq/', label: 'FAQ' })

  return {
    thingsToDo: {
      all: { href: '/tours/', label: t('nav.all-things-to-do', 'All things to do') },
      categories: withTours.filter((c): c is NavLink => c !== null),
    },
    destinations: {
      bali: top.filter((d) => d.regency).map(group).sort(byLabel),
      beyond: top.filter((d) => !d.regency).map(group).sort(byLabel),
      popular,
    },
    plan,
    places: places.totalDocs > 0 ? { href: '/places/', label: t('nav.places', 'Beaches, markets and parks') } : null,
    map: { href: '/map/', label: t('nav.map', 'Map') },
  }
}
