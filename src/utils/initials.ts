/** "Hoài Bảo" → "HB" · "Bảo" → "B" */
export function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) return '?'
  const picked = words.length === 1 ? [words[0]] : [words[0], words[words.length - 1]]
  return picked.map((w) => w.charAt(0).toLocaleUpperCase('vi')).join('')
}
