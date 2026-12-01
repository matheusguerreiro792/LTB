export const ANALYTICS_COLLECTION = 'analytics_daily'

const BRAZIL_TZ = 'America/Sao_Paulo'

/**
 * Returns the current date in America/Sao_Paulo formatted as YYYY-MM-DD.
 */
export function getBrazilDateKey(date: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: BRAZIL_TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date)
}

/**
 * Returns an ordered array (oldest -> newest) of YYYY-MM-DD keys for the last `days` days,
 * ending on today in America/Sao_Paulo.
 */
export function getLastNDaysKeys(days: number, now: Date = new Date()): string[] {
  const keys: string[] = []
  // Step back day-by-day from today's noon UTC to avoid DST edge cases.
  const todayKey = getBrazilDateKey(now)
  const [y, m, d] = todayKey.split('-').map(Number)
  const anchor = new Date(Date.UTC(y!, m! - 1, d!, 12, 0, 0))

  for (let i = days - 1; i >= 0; i--) {
    const target = new Date(anchor.getTime() - i * 86_400_000)
    keys.push(target.toISOString().slice(0, 10))
  }
  return keys
}
