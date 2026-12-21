import { screen, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it } from 'vitest'
import { server } from '../../../test/msw/server.ts'
import { renderRoute } from '../../../test/render.tsx'
import { useSessionStore } from '../session.store.ts'
import { LoginCard } from './login-card.tsx'
import { RedirectIfAuthed, RequireAuth } from './require-auth.tsx'

const routes = [
  { element: <RedirectIfAuthed />, children: [{ path: '/login', element: <LoginCard /> }] },
  { element: <RequireAuth />, children: [{ path: '/boards', element: <h1>Board của bạn</h1> }] },
]

describe('RequireAuth / RedirectIfAuthed', () => {
  beforeEach(() => useSessionStore.setState({ user: null }))

  it('[AC-AUTH-04] chưa đăng nhập mở /boards → thấy đăng nhập, đăng nhập xong quay lại /boards', async () => {
    server.use(http.post('*/auth/login', () => HttpResponse.json({ user: { _id: 'u1', name: 'Hoài Bảo' } })))
    const { user, router } = renderRoute(<p>root</p>, { path: '/', url: '/boards', routes })

    const button = await screen.findByRole('button', { name: /Tiếp tục với tên/ })
    expect(router.state.location.pathname).toBe('/login')

    await user.click(button)

    expect(await screen.findByRole('heading', { name: 'Board của bạn' })).toBeInTheDocument()
    await waitFor(() => expect(router.state.location.pathname).toBe('/boards'))
  })

  it('[AC-AUTH-05] đã đăng nhập mở /login → về /boards', async () => {
    useSessionStore.setState({ user: { _id: 'u1', name: 'Hoài Bảo' } })
    const { router } = renderRoute(<p>root</p>, { path: '/', url: '/login', routes })

    expect(await screen.findByRole('heading', { name: 'Board của bạn' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/boards')
  })
})
