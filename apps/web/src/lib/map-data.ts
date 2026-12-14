/**
 * Builds the date-aware Bali map payload (GeoJSON-friendly features + day summary).
 * Combines:
 *  - Today / selected date: temple ceremonies (with visitor rules), live notices, festivals, nightly shows
 *  - Live conditions (today only): 9 BMKG weather stations, Agung & Batur volcano levels, felt earthquakes
 *  - Evergreen island guide: temples (with next odalan), regencies & towns, and bookable tours
 */
import { emptyList, imageUrl, list, safe, type Destination, type Tour } from './cms'
import { conditions, LEVEL_NAME, quakeArea, VOLCANO_COORDS } from './conditions'
import { formatPrice, formatTime } from './format'
import {
  pointFromAreaText,
  regionFromPoint,
  REGULAR_COORDS,
  resolvePoint,
  spreadDuplicateCoords,
  TEMPLE_COORDS,
  type MapRegion,
} from './geo'
import { currentLocale, intlLocale, localePath, t as tr } from './i18n'
import { shortTitle } from './nav'
import { getTemples, KIND_LABEL, nextOdalan, VISITOR_LABEL } from './odalan'
import { addDays, baliDay, baliTodayKey, ceremonyName } from './today'
import { directionsUrl, getPlaces, isGuide, marketOn, placeHref, pointOf, TYPE_ORDER, TYPES, whereOf, type PlaceType } from './places'

export type MapLayer = 'activity' | 'conditions' | 'temples' | 'places' | 'spots' | 'tours'
export type MapKind =
  | 'ceremony'
  | 'notice'
  | 'event'
  | 'regular'
  | 'weather'
  | 'volcano'
  | 'quake'
  | 'temple'
  | 'regency'
  | 'town'
  | 'tour'
  | 'spot'

export type MapTone = 'accent' | 'leaf' | 'urgent' | 'muted' | 'ink'

export type MapPoint = {
  id: string
  layer: MapLayer
  kind: MapKind
  lat: number
  lng: number
  region: MapRegion
  title: string
  subtitle?: string
  summary?: string
  note?: string
  href?: string
  image?: string
  badge?: string
  tone: MapTone
  visitors?: 'welcome' | 'outer' | 'closed'
  severity?: 'info' | 'important' | 'urgent'
  nextDate?: string
  soon?: boolean
  categorySlugs?: string[]
  /** Everyday places (layer 'spots'): beach, market, mall… */
  spotType?: PlaceType
  price?: string
  duration?: string
  bookingUrl?: string
  bookingProvider?: string
  sourceLabel?: string
  sourceUrl?: string
  temp?: number
  tMin?: number
  tMax?: number
  rain?: number
  volcanoLevel?: number
  mapsUrl: string
}

export type MapCategory = { slug: string; title: string }

export type MapPayload = {
  date: string
  isToday: boolean
  summary: {
    dateLabel: string
    pawukon: string
    sasih?: string
    sun: { sunrise: string; sunset: string }
    holy: { name: string; slug: string; href: string; major: boolean }[]
    isNyepi: boolean
    advice: { level: 'info' | 'important' | 'urgent'; text: string; href?: string }[]
    warnings: { title: string; text: string; url: string }[]
  }
  categories: MapCategory[]
  /** Place types that have places, in display order. */
  spotTypes: { key: PlaceType; label: string }[]
  counts: Record<MapLayer, number>
  points: MapPoint[]
}

const PROVIDER_NAME: Record<string, string> = {
  getyourguide: 'GetYourGuide',
  klook: 'Klook',
  viator: 'Viator',
  direct: 'Bali Day',
}

const NOTICE_KIND: Record<string, string> = {
  road: 'Road',
  temple: 'Temple',
  traffic: 'Traffic',
  transport: 'Transport',
  nature: 'Weather',
  other: 'Notice',
}

const gmaps = (lat: number, lng: number) => `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`

