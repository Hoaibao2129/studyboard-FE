import { Box, Typography } from '@mui/material'
import { AppLogo } from '../components/app-logo.tsx'
import { LoginCard } from '../features/auth/components/login-card.tsx'

export function LoginPage() {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        bgcolor: 'background.default',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        px: 2,
        py: 6,
        gap: 3.5,
      }}
    >
      <AppLogo size="large" />
      <LoginCard />
      <Typography sx={{ fontSize: 13, color: 'neutral.muted', textAlign: 'center' }}>
        Theo dõi việc ôn tập theo thẻ, checklist và ghi chú
      </Typography>
    </Box>
  )
}
