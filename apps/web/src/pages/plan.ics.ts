import type { APIRoute } from 'astro'
import { buildPlan, planQuery, readPlanRequest } from '../lib/plan-request'
import { SLOT_TIME } from '../lib/planner'
import { baliTodayKey } from '../lib/today'

const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\;').replace(/,/g, '\\,').replace(/\n/g, '\\n')
/** Local Bali time (WITA, UTC+8) to an iCal UTC timestamp. */
const utc = (date: string, hm: string) => new Date(Date.parse(`${date}T${hm}:00+08:00`)).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
const fold = (line: string) => line.match(/.{1,73}/g)!.join('\r\n ')

export const GET: APIRoute = async ({ url }) => {
  const { input, ready, errors } = readPlanRequest(url, baliTodayKey())
  if (!ready) return new Response(errors.join(' ') || 'Missing dates', { status: 400 })
  const plan = await buildPlan(input)
  const link = `https://bali.day/plan/?${planQuery(input)}`
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Bali Day//Trip planner//EN', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:Bali trip']
  for (const day of plan.days) {
    day.items.forEach((it, n) => {
      const [a, b] = SLOT_TIME[it.slot]
      const desc = [it.why, it.summary, it.tip, ...(n === 0 ? day.notes : []), it.href ? `https://bali.day${it.href}` : '', `Plan: ${link}`].filter(Boolean).join('\n\n')
      lines.push('BEGIN:VEVENT', `UID:plan-${day.date}-${n}-${it.outing?.slug ?? it.slot}@bali.day`, `DTSTAMP:${stamp}`,
        `DTSTART:${utc(day.date, a)}`, `DTEND:${utc(day.date, b)}`, fold(`SUMMARY:${esc(it.title)}`), fold(`DESCRIPTION:${esc(desc)}`), 'END:VEVENT')
    })
  }
  lines.push('END:VCALENDAR')
  return new Response(lines.join('\r\n') + '\r\n', {
    headers: { 'Content-Type': 'text/calendar; charset=utf-8', 'Content-Disposition': 'attachment; filename="bali-trip.ics"', 'Cache-Control': 'no-store' },
  })
}
