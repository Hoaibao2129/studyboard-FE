import { screen, waitFor } from '@testing-library/react'
import { delay, http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it } from 'vitest'
import { server } from '../../../test/msw/server.ts'
import { renderRoute } from '../../../test/render.tsx'
import { useSessionStore } from '../session.store.ts'
import { LoginCard } from './login-card.tsx'

const user = { _id: 'u1', name: 'Hoài Bảo' }

describe('LoginCard', () => {
  beforeEach(() => useSessionStore.setState({ user: null }))

  it('[AC-AUTH-01] bấm đăng nhập → lưu phiên và chuyển tới /boards', async () => {
    server.use(http.post('*/auth/login', () => HttpResponse.json({ user })))
    const { user: ue, router } = renderRoute(<LoginCard />, { path: '/login' })

    await ue.click(screen.getByRole('button', { name: /Tiếp tục với tên Hoài Bảo/ }))

    await waitFor(() => expect(router.state.location.pathname).toBe('/boards'))
    expect(useSessionStore.getState().user).toEqual(user)
  })

  it('[AC-AUTH-02] đang gửi → nút bị khoá', async () => {
    server.use(
      http.post('*/auth/login', async () => {
        await delay('infinite')
        return HttpResponse.json({ user })
      }),
    )
    const { user: ue } = renderRoute(<LoginCard />, { path: '/login' })
    const button = screen.getByRole('button', { name: /Tiếp tục với tên Hoài Bảo/ })

    await ue.click(button)

    await waitFor(() => expect(button).toBeDisabled())
  })

  it('[AC-AUTH-03] BE lỗi → hiện Alert, vẫn ở /login', async () => {
    server.use(
      http.post('*/auth/login', () =>
        HttpResponse.json(
          { statusCode: 500, code: 'LOGIN_FAILED', message: 'Không đăng nhập được' },
          { status: 500 },
        ),
      ),
    )
    const { user: ue, router } = renderRoute(<LoginCard />, { path: '/login' })

    await ue.click(screen.getByRole('button', { name: /Tiếp tục với tên Hoài Bảo/ }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Không đăng nhập được')
    expect(router.state.location.pathname).toBe('/login')
    expect(useSessionStore.getState().user).toBeNull()
  })
})
