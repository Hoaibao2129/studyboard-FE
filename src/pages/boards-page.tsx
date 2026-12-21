import { Box, Button, Typography } from '@mui/material'
import { Link as RouterLink, useSearchParams } from 'react-router'
import { AppHeader } from '../components/app-header.tsx'
import { AppLogo } from '../components/app-logo.tsx'
import { SearchField } from '../components/search-field.tsx'
import { AccountMenu } from '../features/auth/components/account-menu.tsx'
import { BoardGrid } from '../features/boards/components/board-grid.tsx'
import { RecentActivity } from '../features/boards/components/recent-activity.tsx'
import { ROUTES } from '../lib/routes.ts'

const sectionTitleSx = { fontSize: 16, fontWeight: 700, color: 'text.secondary' } as const

export function BoardsPage() {
  const [searchParams] = useSearchParams()
  const q = searchParams.get('q') ?? ''

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.paper' }}>
      <AppHeader
        right={
          <>
            <SearchField label="Tìm board" placeholder="Tìm kiếm" sx={{ width: { xs: '100%', sm: 240 }, order: { xs: 10, sm: 0 } }} />
            <AccountMenu />
          </>
        }
      >
        <AppLogo />
        <Button component={RouterLink} to={ROUTES.newBoard} variant="contained" sx={{ minHeight: 32, py: 0 }}>
          Tạo mới
        </Button>
      </AppHeader>

      <Box
        component="main"
        sx={{ width: '100%', maxWidth: 1040, mx: 'auto', px: 3, py: 5, display: 'flex', flexDirection: 'column', gap: 4.5 }}
      >
        <Box component="section" sx={{ display: 'flex', flexDirection: 'column', gap: 1.75 }}>
          <Typography component="h1" sx={sectionTitleSx}>
            Board của bạn
          </Typography>
          <BoardGrid q={q} />
        </Box>
        <Box component="section" sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
          <Typography component="h2" sx={sectionTitleSx}>
            Hoạt động gần đây
          </Typography>
          <RecentActivity />
        </Box>
      </Box>
    </Box>
  )
}
