import { Box, Typography } from '@mui/material'
import { useParams } from 'react-router'
import { AppHeader } from '../components/app-header.tsx'
import { BackLink } from '../components/back-link.tsx'
import { AccountMenu } from '../features/auth/components/account-menu.tsx'
import { BoardEditForm } from '../features/boards/components/board-edit-form.tsx'
import { BoardForm } from '../features/boards/components/board-form.tsx'
import { ROUTES } from '../lib/routes.ts'

/** /boards/new (tạo) · /boards/:boardId/edit (sửa) */
export function BoardFormPage() {
  const { boardId } = useParams()

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.paper' }}>
      <AppHeader right={<AccountMenu />}>
        {boardId ? (
          <BackLink to={ROUTES.boardDetail(boardId)}>Về board</BackLink>
        ) : (
          <BackLink to={ROUTES.boards}>Board của bạn</BackLink>
        )}
        <Typography component="span" sx={{ fontSize: 14, color: 'neutral.muted' }}>
          / {boardId ? 'Sửa board' : 'Tạo board mới'}
        </Typography>
      </AppHeader>
      <Box component="main" sx={{ width: '100%', maxWidth: 960, mx: 'auto', px: 3, py: 4.5 }}>
        {boardId ? <BoardEditForm boardId={boardId} /> : <BoardForm mode="create" />}
      </Box>
    </Box>
  )
}
