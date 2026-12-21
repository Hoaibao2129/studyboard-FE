import type { ReactElement } from 'react'
import { ThemeProvider } from '@mui/material'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { RouteObject } from 'react-router'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { theme } from '../app/theme.ts'

interface RenderRouteOptions {
  /** pattern route của element, vd `/boards/:boardId` */
  path?: string
  /** URL ban đầu, vd `/boards/b1?q=x` */
  url?: string
  /** route phụ (đích điều hướng, route con…) */
  routes?: RouteObject[]
  /** route con của element (khi element có <Outlet />) */
  children?: RouteObject[]
}

export function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
}

/** Render element trong router bộ nhớ + QueryClient mới + theme. Trả về `router` để kiểm tra điều hướng. */
export function renderRoute(element: ReactElement, options: RenderRouteOptions = {}) {
  const { path = '/', url = path, routes = [], children } = options
  const router = createMemoryRouter(
    [{ path, element, children }, ...routes, { path: '*', element: <p>Trang khác</p> }],
    { initialEntries: [url] },
  )
  const queryClient = createTestQueryClient()
  const user = userEvent.setup()
  const result = render(
    <QueryClientProvider client={queryClient}>
      <ThemeProvider theme={theme}>
        <RouterProvider router={router} />
      </ThemeProvider>
    </QueryClientProvider>,
  )
  return { ...result, router, queryClient, user }
}
