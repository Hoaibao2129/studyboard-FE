import { screen, waitFor, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { describe, expect, it, vi } from 'vitest'
import { server } from '../../../test/msw/server.ts'
import { renderRoute } from '../../../test/render.tsx'
import { CardStatus } from '../enums.ts'
import { makeCard, testBoard } from '../test-data.ts'
import type { CardBody } from '../types.ts'
import { CardFormDialog } from './card-form-dialog.tsx'

describe('CardFormDialog — thêm', () => {
  it('[AC-CARD-07] tiêu đề trống → "Bắt buộc", không gọi BE', async () => {
    const spy = vi.fn()
    server.use(
      http.get('*/boards/b1', () => HttpResponse.json(testBoard)),
      http.post('*/boards/b1/cards', () => { spy(); return HttpResponse.json(makeCard()) }),
    )
    const { user } = renderRoute(<CardFormDialog boardId="b1" />, { path: '/boards/:boardId/cards/new' })

    await user.click(await screen.findByRole('button', { name: 'Thêm thẻ' }))

    expect(await screen.findByText('Bắt buộc')).toBeInTheDocument()
    expect(spy).not.toHaveBeenCalled()
  })

  it('[AC-CARD-08] cột chọn sẵn theo ?status, nhập tiêu đề + checklist → thêm → về board', async () => {
    let body: CardBody | undefined
    server.use(
      http.get('*/boards/b1', () => HttpResponse.json(testBoard)),
      http.post('*/boards/b1/cards', async ({ request }) => {
        body = (await request.json()) as CardBody
        return HttpResponse.json(makeCard({ _id: 'new1' }), { status: 201 })
      }),
    )
    const { user, router } = renderRoute(<CardFormDialog boardId="b1" />, {
      path: '/boards/:boardId/cards/new',
      url: '/boards/b1/cards/new?q=x&status=learning',
    })

    const dialog = await screen.findByRole('dialog', { name: 'Thêm thẻ mới' })
    expect(await within(dialog).findByRole('combobox', { name: 'Danh sách' })).toHaveTextContent('Đang ôn')

    await user.type(within(dialog).getByRole('textbox', { name: /Tiêu đề thẻ/ }), 'Rate limiting')
    await user.click(within(dialog).getByRole('combobox', { name: 'Nhãn' }))
    await user.click(screen.getByRole('option', { name: 'MongoDB' }))
    await user.click(within(dialog).getByRole('checkbox', { name: 'Đánh dấu ưu tiên' }))
    await user.type(within(dialog).getByRole('textbox', { name: 'Checklist' }), 'Token bucket{Enter}{Enter}Retry-After')
    await user.click(within(dialog).getByRole('button', { name: 'Thêm thẻ' }))

    await waitFor(() => expect(router.state.location.pathname).toBe('/boards/b1'))
    expect(router.state.location.search).toBe('?q=x')
    expect(body).toEqual({
      title: 'Rate limiting',
      labelId: 'l-mongo',
      status: CardStatus.Learning,
      priority: true,
      checklist: ['Token bucket', 'Retry-After'],
    })
  })
})

describe('CardFormDialog — sửa', () => {
  it('[AC-CARD-09] điền sẵn dữ liệu, Lưu → về chi tiết thẻ', async () => {
    let body: CardBody | undefined
    server.use(
      http.get('*/boards/b1', () => HttpResponse.json(testBoard)),
      http.get('*/cards/c1', () => HttpResponse.json(makeCard())),
      http.patch('*/cards/c1', async ({ request }) => {
        body = (await request.json()) as CardBody
        return HttpResponse.json(makeCard({ title: 'Event loop' }))
      }),
    )
    const { user, router } = renderRoute(<CardFormDialog boardId="b1" cardId="c1" />, {
      path: '/boards/:boardId/cards/:cardId/edit',
      url: '/boards/b1/cards/c1/edit',
    })

    const dialog = await screen.findByRole('dialog', { name: 'Sửa thẻ' })
    const title = await within(dialog).findByRole('textbox', { name: /Tiêu đề thẻ/ })
    expect(title).toHaveValue('Event loop & bất đồng bộ')
    expect(within(dialog).getByRole('combobox', { name: 'Nhãn' })).toHaveTextContent('JS / TS')
    expect(within(dialog).getByRole('combobox', { name: 'Danh sách' })).toHaveTextContent('Đang ôn')
    expect(within(dialog).getByRole('checkbox', { name: 'Đánh dấu ưu tiên' })).toBeChecked()
    expect(within(dialog).getByRole('textbox', { name: 'Checklist' })).toHaveValue(
      makeCard().checklist.map((i) => i.text).join('\n'),
    )

    await user.clear(title)
    await user.type(title, 'Event loop')
    await user.click(within(dialog).getByRole('button', { name: 'Lưu' }))

    await waitFor(() => expect(router.state.location.pathname).toBe('/boards/b1/cards/c1'))
    expect(body).toMatchObject({ title: 'Event loop', labelId: 'l-js', status: CardStatus.Learning })
    expect(body?.checklist).toHaveLength(5)
  })
})
