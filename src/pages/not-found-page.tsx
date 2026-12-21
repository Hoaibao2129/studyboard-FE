import { Box, Button, Typography } from '@mui/material'
import { Link as RouterLink } from 'react-router'
import { ROUTES } from '../lib/routes.ts'

export function NotFoundPage() {
  return (
    <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center', bgcolor: 'background.default', p: 3 }}>
      <Box sx={{ textAlign: 'center' }}>
        <Typography component="h1" sx={{ fontSize: 24, fontWeight: 700, mb: 2 }}>
          Không tìm thấy trang
        </Typography>
        <Button component={RouterLink} to={ROUTES.boards} variant="contained">
          Về danh sách board
        </Button>
      </Box>
    </Box>
  )
}
