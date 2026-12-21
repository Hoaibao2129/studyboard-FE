import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router'
import { AppProviders } from './app/providers.tsx'
import { router } from './app/router.tsx'

async function enableMocking() {
  if (!import.meta.env.DEV || import.meta.env.VITE_API_MOCK !== 'true') return
  const { network } = await import('virtual:msw')
  const { handlers } = await import('./mocks/handlers.ts')
  network.configure({ handlers })
  await network.enable()
}

await enableMocking()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppProviders>
      <RouterProvider router={router} />
    </AppProviders>
  </StrictMode>,
)
