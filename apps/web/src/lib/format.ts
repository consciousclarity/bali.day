const dateFormat = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Makassar' })
const timeFormat = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Makassar' })

/** Dates are shown in Bali time (WITA, UTC+8) regardless of the visitor's zone. */
export const formatDate = (iso: string) => dateFormat.format(new Date(iso))
export const formatTime = (iso: string) => timeFormat.format(new Date(iso))

export function formatPrice(amount?: number, currency = 'IDR'): string | undefined {
  if (amount === undefined || amount === null) return undefined
  return new Intl.NumberFormat('en-GB', { style: 'currency', currency, maximumFractionDigits: currency === 'IDR' ? 0 : 2 }).format(amount)
}
