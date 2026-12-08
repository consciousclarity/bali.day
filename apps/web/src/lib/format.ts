import { intlLocale } from './i18n'

const dateOpts: Intl.DateTimeFormatOptions = { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Makassar' }
const timeOpts: Intl.DateTimeFormatOptions = { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Makassar' }

/** Dates are shown in Bali time (WITA, UTC+8) regardless of the visitor's zone. */
export const formatDate = (iso: string) => new Intl.DateTimeFormat(intlLocale(), dateOpts).format(new Date(iso))
export const formatTime = (iso: string) => new Intl.DateTimeFormat(intlLocale(), timeOpts).format(new Date(iso))

export function formatPrice(amount?: number, currency = 'IDR'): string | undefined {
  if (amount === undefined || amount === null) return undefined
  return new Intl.NumberFormat(intlLocale(), { style: 'currency', currency, maximumFractionDigits: currency === 'IDR' ? 0 : 2 }).format(amount)
}
