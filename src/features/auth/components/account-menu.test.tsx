import { screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { renderRoute } from '../../../test/render.tsx'
import { useSessionStore } from '../session.store.ts'
import { AccountMenu } from './account-menu.tsx'

describe('AccountMenu', () => {
  beforeEach(() => useSessionStore.setState({ user: { _id: 'u1', name: 'Hoài Bảo' } }))

  it('[AC-AUTH-06] hiện "HB"; Đăng xuất → xoá phiên, về /login', async () => {
    const { user, router } = renderRoute(<AccountMenu />, { path: '/boards' })

    const avatar = screen.getByRole('button', { name: 'Tài khoản Hoài Bảo' })
    expect(avatar).toHaveTextContent('HB')

    await user.click(avatar)
    await user.click(await screen.findByRole('menuitem', { name: 'Đăng xuất' }))

    await waitFor(() => expect(router.state.location.pathname).toBe('/login'))
    expect(useSessionStore.getState().user).toBeNull()
  })
})
