import { describe, expect, it } from 'vitest'
import { formatRelativeDay, formatUpdatedAt } from './format-time.ts'

const now = new Date(2026, 11, 21, 16, 0)

describe('formatRelativeDay', () => {
  it('[AC-BRD-05] hôm nay → giờ:phút, hôm qua → "Hôm qua", cũ hơn → dd/MM', () => {
    expect(formatRelativeDay(new Date(2026, 11, 21, 14, 5).toISOString(), now)).toBe('14:05')
    expect(formatRelativeDay(new Date(2026, 11, 20, 9, 0).toISOString(), now)).toBe('Hôm qua')
    expect(formatRelativeDay(new Date(2026, 11, 3, 9, 0).toISOString(), now)).toBe('03/12')
  })

  it('formatUpdatedAt thêm "hôm nay"', () => {
    expect(formatUpdatedAt(new Date(2026, 11, 21, 14, 5).toISOString(), now)).toBe('14:05 hôm nay')
  })
})
