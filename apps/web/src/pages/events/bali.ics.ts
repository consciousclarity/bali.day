import type { APIRoute } from 'astro'
import { baliDate, baliToday, calendarRange } from '../../lib/calendar'

/**
 * iCalendar feed of the next 12 months: festivals and events from the CMS, Balinese holy days
 * (major days, Purnama/Tilem, Tumpek), and Indonesian public holidays. Subscribe-able from
 * Google Calendar, Apple Calendar and Outlook.
 */
const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n')
const fold = (line: string) => {
  const out: string[] = []
  for (let i = 0; i < line.length; i += 73) out.push((i ? ' ' : '') + line.slice(i, i + 73))
  return out.join('\r\n')
}
const day = (iso: string) => iso.replace(/-/g, '')
const nextDay = (iso: string) => new Date(Date.parse(`${iso}T00:00:00Z`) + 86_400_000).toISOString().slice(0, 10).replace(/-/g, '')
const stamp = (iso: string) => new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')

export const GET: APIRoute = async ({ site }) => {
  const base = (site?.toString() ?? 'https://bali.day/').replace(/\/$/, '')
  const [y, m, d] = baliToday()
  const end = new Date(Date.UTC(y + 1, m - 1, d))
  const days = await calendarRange([y, m, d], [end.getUTCFullYear(), end.getUTCMonth() + 1, end.getUTCDate()])
  const now = stamp(new Date().toISOString())
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Bali Day//Events//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    'X-WR-CALNAME:Bali Day — Events & Balinese calendar', 'X-WR-TIMEZONE:Asia/Makassar', 'REFRESH-INTERVAL;VALUE=DURATION:P1D']
  const seen = new Set<string>()
  const allDay = (uid: string, iso: string, summary: string, description: string, url: string) => {
    lines.push('BEGIN:VEVENT', `UID:${uid}@bali.day`, `DTSTAMP:${now}`, `DTSTART;VALUE=DATE:${day(iso)}`, `DTEND;VALUE=DATE:${nextDay(iso)}`,
      fold(`SUMMARY:${esc(summary)}`), fold(`DESCRIPTION:${esc(description)}`), fold(`URL:${url}`), 'TRANSP:TRANSPARENT', 'END:VEVENT')
  }

  for (const item of days.values()) {
    for (const h of item.holy) {
      // Keep the feed useful: skip the very frequent minor observances.
      if (['kajeng-kliwon', 'anggar-kasih', 'buda-kliwon'].includes(h.slug)) continue
      allDay(`${h.slug}-${item.date}`, item.date, h.name, h.summary, `${base}/events/balinese-calendar/${h.slug}/`)
    }
    if (item.holiday) allDay(`holiday-${item.date}`, item.date, item.holiday.type === 'national' ? `${item.holiday.name} (public holiday)` : item.holiday.name,
      item.holiday.type === 'national' ? 'National public holiday in Indonesia: banks and government offices are closed.' : 'Collective leave day in Indonesia: many offices are closed.', `${base}/events/?month=${item.date.slice(0, 7)}`)
    for (const t of item.temples) {
      const name = t.odalan.ceremony && t.odalan.ceremony !== 'Odalan' ? `${t.odalan.ceremony} at ${t.name}` : `Odalan at ${t.name}`
      allDay(`odalan-${t.slug}-${item.date}`, item.date, name, `${t.excerpt ?? ''}${t.visitorNote ? `\n\n${t.visitorNote}` : ''}`, `${base}/temples/${t.slug}/`)
    }
    for (const e of item.events) {
      if (seen.has(e.slug)) continue
      seen.add(e.slug)
      const url = `${base}/events/${e.slug}/`
      if (e.allDay) {
        const first = baliDate(e.startDate)
        const last = e.endDate ? baliDate(e.endDate) : first
        lines.push('BEGIN:VEVENT', `UID:event-${e.slug}@bali.day`, `DTSTAMP:${now}`, `DTSTART;VALUE=DATE:${day(first)}`, `DTEND;VALUE=DATE:${nextDay(last)}`,
          fold(`SUMMARY:${esc(e.title)}`), fold(`DESCRIPTION:${esc(e.excerpt ?? '')}`), fold(`URL:${url}`), 'END:VEVENT')
      } else {
        lines.push('BEGIN:VEVENT', `UID:event-${e.slug}@bali.day`, `DTSTAMP:${now}`, `DTSTART:${stamp(e.startDate)}`, `DTEND:${stamp(e.endDate ?? new Date(Date.parse(e.startDate) + 2 * 3600_000).toISOString())}`,
          fold(`SUMMARY:${esc(e.title)}`), fold(`DESCRIPTION:${esc(e.excerpt ?? '')}`), ...(e.venue ? [fold(`LOCATION:${esc(e.venue)}`)] : []), fold(`URL:${url}`), 'END:VEVENT')
      }
    }
  }
  lines.push('END:VCALENDAR')
  return new Response(lines.join('\r\n') + '\r\n', {
    headers: { 'Content-Type': 'text/calendar; charset=utf-8', 'Content-Disposition': 'inline; filename="bali-day.ics"', 'Cache-Control': 'public, max-age=3600' },
  })
}
