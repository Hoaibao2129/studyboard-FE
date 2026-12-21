import type { ReactNode } from 'react'
import { Box } from '@mui/material'

interface AppHeaderProps {
  /** light: nền trắng (trang danh sách) · dark: nền tối trong suốt (trên nền màu board) */
  variant?: 'light' | 'dark'
  children?: ReactNode
  right?: ReactNode
}

export function AppHeader({ variant = 'light', children, right }: AppHeaderProps) {
  const dark = variant === 'dark'
  return (
    <Box
      component="header"
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
        px: 2,
        py: 1,
        flexWrap: 'wrap',
        bgcolor: dark ? 'rgba(0,0,0,.28)' : 'background.paper',
        color: dark ? 'common.white' : 'text.secondary',
        borderBottom: dark ? 0 : 1,
        borderColor: 'divider',
      }}
    >
      {children}
      <Box sx={{ flex: 1 }} />
      {right}
    </Box>
  )
}
