import { Box, Typography } from '@mui/material'

interface AppLogoProps {
  size?: 'small' | 'large'
}

export function AppLogo({ size = 'small' }: AppLogoProps) {
  const icon = size === 'large' ? 34 : 24
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: size === 'large' ? 1.25 : 1 }}>
      <svg width={icon} height={icon} viewBox="0 0 34 34" aria-hidden="true">
        <rect width="34" height="34" rx="7" fill="#1f5fa8" />
        <rect x="7" y="7" width="8" height="18" rx="2" fill="#fff" />
        <rect x="19" y="7" width="8" height="11" rx="2" fill="#fff" />
      </svg>
      <Typography
        component="span"
        sx={{
          fontWeight: 700,
          fontSize: size === 'large' ? 26 : 17,
          color: size === 'large' ? 'text.primary' : 'inherit',
        }}
      >
        Bảng ôn tập
      </Typography>
    </Box>
  )
}
