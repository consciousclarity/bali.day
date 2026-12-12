import type { APIRoute } from 'astro'
import { otonan } from '../../lib/otonan'
import { baliTodayKey } from '../../lib/today'

/**
 * Otonan and weton as repeating calendar events (every 210 and every 35 days), with a reminder the
 * day before the otonan. POST only, so the date of birth never appears in a URL or a log.
 */
const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\;').replace(/,/g, '\\,').replace(/\n/g, '\\n')
const ymd = (iso: string) => iso.replace(/-/g, '')
/** Lines longer than 75 octets are folded (RFC 5545). */
const fold = (line: string) => line.match(/.{1,70}/gu)!.join('\r\n ')
const nextDay = (iso: string) => new Date(Date.parse(`${iso}T00:00:00Z`) + 86_400_000).toISOString().slice(0, 10)

export const POST: APIRoute = async ({ request }) => {
  const born = String((await request.formData()).get('born') ?? '')
  const today = baliTodayKey()
  if (!/^\d{4}-\d{2}-\d{2}$/.test(born) || Number.isNaN(Date.parse(born)) || born < '1900-01-01' || born > today) {
    return new Response('Please enter a date of birth between 1900 and today.', { status: 400 })
  }
  const r = otonan(born, today)
  const p = r.pawukon
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
  const event = (uid: string, start: string, every: number, summary: string, desc: string, alarm: boolean) => [
    'BEGIN:VEVENT', `UID:${uid}@bali.day`, `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${ymd(start)}`, `DTEND;VALUE=DATE:${ymd(nextDay(start))}`, `RRULE:FREQ=DAILY;INTERVAL=${every}`,
    fold(`SUMMARY:${esc(summary)}`), fold(`DESCRIPTION:${esc(desc)}`), 'TRANSP:TRANSPARENT',
    ...(alarm ? ['BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc(summary)} tomorrow`, 'TRIGGER:-PT12H', 'END:VALARM'] : []),
    'END:VEVENT',
  ]
  const lines = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Bali Day//Otonan//EN', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:Otonan and weton',
    ...event(`otonan-${born}`, r.nextOtonan[0], 210, `Otonan (${p.saptawara} ${p.pancawara} ${p.wuku})`,
      `Balinese birthday: ${p.saptawara} ${p.pancawara}, wuku ${p.wuku}. Comes round every 210 days.\nhttps://bali.day/living/otonan/`, true),
    ...event(`weton-${born}`, r.nextWeton[0], 35, `Weton (${r.javanese.day} ${r.javanese.pasaran})`,
      `Javanese weton: ${r.javanese.day} ${r.javanese.pasaran}. Comes round every 35 days.\nhttps://bali.day/living/otonan/`, false),
    'END:VCALENDAR',
  ]
  return new Response(lines.join('\r\n') + '\r\n', {
    headers: { 'Content-Type': 'text/calendar; charset=utf-8', 'Content-Disposition': 'attachment; filename="otonan.ics"', 'Cache-Control': 'no-store' },
  })
}