type Catalog = {
  destinations: Destination[]
  tours: Tour[]
  categories: MapCategory[]
}

const catalogCache = new Map<string, { at: number; data: Catalog }>()

async function getCatalog(): Promise<Catalog> {
  const lang = currentLocale()
  const hit = catalogCache.get(lang)
  if (hit && Date.now() - hit.at < 5 * 60_000) return hit.data
  const [destinations, tours, categories] = await Promise.all([
    safe(list<Destination>('destinations', { limit: 300, sort: 'title', depth: 1 }), emptyList<Destination>()),
    safe(list<Tour>('tours', { limit: 300, sort: '-featured,title', depth: 1 }), emptyList<Tour>()),
    safe(
      list<{ id: number; title: string; slug: string }>('categories', {
        limit: 100,
        depth: 0,
        sort: 'title',
        'where[status][equals]': undefined,
      }),
      emptyList<{ id: number; title: string; slug: string }>(),
    ),
  ])
  const usedCats = new Set<string>()
  for (const tour of tours.docs) {
    for (const c of tour.categories ?? []) {
      if (typeof c === 'object' && c?.slug) usedCats.add(c.slug)
    }
  }
  const data: Catalog = {
    destinations: destinations.docs,
    tours: tours.docs,
    categories: categories.docs
      .filter((c) => usedCats.has(c.slug))
      .map((c) => ({ slug: c.slug, title: c.title })),
  }
  catalogCache.set(lang, { at: Date.now(), data })
  return data
}

const DAY_MS = 86_400_000
const daysBetween = (fromIso: string, toIso: string) =>
  Math.round((Date.parse(`${toIso}T00:00:00Z`) - Date.parse(`${fromIso}T00:00:00Z`)) / DAY_MS)

