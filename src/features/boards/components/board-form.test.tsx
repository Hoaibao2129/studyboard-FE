import { screen, waitFor, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { describe, expect, it, vi } from 'vitest'
import { server } from '../../../test/msw/server.ts'
import { renderRoute } from '../../../test/render.tsx'
import { BoardColor, LabelColor } from '../enums.ts'
import type { Board, CreateBoardBody } from '../types.ts'
import { BoardEditForm } from './board-edit-form.tsx'
import { BoardForm } from './board-form.tsx'

const board: Board = {
  _id: 'b1',
  title: 'System Design',
  description: '',
  color: BoardColor.Green,
  labels: [{ _id: 'l1', name: 'Lý thuyết', color: LabelColor.Blue }],
  progress: { done: 0, total: 0 },
  createdAt: '2026-12-01T00:00:00Z',
  updatedAt: '2026-12-01T00:00:00Z',
}

describe('BoardForm — tạo', () => {
  it('[AC-BRD-06] tên trống → "Bắt buộc", không gọi BE', async () => {
    const spy = vi.fn()
    server.use(http.post('*/boards', () => { spy(); return HttpResponse.json(board) }))
    const { user } = renderRoute(<BoardForm mode="create" />, { path: '/boards/new' })

    await user.click(screen.getByRole('button', { name: 'Tạo board' }))

    expect(await screen.findByText('Bắt buộc')).toBeInTheDocument()
    expect(spy).not.toHaveBeenCalled()
  })

  it('[AC-BRD-07] nhập tên, chọn màu, thêm nhãn → tạo → sang trang board mới', async () => {
    let body: CreateBoardBody | undefined
    server.use(
      http.post('*/boards', async ({ request }) => {
        body = (await request.json()) as CreateBoardBody
        return HttpResponse.json({ ...board, _id: 'new1' }, { status: 201 })
      }),
    )
    const { user, router } = renderRoute(<BoardForm mode="create" />, { path: '/boards/new' })

    await user.type(screen.getByRole('textbox', { name: /Tên board/ }), 'System Design')
    await user.click(screen.getByRole('button', { name: 'Xanh lá' }))
    await user.click(screen.getByRole('button', { name: '+ Thêm nhãn' }))
    await user.type(screen.getByRole('textbox', { name: 'Nhãn 1' }), 'Lý thuyết')
    await user.click(screen.getByRole('radio', { name: /Sao chép lộ trình Backend/ }))
    await user.click(screen.getByRole('button', { name: 'Tạo board' }))

    await waitFor(() => expect(router.state.location.pathname).toBe('/boards/new1'))
    expect(body).toEqual({
      title: 'System Design',
      description: '',
      color: BoardColor.Green,
      labels: [{ name: 'Lý thuyết', color: LabelColor.Red }],
      template: 'backend_roadmap',
    })
  })

  it('[AC-BRD-08] xem trước đổi theo tên và màu', async () => {
    const { user } = renderRoute(<BoardForm mode="create" />, { path: '/boards/new' })
    const preview = screen.getByRole('complementary', { name: 'Xem trước' })

    await user.type(screen.getByRole('textbox', { name: /Tên board/ }), 'Kafka')
    await user.click(screen.getByRole('button', { name: 'Hồng' }))

    expect(within(preview).getByText('Kafka')).toBeInTheDocument()
    expect(preview.querySelector('[data-color]')).toHaveAttribute('data-color', BoardColor.Pink)
    expect(screen.getByRole('button', { name: 'Hồng' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('[AC-BRD-09] BE trả VALIDATION_FAILED theo field → lỗi dưới đúng ô', async () => {
    server.use(
      http.post('*/boards', () =>
        HttpResponse.json(
          {
            statusCode: 400,
            code: 'VALIDATION_FAILED',
            message: 'invalid',
            details: [{ field: 'title', message: 'Tên board đã tồn tại' }],
          },
          { status: 400 },
        ),
      ),
    )
    const { user } = renderRoute(<BoardForm mode="create" />, { path: '/boards/new' })

    await user.type(screen.getByRole('textbox', { name: /Tên board/ }), 'Trùng')
    await user.click(screen.getByRole('button', { name: 'Tạo board' }))

    expect(await screen.findByText('Tên board đã tồn tại')).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: /Tên board/ })).toHaveAttribute('aria-invalid', 'true')
  })
})

describe('BoardEditForm — sửa', () => {
  it('[AC-BRD-10] điền sẵn dữ liệu, Lưu → về trang board', async () => {
    let patched: unknown
    server.use(
      http.get('*/boards/b1', () => HttpResponse.json(board)),
      http.patch('*/boards/b1', async ({ request }) => {
        patched = await request.json()
        return HttpResponse.json({ ...board, title: 'System Design 2' })
      }),
    )
    const { user, router } = renderRoute(<BoardEditForm boardId="b1" />, { path: '/boards/b1/edit' })

    const title = await screen.findByRole('textbox', { name: /Tên board/ })
    expect(title).toHaveValue('System Design')
    expect(screen.getByRole('textbox', { name: 'Nhãn 1' })).toHaveValue('Lý thuyết')
    expect(screen.getByRole('button', { name: 'Xanh lá' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.queryByText('Bắt đầu từ')).not.toBeInTheDocument()

    await user.type(title, ' 2')
    await user.click(screen.getByRole('button', { name: 'Lưu' }))

    await waitFor(() => expect(router.state.location.pathname).toBe('/boards/b1'))
    expect(patched).toMatchObject({ title: 'System Design 2', labels: [{ _id: 'l1', name: 'Lý thuyết' }] })
  })
})
