import type { ChecklistItem } from '../types.ts'

export function percent(done: number, total: number): number {
  return total === 0 ? 0 : Math.round((done / total) * 100)
}

export function checklistProgress(items: ChecklistItem[]) {
  const done = items.filter((i) => i.done).length
  return { done, total: items.length, percent: percent(done, items.length) }
}
