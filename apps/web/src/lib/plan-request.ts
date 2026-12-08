import { emptyList, list, safe, type Tour } from './cms'
import { LUNAR_UNTIL } from './lunar'
import { getTemples } from './odalan'
import { BASE_LABEL, INTEREST_LABEL, planTrip, type Base, type Interest, type Pace, type PlanInput } from './planner'

export const MAX_DAYS = 21
const ISO = /^\d{4}-\d{2}-\d{2}$/
const valid = (s: string | null): s is string => !!s && ISO.test(s) && !Number.isNaN(Date.parse(s))

/** Read the planner form from the URL. Returns the input (with defaults) and whether to build a plan. */
export function readPlanRequest(url: URL, today: string) {
  const q = url.searchParams
  const errors: string[] = []
  const base = (Object.keys(BASE_LABEL) as Base[]).includes(q.get('base') as Base) ? (q.get('base') as Base) : 'ubud'
  const likes = (q.get('like') ?? '').split(',').filter((x): x is Interest => x in INTEREST_LABEL)
  const pace: Pace = q.get('pace') === 'relaxed' ? 'relaxed' : 'full'
  let from = q.get('from'), to = q.get('to')
  const submitted = q.has('from') || q.has('to')
  if (submitted) {
    if (!valid(from) || !valid(to)) errors.push('Choose an arrival and a departure date.')
    else if (to < from) errors.push('The departure date is before the arrival date.')
    else if ((Date.parse(to) - Date.parse(from)) / 86_400_000 + 1 > MAX_DAYS) errors.push(`Plans cover up to ${MAX_DAYS} days. Shorten the dates, or plan the trip in two parts.`)
    else if (to < today) errors.push('Those dates are in the past.')
  }
  const input: PlanInput = {
    from: valid(from) ? from : today, to: valid(to) ? to : today,
    base, interests: likes.length ? likes : ['culture', 'nature'], pace,
  }
  const beyond = submitted && !errors.length && input.to > LUNAR_UNTIL
  return { input, ready: submitted && !errors.length, errors, beyond }
}

export async function buildPlan(input: PlanInput) {
  const [temples, tours] = await Promise.all([
    getTemples(),
    safe(list<Tour>('tours', { limit: 500, depth: 0 }), emptyList<Tour>()),
  ])
  return planTrip(input, temples, new Set(tours.docs.map((t) => t.slug)))
}

export const planQuery = (i: PlanInput) =>
  new URLSearchParams({ from: i.from, to: i.to, base: i.base, like: i.interests.join(','), pace: i.pace }).toString()
