import { screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderRoute } from '../test/render.tsx'
import { SearchField } from './search-field.tsx'

describe('SearchField', () => {
  it('ghi giá trị đã gõ lên URL ?q=', async () => {
    const { user, router } = renderRoute(<SearchField label="Tìm board" placeholder="Tìm kiếm" />, {
      path: '/boards',
    })
    await user.type(screen.getByRole('searchbox', { name: 'Tìm board' }), 'system')
    await waitFor(() => expect(router.state.location.search).toBe('?q=system'))
  })

  it('đọc giá trị ban đầu từ URL và xoá param khi xoá chữ', async () => {
    const { user, router } = renderRoute(<SearchField label="Tìm board" placeholder="Tìm kiếm" />, {
      path: '/boards',
      url: '/boards?q=node',
    })
    const input = screen.getByRole('searchbox', { name: 'Tìm board' })
    expect(input).toHaveValue('node')
    await user.clear(input)
    await waitFor(() => expect(router.state.location.search).toBe(''))
  })
})
