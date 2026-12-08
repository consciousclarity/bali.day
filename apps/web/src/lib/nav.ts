/**
 * Site navigation, built from what is actually published in the CMS.
 * Sections without content are left out, so the menu never links to empty pages.
 * Cached in memory for 5 minutes.
 */
import { currentLocale, localizedItem, t } from './i18n'
import { list, type Destination } from './cms'

export type NavLink = { href: string; label: string; description?: string; count?: number }
export type NavGroup = { href: string; label: string; children: NavLink[] }

export type Nav = {
  thingsToDo: { all: NavLink; categories: NavLink[] }
  destinations: { bali: NavGroup[]; beyond: NavGroup[] }
  plan: NavLink[]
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
  return { thingsToDo: { all: { href: '/tours/', label: 'All things to do' }, categories: [] }, destinations: { bali: [], beyond: [] }, plan: [], map: null }
}

async function build(): Promise<Nav> {
  const [destinations, categories, tours, pages, faqs] = await Promise.all([
    list<Destination>('destinations', { limit: 500, depth: 0, sort: 'title' }),
    list<Category>('categories', { limit: 100, depth: 0, sort: 'title', 'where[status][equals]': undefined }),
    list<{ id: number }>('tours', { limit: 0, depth: 0 }),
    list<Page>('pages', { limit: 100, depth: 0, 'where[slug][in]': PLAN_PAGES.map((p) => p.slug).join(',') }),
    list<{ id: number }>('faqs', { limit: 0, depth: 0 }),
  ])

  // Categories only appear when at least one published tour uses them.
  const counted = await Promise.all(
    categories.docs.map(async (c) => {
      const r = await list<{ id: number }>('tours', { limit: 0, depth: 0, 'where[categories][in]': c.id })
      return { href: `/tours/?category=${c.slug}`, label: c.title, description: c.description, count: r.totalDocs }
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

  const published = new Set(pages.docs.map((p) => p.slug))
  const plan: NavLink[] = PLAN_PAGES.filter((p) => published.has(p.slug)).map((p) => ({ href: `/${p.slug}/`, label: p.label }))
  if (faqs.totalDocs > 0) plan.push({ href: '/faq/', label: 'FAQ' })

  return {
    thingsToDo: {
      all: { href: '/tours/', label: 'All things to do', count: tours.totalDocs },
      categories: counted.filter((c) => (c.count ?? 0) > 0),
    },
    destinations: {
      bali: top.filter((d) => d.regency).map(group).sort(byLabel),
      beyond: top.filter((d) => !d.regency).map(group).sort(byLabel),
    },
    plan,
    map: null,
  }
}
