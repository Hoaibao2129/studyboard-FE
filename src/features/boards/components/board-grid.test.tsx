import { screen } from '@testing-library/react'
import { delay, http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { server } from '../../../test/msw/server.ts'
import { renderRoute } from '../../../test/render.tsx'
import { BoardColor } from '../enums.ts'
import type { BoardSummary } from '../types.ts'
import { BoardGrid } from './board-grid.tsx'

const boards: BoardSummary[] = [
  { _id: 'b1', title: 'Ôn tập Backend Middle', color: BoardColor.Blue, cardCount: 33, masteredPercent: 12 },
  { _id: 'b2', title: 'System Design', color: BoardColor.Green, cardCount: 9, masteredPercent: 30 },
  { _id: 'b3', title: 'Tiếng Anh phỏng vấn', color: BoardColor.Pink, cardCount: 14, masteredPercent: 5 },
]

describe('BoardGrid', () => {
  it('[AC-BRD-01] hiện các board và ô "Tạo board mới"', async () => {
    server.use(http.get('*/boards', () => HttpResponse.json(boards)))
    renderRoute(<BoardGrid q="" />, { path: '/boards' })

    const tile = await screen.findByRole('link', { name: /Ôn tập Backend Middle/ })
    expect(tile).toHaveTextContent('33 thẻ · 12% đã nắm')
    expect(tile).toHaveAttribute('href', '/boards/b1')
    expect(screen.getByRole('link', { name: /System Design/ })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Tiếng Anh phỏng vấn/ })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Tạo board mới' })).toHaveAttribute('href', '/boards/new')
  })

  it('[AC-BRD-02] gửi từ khoá tìm lên BE và chỉ hiện board khớp', async () => {
    server.use(
      http.get('*/boards', ({ request }) => {
        const q = new URL(request.url).searchParams.get('q') ?? ''
        return HttpResponse.json(boards.filter((b) => b.title.toLowerCase().includes(q)))
      }),
    )
    renderRoute(<BoardGrid q="system" />, { path: '/boards' })

    expect(await screen.findByRole('link', { name: /System Design/ })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /Ôn tập Backend Middle/ })).not.toBeInTheDocument()
  })

  it('[AC-BRD-03] chưa có board → thông báo rỗng + nút tạo', async () => {
    server.use(http.get('*/boards', () => HttpResponse.json([])))
    renderRoute(<BoardGrid q="" />, { path: '/boards' })

    expect(await screen.findByText(/Bạn chưa có board nào/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Tạo board mới' })).toBeInTheDocument()
  })

  it('[AC-BRD-04] đang tải → skeleton; lỗi → Alert', async () => {
    server.use(
      http.get('*/boards', async () => {
        await delay(50)
        return HttpResponse.json({ statusCode: 500, code: 'INTERNAL_ERROR', message: 'x' }, { status: 500 })
      }),
    )
    renderRoute(<BoardGrid q="" />, { path: '/boards' })

    expect(screen.getByLabelText('Đang tải board')).toBeInTheDocument()
    expect(await screen.findByRole('alert')).toHaveTextContent('Máy chủ gặp lỗi')
  })
})
