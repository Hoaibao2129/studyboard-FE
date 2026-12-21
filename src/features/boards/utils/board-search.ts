import { BoardSearchParam } from '../enums.ts'
import type { CardFilter } from '../types.ts'

export function readCardFilter(sp: URLSearchParams): CardFilter {
  return {
    q: sp.get(BoardSearchParam.Query) ?? undefined,
    label: sp.get(BoardSearchParam.Label) ?? undefined,
    priority: sp.get(BoardSearchParam.Priority) === '1' || undefined,
  }
}

/** Giữ bộ lọc hiện tại khi mở / đóng dialog thẻ; `status` chỉ dùng cho form thêm thẻ */
export function filterSearch(sp: URLSearchParams, extra: Record<string, string> = {}): string {
  const next = new URLSearchParams()
  for (const key of [BoardSearchParam.Query, BoardSearchParam.Label, BoardSearchParam.Priority]) {
    const value = sp.get(key)
    if (value) next.set(key, value)
  }
  Object.entries(extra).forEach(([k, v]) => next.set(k, v))
  const s = next.toString()
  return s ? `?${s}` : ''
}
