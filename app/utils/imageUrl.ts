/**
 * Normalizes image URLs so that Google Drive sharing/download links
 * render reliably inside <img> tags without 403 hotlink errors.
 */
export function resolveImageUrl(url?: string | null): string {
  if (!url) return ''
  const trimmed = url.trim()
  if (!trimmed) return ''

  try {
    const parsed = new URL(trimmed)
    if (parsed.hostname === 'drive.google.com') {
      // Matches /file/d/<id>/... (e.g. /file/d/<id>/view?usp=drive_link)
      const fileMatch = parsed.pathname.match(/^\/file\/d\/([^/]+)/)
      const fileId = fileMatch?.[1] ?? (
        (parsed.pathname === '/open' || parsed.pathname === '/uc')
          ? parsed.searchParams.get('id')
          : null
      )

      if (fileId) {
        return `https://drive.google.com/thumbnail?id=${encodeURIComponent(fileId)}&sz=w1200`
      }
    }
  } catch {
    // Relative paths (e.g. /images/cover.png) or invalid URLs pass through as-is.
  }

  return trimmed
}
