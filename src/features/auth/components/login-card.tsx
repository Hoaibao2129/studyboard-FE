import { Alert, Box, Button, Paper, Typography } from '@mui/material'
import { useLocation, useNavigate } from 'react-router'
import { getErrorMessage } from '../../../lib/error-messages.ts'
import { ROUTES } from '../../../lib/routes.ts'
import { getInitials } from '../../../utils/initials.ts'
import { useLogin } from '../api/auth.queries.ts'
import { LOGIN_DISPLAY_NAME } from '../constants.ts'

interface FromState {
  from?: string
}

export function LoginCard() {
  const login = useLogin()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as FromState | null)?.from ?? ROUTES.boards

  const handleLogin = () =>
    login.mutate(undefined, { onSuccess: () => navigate(from, { replace: true }) })

  return (
    <Paper
      elevation={0}
      sx={{
        width: '100%',
        maxWidth: 400,
        borderRadius: 2,
        boxShadow: '0 1px 3px rgba(9,30,66,.25)',
        px: { xs: 3, sm: 4.5 },
        py: 4,
        display: 'flex',
        flexDirection: 'column',
        gap: 2,
      }}
    >
      <Typography
        component="h1"
        sx={{ fontSize: 18, fontWeight: 600, textAlign: 'center', color: 'text.secondary' }}
      >
        Đăng nhập để tiếp tục
      </Typography>
      {login.isError && <Alert severity="error">{getErrorMessage(login.error)}</Alert>}
      <Button
        variant="contained"
        size="large"
        onClick={handleLogin}
        loading={login.isPending}
        sx={{ minHeight: 44, fontSize: 15 }}
        startIcon={
          <Box
            component="span"
            aria-hidden="true"
            sx={{
              width: 22,
              height: 22,
              borderRadius: '50%',
              bgcolor: 'common.white',
              color: 'primary.main',
              fontSize: 12,
              fontWeight: 700,
              display: 'grid',
              placeItems: 'center',
            }}
          >
            {getInitials(LOGIN_DISPLAY_NAME).slice(-1)}
          </Box>
        }
      >
        Tiếp tục với tên {LOGIN_DISPLAY_NAME}
      </Button>
      <Typography sx={{ mt: 0.5, fontSize: 13, lineHeight: 1.5, color: 'neutral.muted', textAlign: 'center' }}>
        Không cần mật khẩu. App dùng tài khoản Claude bạn đang đăng nhập, tiến độ lưu theo tài khoản đó.
      </Typography>
    </Paper>
  )
}
