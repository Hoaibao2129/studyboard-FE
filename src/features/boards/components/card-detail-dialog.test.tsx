import { screen, waitFor, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { describe, expect, it, vi } from 'vitest'
import { server } from '../../../test/msw/server.ts'
import { renderRoute } from '../../../test/render.tsx'
import { CardStatus, Confidence } from '../enums.ts'
import { makeCard, testBoard } from '../test-data.ts'
import type { Card, UpdateCardBody } from '../types.ts'
import { CardDetailDialog } from './card-detail-dialog.tsx'

/** BE giả có state, PATCH cập nhật thẻ */
function useCardHandlers(initial: Card = makeCard()) {
  let card = structuredClone(initial)
  const patches: UpdateCardBody[] = []
  server.use(
    http.get('*/boards/b1', () => HttpResponse.json(testBoard)),
    http.get('*/cards/c1', () => HttpResponse.json(card)),
    http.patch('*/cards/c1', async ({ request }) => {
      const body = (await request.json()) as UpdateCardBody
      patches.push(body)
      card = { ...card, ...body } as Card
      return HttpResponse.json(card)
    }),
    http.patch('*/cards/c1/checklist/:itemId', async ({ params, request }) => {
      const { done } = (await request.json()) as { done: boolean }
      card = { ...card, checklist: card.checklist.map((i) => (i._id === params.itemId ? { ...i, done } : i)) }
      return HttpResponse.json(card)
    }),
  )
  return { patches }
}

const renderDialog = (url = '/boards/b1/cards/c1') =>
  renderRoute(<CardDetailDialog boardId="b1" cardId="c1" />, { path: '/boards/:boardId/cards/:cardId', url })

describe('CardDetailDialog', () => {
  it('[AC-CARD-01] hiện 5 mục, 60%; tick 1 mục → 80%', async () => {
    useCardHandlers()
    const { user } = renderDialog()

    const dialog = await screen.findByRole('dialog', { name: 'Event loop & bất đồng bộ' })
    expect(within(dialog).getAllByRole('checkbox')).toHaveLength(5)
    expect(within(dialog).getByText('60%')).toBeInTheDocument()
    expect(within(dialog).getByText('trong danh sách', { exact: false })).toHaveTextContent('trong danh sách Đang ôn')
    expect(within(dialog).getByText('JS / TS')).toBeInTheDocument()
    expect(within(dialog).getByText('Cao')).toBeInTheDocument()
    expect(within(dialog).getByText('3/5 · Tạm ổn')).toBeInTheDocument()

    await user.click(within(dialog).getByRole('checkbox', { name: 'Microtask vs macrotask' }))
    expect(within(dialog).getByText('40%')).toBeInTheDocument()
    await user.click(within(dialog).getByRole('checkbox', { name: 'Blocking event loop và cách xử lý' }))
    await user.click(within(dialog).getByRole('checkbox', { name: 'Microtask vs macrotask' }))

    await waitFor(() => expect(within(dialog).getByText('80%')).toBeInTheDocument())
  })

  it('[AC-CARD-02] gõ ghi chú → sau 800 ms tự lưu, hiện "Đã lưu"', async () => {
    const { patches } = useCardHandlers()
    const { user } = renderDialog()

    const note = await screen.findByRole('textbox', { name: 'Ghi chú' })
    expect(screen.getByRole('status')).toHaveTextContent('Tự lưu khi ngừng gõ')
    await user.type(note, ' → timers')

    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Đã lưu'), { timeout: 3000 })
    expect(patches).toEqual([{ note: 'Thứ tự: sync → nextTick → Promise → timers' }])
  })

  it('[AC-CARD-03] bấm "Cần ôn lại" → nút thành đang chọn, dòng danh sách đổi', async () => {
    const { patches } = useCardHandlers()
    const { user } = renderDialog()

    const review = await screen.findByRole('button', { name: 'Cần ôn lại' })
    expect(screen.getByRole('button', { name: 'Đang ôn' })).toHaveAttribute('aria-pressed', 'true')
    await user.click(review)

    await waitFor(() => expect(screen.getByRole('button', { name: 'Cần ôn lại' })).toHaveAttribute('aria-pressed', 'true'))
    expect(screen.getByText('trong danh sách', { exact: false })).toHaveTextContent('Cần ôn lại')
    expect(patches).toEqual([{ status: CardStatus.Review }])
  })

  it('[AC-CARD-04] đặt mức tự tin 5 → "5/5 · Rất chắc"', async () => {
    const { patches } = useCardHandlers()
    const { user } = renderDialog()

    await user.click(await screen.findByRole('button', { name: 'Đặt mức tự tin' }))
    await user.click(screen.getByRole('menuitem', { name: '5/5 · Rất chắc' }))

    expect(await screen.findByText('5/5 · Rất chắc')).toBeInTheDocument()
    expect(patches).toEqual([{ confidence: Confidence.Solid }])
  })

  it('[AC-CARD-05] xoá thẻ có xác nhận → về board', async () => {
    useCardHandlers()
    const spy = vi.fn()
    server.use(http.delete('*/cards/c1', () => { spy(); return new HttpResponse(null, { status: 204 }) }))
    const { user, router } = renderDialog('/boards/b1/cards/c1?q=event')

    await user.click(await screen.findByRole('button', { name: 'Xóa thẻ' }))
    const confirm = screen.getByRole('dialog', { name: 'Xóa thẻ?' })
    await user.click(within(confirm).getByRole('button', { name: 'Xóa thẻ' }))

    await waitFor(() => expect(router.state.location.pathname).toBe('/boards/b1'))
    expect(router.state.location.search).toBe('?q=event')
    expect(spy).toHaveBeenCalledOnce()
  })

  it('[AC-CARD-06] thẻ không tồn tại → "Không tìm thấy thẻ"', async () => {
    server.use(
      http.get('*/boards/b1', () => HttpResponse.json(testBoard)),
      http.get('*/cards/c1', () => HttpResponse.json({ statusCode: 404, code: 'NOT_FOUND', message: 'x' }, { status: 404 })),
    )
    renderDialog()

    expect(await screen.findByText('Không tìm thấy thẻ')).toBeInTheDocument()
  })

  it('[AC-CARD-10] bấm "×" → về board, giữ bộ lọc', async () => {
    useCardHandlers()
    const { user, router } = renderDialog('/boards/b1/cards/c1?label=l-js')

    await user.click(await screen.findByRole('button', { name: 'Đóng' }))

    await waitFor(() => expect(router.state.location.pathname).toBe('/boards/b1'))
    expect(router.state.location.search).toBe('?label=l-js')
  })
})
