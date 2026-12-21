import { Button } from '@mui/material'
import { Link as RouterLink } from 'react-router'

interface BackLinkProps {
  to: string
  children: string
  /** light: nền xám trên header trắng · dark: trong suốt trên nền màu */
  variant?: 'light' | 'dark'
}

export function BackLink({ to, children, variant = 'light' }: BackLinkProps) {
  const dark = variant === 'dark'
  return (
    <Button
      component={RouterLink}
      to={to}
      startIcon={
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
          <path d="M10 3 5 8l5 5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      }
      sx={{
        minHeight: 32,
        py: 0,
        px: 1.25,
        bgcolor: dark ? 'rgba(255,255,255,.2)' : 'surface.main',
        color: dark ? 'common.white' : 'text.primary',
        '&:hover': { bgcolor: dark ? 'rgba(255,255,255,.3)' : 'surface.dark' },
      }}
    >
      {children}
    </Button>
  )
}
