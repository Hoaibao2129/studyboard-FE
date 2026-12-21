import type { ReactNode } from 'react'
import { useEffect } from 'react'
import { CssBaseline, ThemeProvider } from '@mui/material'
import { QueryClientProvider } from '@tanstack/react-query'
import { useSessionStore } from '../features/auth/session.store.ts'
import { queryClient, setUnauthorizedHandler } from '../lib/query-client.ts'
import { theme } from './theme.ts'

export function AppProviders({ children }: { children: ReactNode }) {
  // BE trả UNAUTHORIZED → xoá phiên + cache; RequireAuth tự đưa về /login
  useEffect(() => {
    setUnauthorizedHandler(() => {
      useSessionStore.getState().signOut()
      queryClient.clear()
    })
    return () => setUnauthorizedHandler(null)
  }, [])

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </QueryClientProvider>
  )
}
