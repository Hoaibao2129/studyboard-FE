import { screen, waitFor, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { server } from '../../../test/msw/server.ts'
import { renderRoute } from '../../../test/render.tsx'
import { testBoard, testCards } from '../test-data.ts'
import { BoardView } from './board-view.tsx'

function useBoardHandlers() {
  server.use(
    http.get('*/boards/b1', () => HttpResponse.json(testBoard)),
    http.get('*/boards/b1/cards', ({ request }) => {
      const sp = new URL(request.url).searchParams
      const q = sp.get('q')?.toLowerCase() ?? ''
      const label = sp.get('label')
      return HttpResponse.json(
        testCards.filter((c) => c.title.toLowerCase().includes(q) && (!label || c.labelId === label)),
      )
    }),
  )
}

const renderBoard = (url = '/boards/b1') =>
  renderRoute(<BoardView boardId="b1" header={<header>header</header>} />, { path: '/boards/:boardId', url })

describe('BoardView', () => {
  it('[AC-BRD-11] hiện tên, tiến độ, 4 cột, thẻ có nhãn / ưu tiên / checklist', async () => {
    useBoardHandlers()
    renderBoard()

    expect(await screen.findByRole('heading', { level: 1, name: 'Ôn tập Backend Middle' })).toBeInTheDocument()
    expect(screen.getByText('12% · 19/160 mục đã nắm')).toBeInTheDocument()

    const todo = await screen.findByRole('region', { name: 'Cần ôn' })
    await waitFor(() => expect(within(todo).getByRole('heading', { name: /Cần ôn/ })).toHaveTextContent('2'))
    expect(screen.getByRole('region', { name: 'Đang ôn' })).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Cần ôn lại' })).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Đã nắm chắc' })).toBeInTheDocument()

    const card = screen.getByRole('link', { name: /Event loop & bất đồng bộ/ })
    expect(card).toHaveTextContent('JS / TS')
    expect(card).toHaveTextContent('Ưu tiên')
    expect(within(card).getByLabelText('Checklist 3/5')).toBeInTheDocument()
    expect(card).toHaveTextContent('Ghi chú')
    expect(card).toHaveAttribute('href', '/boards/b1/cards/c1')
  })

  it('[AC-BRD-12] board không tồn tại → "Không tìm thấy board" + link về danh sách', async () => {
    server.use(
      http.get('*/boards/b1', () =>
        HttpResponse.json({ statusCode: 404, code: 'NOT_FOUND', message: 'x' }, { status: 404 }),
      ),
    )
    renderBoard()

    expect(await screen.findByText('Không tìm thấy board')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Về danh sách board' })).toHaveAttribute('href', '/boards')
  })

  it('[AC-BRD-13] tìm "kafka" → chỉ còn thẻ Kafka', async () => {
    useBoardHandlers()
    const { user, router } = renderBoard()

    await screen.findByRole('link', { name: /Event loop/ })
    await user.type(screen.getByRole('searchbox', { name: 'Tìm thẻ' }), 'kafka')

    await waitFor(() => expect(router.state.location.search).toBe('?q=kafka'))
    await waitFor(() => expect(screen.queryByRole('link', { name: /Event loop/ })).not.toBeInTheDocument())
    expect(await screen.findByRole('link', { name: /Kafka/ })).toBeInTheDocument()
  })

  it('[AC-BRD-13] lọc nhãn MongoDB → chỉ còn thẻ MongoDB, link thẻ giữ bộ lọc', async () => {
    useBoardHandlers()
    const { user, router } = renderBoard()

    await screen.findByRole('link', { name: /Kafka/ })
    await user.click(screen.getByRole('button', { name: 'Lọc' }))
    await user.click(within(screen.getByRole('dialog', { name: 'Lọc thẻ' })).getByRole('radio', { name: 'MongoDB' }))

    await waitFor(() => expect(router.state.location.search).toBe('?label=l-mongo'))
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('link', { name: /Kafka/ })).not.toBeInTheDocument())
    expect(screen.getByRole('link', { name: /Index & hiệu năng/ })).toHaveAttribute(
      'href',
      '/boards/b1/cards/k4?label=l-mongo',
    )
  })

  it('"+ Thêm thẻ" ở cột mang theo status', async () => {
    useBoardHandlers()
    renderBoard()

    expect(await screen.findByRole('link', { name: 'Thêm thẻ vào Đang ôn' })).toHaveAttribute(
      'href',
      '/boards/b1/cards/new?status=learning',
    )
  })
})
