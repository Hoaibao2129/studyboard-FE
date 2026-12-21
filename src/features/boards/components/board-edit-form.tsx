import { Alert, Box, Button, CircularProgress } from '@mui/material'
import { Link as RouterLink } from 'react-router'
import { ErrorCode } from '../../../enums/error-code.ts'
import { getErrorMessage, isApiError } from '../../../lib/error-messages.ts'
import { ROUTES } from '../../../lib/routes.ts'
import { useBoard } from '../api/boards.queries.ts'
import { BoardForm } from './board-form.tsx'

/** Tải board rồi mở form ở chế độ sửa */
export function BoardEditForm({ boardId }: { boardId: string }) {
  const { data, isPending, error } = useBoard(boardId)

  if (isPending) {
    return (
      <Box sx={{ display: 'grid', placeItems: 'center', py: 6 }}>
        <CircularProgress aria-label="Đang tải board" />
      </Box>
    )
  }
  if (error) {
    return (
      <Alert
        severity="error"
        action={
          <Button component={RouterLink} to={ROUTES.boards} color="inherit" size="small">
            Về danh sách
          </Button>
        }
      >
        {isApiError(error, ErrorCode.NotFound) ? 'Không tìm thấy board' : getErrorMessage(error)}
      </Alert>
    )
  }
  return <BoardForm mode="edit" board={data} />
}
