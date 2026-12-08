import type { APIRoute } from 'astro'
import { ceremonyName, baliDay, baliTodayKey } from '../lib/today'

/**
 * Machine-readable "Today in Bali" for bots, widgets and partners.
 * GET /today.json  or  /today.json?date=YYYY-MM-DD
 */
export const GET: APIRoute = async ({ url, site }) => {
  const base = (site?.toString() ?? 'https://bali.day/').replace(/\/$/, '')
  const q = url.searchParams.get('date')
  const date = q && /^\d{4}-\d{2}-\d{2}$/.test(q) && !Number.isNaN(Date.parse(q)) ? q : baliTodayKey()
  const d = await baliDay(date)
  const body = {
    date: d.date,
    timezone: 'Asia/Makassar',
    balinese: { saptawara: d.pawukon.saptawara, pancawara: d.pawukon.pancawara, triwara: d.pawukon.triwara, wuku: d.pawukon.wuku, wukuNumber: d.pawukon.wukuNumber, sasih: d.sasih },
    sun: d.sun,
    holyDays: d.holy.map((h) => ({ name: h.name, slug: h.slug, major: h.major, summary: h.summary, url: `${base}/events/balinese-calendar/${h.slug}/` })),
    publicHoliday: d.holiday ?? null,
    templeCeremonies: d.ceremonies.map((c) => ({ name: ceremonyName(c.temple), temple: c.temple.name, village: c.temple.village ?? null, peak: c.peak, day: c.day, of: c.of, visitors: c.temple.visitors ?? null, confidence: c.temple.confidence ?? null, url: `${base}/temples/${c.temple.slug}/` })),
    events: d.events.map((e) => ({ title: e.title, type: e.type, start: e.startDate, end: e.endDate ?? null, venue: e.venue ?? null, url: `${base}/events/${e.slug}/` })),
    notices: d.notices.map((n) => ({ title: n.title, kind: n.kind, severity: n.severity, startsAt: n.startsAt, endsAt: n.endsAt, area: n.area ?? null, details: n.details ?? null, source: { label: n.sourceLabel, url: n.sourceUrl ?? null } })),
    lunarDay: d.lunar ? { phase: d.lunar.phase, days: d.lunar.days } : null,
    dewasa: d.dewasa.known ? { good: d.dewasa.good.map((x) => ({ name: x.name, summary: x.summary, url: `${base}/events/dewasa-ayu/#${x.slug}` })), avoid: d.dewasa.bad.map((x) => ({ name: x.name, summary: x.summary })) } : null,
    advice: d.advice.map((a) => ({ level: a.level, text: a.text, url: a.href ? `${base}${a.href}` : null })),
    page: `${base}/today/${date === baliTodayKey() ? '' : `?date=${date}`}`,
    attribution: 'Bali Day, bali.day',
  }
  return new Response(JSON.stringify(body, null, 2), {
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'public, max-age=300' },
  })
}
