/** Validates whether a string is an HTTP or HTTPS URL. */
export function isValidHttpUrl(raw: string): boolean {
  const trimmed = raw.trim()
  if (!trimmed) return false
  try {
    const u = new URL(trimmed)
    return u.protocol === 'http:' || u.protocol === 'https:'
  } catch {
    return false
  }
}

/** Returns trimmed URL if it uses HTTP/HTTPS, otherwise an empty string. */
export function safeHttpUrl(raw?: string): string {
  if (!raw) return ''
  return isValidHttpUrl(raw) ? raw.trim() : ''
}

/** Formats an ISO timestamp into a localized Indonesian date and time label. */
export function formatAgendaDateTime(iso?: string): string {
  if (!iso) return 'Jadwal belum diatur'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return 'Jadwal belum diatur'
  const datePart = d.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
  const timePart = d.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  })
  return `${datePart} · ${timePart}`
}

/** Converts an ISO timestamp to a local YYYY-MM-DDTHH:mm string for datetime-local inputs. */
export function toLocalDatetimeInput(iso?: string): string {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}
