import type { ReactNode } from 'react'
import { Alert, Box, Button, Skeleton } from '@mui/material'
import { Link as RouterLink } from 'react-router'
import { ErrorCode } from '../../../enums/error-code.ts'
import { getErrorMessage, isApiError } from '../../../lib/error-messages.ts'
import { ROUTES } from '../../../lib/routes.ts'
import { useBoard } from '../api/boards.queries.ts'
import { BOARD_COLOR_HEX } from '../enums.ts'
import { BoardToolbar } from './board-toolbar.tsx'
import { KanbanBoard } from './kanban-board.tsx'

const NEUTRAL_BG = 'text.disabled'

/** SCR-04: nền màu board + header (do page truyền vào) + toolbar + kanban */
export function BoardView({ boardId, header }: { boardId: string; header: ReactNode }) {
  const { data: board, isPending, error } = useBoard(boardId)

  return (
    <Box
      sx={{
        minHeight: '100vh',
        bgcolor: board ? BOARD_COLOR_HEX[board.color] : NEUTRAL_BG,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {header}
      {isPending && (
        <Box sx={{ px: 2, py: 1.5 }} aria-busy="true" aria-label="Đang tải board">
          <Skeleton variant="rounded" width={320} height={32} />
        </Box>
      )}
      {error && (
        <Box sx={{ p: 3 }}>
          <Alert
            severity="error"
            action={
              <Button component={RouterLink} to={ROUTES.boards} color="inherit" size="small">
                Về danh sách board
              </Button>
            }
          >
            {isApiError(error, ErrorCode.NotFound) ? 'Không tìm thấy board' : getErrorMessage(error)}
          </Alert>
        </Box>
      )}
      {board && (
        <>
          <BoardToolbar board={board} />
          <KanbanBoard boardId={board._id} labels={board.labels} />
        </>
      )}
    </Box>
  )
}
