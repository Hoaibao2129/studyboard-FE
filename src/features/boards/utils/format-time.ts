function isSameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
}

const pad = (n: number) => String(n).padStart(2, '0')

/** "14:05" (hôm nay) · "Hôm qua" · "dd/MM" */
export function formatRelativeDay(iso: string, now: Date = new Date()): string {
  const date = new Date(iso)
  if (isSameDay(date, now)) return `${pad(date.getHours())}:${pad(date.getMinutes())}`
  const yesterday = new Date(now)
  yesterday.setDate(now.getDate() - 1)
  if (isSameDay(date, yesterday)) return 'Hôm qua'
  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}`
}

/** "14:05 hôm nay" · "hôm qua" · "dd/MM" — dùng ở dòng "cập nhật …" của thẻ */
export function formatUpdatedAt(iso: string, now: Date = new Date()): string {
  const text = formatRelativeDay(iso, now)
  if (text === 'Hôm qua') return 'hôm qua'
  return text.includes(':') ? `${text} hôm nay` : text
}
