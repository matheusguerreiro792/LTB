import { doc, increment, setDoc } from 'firebase/firestore'
import { ANALYTICS_COLLECTION, getBrazilDateKey } from '~/utils/analytics'

const STORAGE_KEY = 'ltb_last_visit_date'
const BOT_UA_REGEX = /bot|crawler|spider|crawling|headless|lighthouse|pagespeed|slurp|bingpreview|facebookexternalhit/i

function isExcludedRoute(path: string): boolean {
  return path.startsWith('/admin') || path.startsWith('/en/admin')
}

function isLikelyBot(): boolean {
  if (typeof navigator === 'undefined') return true
  if (navigator.webdriver) return true
  return BOT_UA_REGEX.test(navigator.userAgent || '')
}

export default defineNuxtPlugin((nuxtApp) => {
  const { $firestore } = useNuxtApp()
  if (!$firestore) return

  const trackVisit = async (path: string) => {
    if (isExcludedRoute(path) || isLikelyBot()) return

    const todayKey = getBrazilDateKey()
    try {
      if (localStorage.getItem(STORAGE_KEY) === todayKey) return
      localStorage.setItem(STORAGE_KEY, todayKey)

      const ref = doc($firestore, ANALYTICS_COLLECTION, todayKey)
      await setDoc(ref, {
        date: todayKey,
        count: increment(1),
      }, { merge: true })
    } catch {
      // Never surface tracking failures to visitors.
    }
  }

  nuxtApp.hook('app:mounted', () => {
    const router = useRouter()
    void trackVisit(router.currentRoute.value.path)

    router.afterEach((to) => {
      void trackVisit(to.path)
    })
  })
})