export async function buildMapData(dateInput?: string | null): Promise<MapPayload> {
  const todayKey = baliTodayKey()
  const date =
    dateInput && /^\d{4}-\d{2}-\d{2}$/.test(dateInput) && !Number.isNaN(Date.parse(dateInput))
      ? dateInput
      : todayKey
  const isToday = date === todayKey
  const lang = currentLocale()
  const loc = intlLocale()

  const [day, temples, catalog, cond] = await Promise.all([
    baliDay(date),
    getTemples(),
    getCatalog(),
    isToday ? conditions() : Promise.resolve(null),
  ])

  const dateFmt = new Intl.DateTimeFormat(loc, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })
  const shortFmt = new Intl.DateTimeFormat(loc, {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  })
  const quakeFmt = new Intl.DateTimeFormat(loc, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Makassar',
  })

  const destById = new Map<number, Destination>(catalog.destinations.map((d) => [d.id, d]))
  const activeCeremonySlugs = new Set(day.ceremonies.map((c) => c.temple.slug))
  const points: MapPoint[] = []

  /* ---------- 1. Activity on this date (ceremonies, live notices, festivals, regular shows) ---------- */

  for (const c of day.ceremonies) {
    const t = c.temple
    const dest = typeof t.destination === 'object' ? t.destination : typeof t.destination === 'number' ? destById.get(t.destination) : null
    const pt = resolvePoint({
      geo: t.geo,
      templeSlug: t.slug,
      destinationSlug: dest?.slug,
      destinationGeo: dest?.geo,
    })
    if (!pt) continue
    const closed = t.visitors === 'closed'
    const welcome = t.visitors === 'welcome'
    const dayLabel = c.of > 1 ? tr('map.ceremony-day', 'Day {day} of {of}', { day: c.day, of: c.of }) : tr('map.ceremony-today', 'Peak today')
    points.push({
      id: `ceremony:${t.slug}`,
      layer: 'activity',
      kind: 'ceremony',
      lat: pt.lat,
      lng: pt.lng,
      region: regionFromPoint(pt),
      title: ceremonyName(t),
      subtitle: [t.village, KIND_LABEL[t.kind ?? 'other']].filter(Boolean).join(' · '),
      summary: t.excerpt ?? undefined,
      note: [VISITOR_LABEL[t.visitors ?? 'outer'], t.visitorNote].filter(Boolean).join(' '),
      href: localePath(`/temples/${t.slug}/`, lang),
      image: imageUrl(t.heroImage, 'thumb'),
      badge: closed ? tr('map.closed-to-visitors', 'Closed to tourists') : dayLabel,
      tone: closed ? 'urgent' : welcome ? 'leaf' : 'accent',
      visitors: t.visitors ?? 'outer',
      mapsUrl: gmaps(pt.lat, pt.lng),
    })
  }

  for (const n of day.notices) {
    const linkedTemple = typeof n.temple === 'object' ? n.temple : null
    const linkedDest = typeof n.destination === 'object' ? n.destination : typeof n.destination === 'number' ? destById.get(n.destination) : null
    const pt = resolvePoint({
      geo: n.geo,
      templeSlug: linkedTemple?.slug,
      destinationSlug: linkedDest?.slug,
      destinationGeo: linkedDest?.geo,
      areaText: n.area ?? n.title,
    })
    if (!pt) continue
    points.push({
      id: `notice:${n.id}`,
      layer: 'activity',
      kind: 'notice',
      lat: pt.lat,
      lng: pt.lng,
      region: regionFromPoint(pt),
      title: n.title,
      subtitle: [NOTICE_KIND[n.kind] ?? 'Notice', n.area].filter(Boolean).join(' · '),
      summary: n.details ?? undefined,
      badge: n.severity === 'urgent' ? tr('today.level-urgent', 'Urgent') : n.severity === 'important' ? tr('today.level-important', 'Important') : NOTICE_KIND[n.kind],
      tone: n.severity === 'urgent' ? 'urgent' : 'accent',
      severity: n.severity,
      sourceLabel: n.sourceLabel,
      sourceUrl: n.sourceUrl ?? undefined,
      href: linkedTemple ? localePath(`/temples/${linkedTemple.slug}/`, lang) : linkedDest ? localePath(`/destinations/${linkedDest.slug}/`, lang) : localePath(`/today/?date=${date}`, lang),
      mapsUrl: gmaps(pt.lat, pt.lng),
    })
  }

  for (const e of day.events) {
    const dest = typeof e.destination === 'object' ? e.destination : typeof e.destination === 'number' ? destById.get(e.destination) : null
    const pt = resolvePoint({
      geo: e.geo,
      destinationSlug: dest?.slug,
      destinationGeo: dest?.geo,
      areaText: e.venue ?? e.title,
    })
    if (!pt) continue
    points.push({
      id: `event:${e.slug}`,
      layer: 'activity',
      kind: 'event',
      lat: pt.lat,
      lng: pt.lng,
      region: regionFromPoint(pt),
      title: e.title,
      subtitle: [e.venue, !e.allDay ? formatTime(e.startDate) : undefined].filter(Boolean).join(' · '),
      summary: e.excerpt ?? undefined,
      href: localePath(`/events/${e.slug}/`, lang),
      image: imageUrl(e.heroImage, 'thumb'),
      badge: e.type ? e.type.charAt(0).toUpperCase() + e.type.slice(1) : tr('map.event', 'Event'),
      tone: 'leaf',
      mapsUrl: gmaps(pt.lat, pt.lng),
    })
  }

  const isNyepi =
    day.events.some((e) => /nyepi/i.test(e.title) && e.type === 'holiday') ||
    Boolean(day.holiday?.name.startsWith('Nyepi'))

  if (!isNyepi) {
    for (const r of day.regular) {
      const pt = REGULAR_COORDS[r.slug] ?? pointFromAreaText(r.area)
      if (!pt) continue
      points.push({
        id: `regular:${r.slug}`,
        layer: 'activity',
        kind: 'regular',
        lat: pt.lat,
        lng: pt.lng,
        region: regionFromPoint(pt),
        title: r.title,
        subtitle: `${r.when} · ${r.area}`,
        summary: r.summary,
        note: r.tip,
        href: r.tours[0] ? localePath(`/tours/${r.tours[0]}/`, lang) : localePath('/events/#every-evening', lang),
        badge: tr('today.every-evening', 'Every evening'),
        tone: 'accent',
        mapsUrl: gmaps(pt.lat, pt.lng),
      })
    }
  }

  /* ---------- 2. Live conditions (weather, volcanoes, felt earthquakes) ---------- */

  if (cond) {
    for (const w of cond.weather) {
      const desc = lang === 'id' ? w.descId : w.desc
      points.push({
        id: `weather:${w.slug}`,
        layer: 'conditions',
        kind: 'weather',
        lat: w.lat,
        lng: w.lng,
        region: regionFromPoint({ lat: w.lat, lng: w.lng }),
        title: w.place,
        subtitle: `${w.temp}°C (${w.tMin}–${w.tMax}°C) · ${desc}`,
        summary:
          w.rain > 0
            ? tr('map.weather-rain', '{mm} mm of rain forecast today (BMKG).', { mm: w.rain })
            : tr('map.weather-dry', 'No significant rain forecast today (BMKG).'),
        href: localePath(`/destinations/${w.slug}/`, lang),
        badge: w.rain > 0 ? `${w.temp}° · ${w.rain} mm` : `${w.temp}°`,
        tone: w.rain >= 5 ? 'accent' : 'leaf',
        temp: w.temp,
        tMin: w.tMin,
        tMax: w.tMax,
        rain: w.rain,
        sourceLabel: 'BMKG',
        mapsUrl: gmaps(w.lat, w.lng),
      })
    }

    for (const v of cond.volcanoes) {
      const pt = VOLCANO_COORDS[v.name]
      if (!pt) continue
      const roman = ['I', 'II', 'III', 'IV'][v.level - 1]
      points.push({
        id: `volcano:${v.name.toLowerCase()}`,
        layer: 'conditions',
        kind: 'volcano',
        lat: pt.lat,
        lng: pt.lng,
        region: regionFromPoint(pt),
        title: `Mount ${v.name}`,
        subtitle: `Level ${roman} (${LEVEL_NAME[v.level]})`,
        summary:
          v.level === 1
            ? tr('today.volcano-normal', 'Level I means normal activity; climbing Batur is allowed.')
            : tr('map.volcano-check', 'Follow the official PVMBG exclusion zone.'),
        badge: `Mt ${v.name} · L${roman}`,
        tone: v.level >= 3 ? 'urgent' : v.level === 2 ? 'accent' : 'leaf',
        volcanoLevel: v.level,
        sourceLabel: 'PVMBG / MAGMA Indonesia',
        sourceUrl: 'https://magma.esdm.go.id/v1/gunung-api/tingkat-aktivitas',
        mapsUrl: gmaps(pt.lat, pt.lng),
      })
    }

    cond.quakes.forEach((q, idx) => {
      if (typeof q.lat !== 'number' || typeof q.lng !== 'number') return
      points.push({
        id: `quake:${idx}`,
        layer: 'conditions',
        kind: 'quake',
        lat: q.lat,
        lng: q.lng,
        region: regionFromPoint({ lat: q.lat, lng: q.lng }),
        title: `M ${q.magnitude} earthquake`,
        subtitle: `${quakeFmt.format(new Date(q.when))} · ${tr('today.depth', 'depth')} ${q.depth}`,
        summary: quakeArea(q.area),
        note: `${tr('today.felt', 'Felt (MMI):')} ${q.felt}`,
        badge: `M ${q.magnitude}`,
        tone: Number(q.magnitude) >= 5 ? 'urgent' : 'accent',
        sourceLabel: 'BMKG',
        mapsUrl: gmaps(q.lat, q.lng),
      })
    })
  }

  /* ---------- 3. Temples (all published temples, highlighting ceremonies in next 14 days) ---------- */

  for (const t of temples) {
    if (activeCeremonySlugs.has(t.slug)) continue
    const dest = typeof t.destination === 'object' ? t.destination : typeof t.destination === 'number' ? destById.get(t.destination) : null
    const pt = resolvePoint({
      geo: t.geo,
      templeSlug: t.slug,
      destinationSlug: dest?.slug,
      destinationGeo: dest?.geo,
    })
    if (!pt) continue
    const next = nextOdalan(t, addDays(date, 1), 1)[0]
    const inDays = next ? daysBetween(date, next) : null
    const soon = inDays !== null && inDays >= 0 && inDays <= 14
    points.push({
      id: `temple:${t.slug}`,
      layer: 'temples',
      kind: 'temple',
      lat: pt.lat,
      lng: pt.lng,
      region: regionFromPoint(pt),
      title: t.name,
      subtitle: [KIND_LABEL[t.kind ?? 'other'], t.village].filter(Boolean).join(' · '),
      summary: t.excerpt ?? undefined,
      note: next
        ? tr('map.next-odalan', 'Next {ceremony}: {date} (in {days} days). {visitors}', {
            ceremony: t.odalan.ceremony || 'Odalan',
            date: shortFmt.format(new Date(`${next}T00:00:00Z`)),
            days: inDays ?? 0,
            visitors: VISITOR_LABEL[t.visitors ?? 'outer'],
          })
        : VISITOR_LABEL[t.visitors ?? 'outer'],
      href: localePath(`/temples/${t.slug}/`, lang),
      image: imageUrl(t.heroImage, 'thumb'),
      badge: soon && next ? tr('map.in-days', 'Odalan in {n}d', { n: inDays ?? 0 }) : KIND_LABEL[t.kind ?? 'other'],
      tone: soon ? 'accent' : 'ink',
      visitors: t.visitors ?? 'outer',
      nextDate: next,
      soon,
      mapsUrl: gmaps(pt.lat, pt.lng),
    })
  }

  /* ---------- 4. Places (Bali regencies and towns) ---------- */

  for (const d of catalog.destinations) {
    const pt = resolvePoint({ geo: d.geo, destinationSlug: d.slug })
    if (!pt) continue
    const isRegency = !d.parent && Boolean(d.regency)
    points.push({
      id: `destination:${d.slug}`,
      layer: 'places',
      kind: isRegency ? 'regency' : 'town',
      lat: pt.lat,
      lng: pt.lng,
      region: regionFromPoint(pt),
      title: shortTitle(d.title),
      subtitle: isRegency ? tr('map.regency', 'Bali regency') : d.regency ? d.regency.charAt(0).toUpperCase() + d.regency.slice(1) : undefined,
      summary: d.excerpt ?? undefined,
      href: localePath(`/destinations/${d.slug}/`, lang),
      image: imageUrl(d.heroImage, 'thumb'),
      badge: isRegency ? tr('map.regency-badge', 'Regency') : undefined,
      tone: 'leaf',
      mapsUrl: gmaps(pt.lat, pt.lng),
    })
  }

  /* ---------- 4b. Everyday places (beaches, markets, malls…) from OpenStreetMap ---------- */

  const { places, dests } = await getPlaces()
  for (const pl of places) {
    const pt = pointOf(pl)
    if (!pt) continue
    const on = pl.type === 'market' && !(pl.marketDay ?? []).includes('daily') && marketOn(pl, date) === true
    points.push({
      id: `spot:${pl.slug}`,
      layer: 'spots',
      kind: 'spot',
      spotType: pl.type,
      lat: pt.lat,
      lng: pt.lng,
      region: regionFromPoint(pt),
      title: pl.name,
      subtitle: whereOf(pl, dests) || undefined,
      summary: pl.excerpt ?? undefined,
      href: localePath(placeHref(pl), lang),
      image: isGuide(pl) ? imageUrl(pl.heroImage, 'thumb') : undefined,
      badge: on ? tr('map.market-day', 'Market day') : TYPES[pl.type]().one,
      tone: on ? 'accent' : 'leaf',
      mapsUrl: directionsUrl(pl),
    })
  }
  const spotTypes = TYPE_ORDER.filter((k) => places.some((pl) => pl.type === k)).map((k) => ({ key: k, label: TYPES[k]().many }))

  /* ---------- 5. Tours (bookable experiences with affiliate links) ---------- */

  const tourPoints: MapPoint[] = []
  for (const tour of catalog.tours) {
    const dest = typeof tour.destination === 'object' ? tour.destination : typeof tour.destination === 'number' ? destById.get(tour.destination) : null
    // Also match well-known temple slugs if a tour has no geo and no destination yet
    const slugHint = Object.keys(TEMPLE_COORDS).find((s) => tour.slug.includes(s))
    const pt = resolvePoint({
      geo: tour.geo,
      templeSlug: slugHint,
      destinationSlug: dest?.slug,
      destinationGeo: dest?.geo,
      areaText: tour.title,
    })
    if (!pt) continue
    const catSlugs = (tour.categories ?? [])
      .map((c) => (typeof c === 'object' && c?.slug ? c.slug : null))
      .filter((s): s is string => Boolean(s))
    const price = formatPrice(tour.price?.from, tour.price?.currency)
    const duration = tour.durationHours
      ? tour.durationHours >= 24
        ? `${Math.round(tour.durationHours / 24)}d`
        : `${tour.durationHours}h`
      : undefined
    tourPoints.push({
      id: `tour:${tour.slug}`,
      layer: 'tours',
      kind: 'tour',
      lat: pt.lat,
      lng: pt.lng,
      region: regionFromPoint(pt),
      title: tour.title,
      subtitle: [dest ? shortTitle(dest.title) : undefined, duration, price ? `${tr('tour.from', 'From')} ${price}` : undefined]
        .filter(Boolean)
        .join(' · '),
      summary: tour.excerpt ?? undefined,
      href: localePath(`/tours/${tour.slug}/`, lang),
      image: imageUrl(tour.heroImage, 'thumb'),
      badge: price ?? duration,
      tone: 'ink',
      categorySlugs: catSlugs,
      price,
      duration,
      bookingUrl: tour.booking?.url ?? undefined,
      bookingProvider: tour.booking?.provider ? PROVIDER_NAME[tour.booking.provider] ?? tour.booking.provider : undefined,
      mapsUrl: gmaps(pt.lat, pt.lng),
    })
  }
  spreadDuplicateCoords(tourPoints)
  points.push(...tourPoints)

  const counts: Record<MapLayer, number> = {
    activity: 0,
    conditions: 0,
    temples: 0,
    places: 0,
    spots: 0,
    tours: 0,
  }
  for (const p of points) counts[p.layer]++

  return {
    date,
    isToday,
    summary: {
      dateLabel: dateFmt.format(new Date(`${date}T00:00:00Z`)),
      pawukon: `${day.pawukon.saptawara} ${day.pawukon.pancawara}, wuku ${day.pawukon.wuku}`,
      sasih: day.sasih ? `Sasih ${day.sasih.sasih}` : undefined,
      sun: day.sun,
      holy: day.holy.map((h) => ({
        name: h.name,
        slug: h.slug,
        href: localePath(`/events/balinese-calendar/${h.slug}/`, lang),
        major: h.major,
      })),
      isNyepi,
      advice: day.advice.map((a) => ({
        level: a.level,
        text: a.text,
        href: a.href ? localePath(a.href, lang) : undefined,
      })),
      warnings: (cond?.warnings ?? []).map((w) => ({ title: w.title, text: w.text, url: w.url })),
    },
    categories: catalog.categories,
    spotTypes,
    counts,
    points,
  }
}
