import { describe, expect, it } from 'vitest'
import { getInitials } from './initials.ts'

describe('getInitials', () => {
  it('[AC-AUTH-06] lấy chữ đầu của từ đầu và từ cuối', () => {
    expect(getInitials('Hoài Bảo')).toBe('HB')
    expect(getInitials('nguyễn văn an')).toBe('NA')
  })

  it('1 từ hoặc rỗng', () => {
    expect(getInitials('Bảo')).toBe('B')
    expect(getInitials('  ')).toBe('?')
  })
})
