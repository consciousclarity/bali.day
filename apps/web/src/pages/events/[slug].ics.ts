import type { APIRoute } from 'astro'
import { baliDate } from '../../lib/calendar'
import { bySlug, safe, type CmsEvent } from '../../lib/cms'

/** Single-event .ics download for "Add to calendar". */
const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n')
const stamp = (iso: string) => new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
const plusDay = (iso: string) => new Date(Date.parse(`${iso}T00:00:00Z`) + 86_400_000).toISOString().slice(0, 10)

export const GET: APIRoute = async ({ params, site }) => {
  const event = await safe(bySlug<CmsEvent>('events', params.slug ?? ''), null)
  if (event?.datesConfirmed === false) return new Response('Dates not announced yet', { status: 404 })
  if (!event) return new Response('Not found', { status: 404 })
  const url = `${(site?.toString() ?? 'https://bali.day/').replace(/\/$/, '')}/events/${event.slug}/`
  const first = baliDate(event.startDate)
  const last = event.endDate ? baliDate(event.endDate) : first
  const when = event.allDay
    ? [`DTSTART;VALUE=DATE:${first.replace(/-/g, '')}`, `DTEND;VALUE=DATE:${plusDay(last).replace(/-/g, '')}`]
    : [`DTSTART:${stamp(event.startDate)}`, `DTEND:${stamp(event.endDate ?? new Date(Date.parse(event.startDate) + 2 * 3600_000).toISOString())}`]
  const body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Bali Day//Events//EN', 'METHOD:PUBLISH', 'BEGIN:VEVENT',
    `UID:event-${event.slug}@bali.day`, `DTSTAMP:${stamp(new Date().toISOString())}`, ...when,
    `SUMMARY:${esc(event.title)}`, `DESCRIPTION:${esc(`${event.excerpt ?? ''}\n\n${url}`)}`,
    `LOCATION:${esc(event.venue || 'Bali, Indonesia')}`, `URL:${url}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n') + '\r\n'
  return new Response(body, { headers: { 'Content-Type': 'text/calendar; charset=utf-8', 'Content-Disposition': `attachment; filename="${event.slug}.ics"` } })
}
