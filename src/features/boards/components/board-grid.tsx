import { Alert, Box, Skeleton, Typography } from '@mui/material'
import { Link as RouterLink } from 'react-router'
import { getErrorMessage } from '../../../lib/error-messages.ts'
import { ROUTES } from '../../../lib/routes.ts'
import { useBoards } from '../api/boards.queries.ts'
import { BoardTile, TILE_HEIGHT } from './board-tile.tsx'

const gridSx = {
  display: 'grid',
  gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', md: 'repeat(4, minmax(0, 1fr))' },
  gap: 2,
} as const

function CreateTile() {
  return (
    <Box
      component={RouterLink}
      to={ROUTES.newBoard}
      sx={{
        height: TILE_HEIGHT,
        borderRadius: 1.5,
        bgcolor: 'surface.main',
        color: 'text.secondary',
        textDecoration: 'none',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: 14,
        '&:hover': { bgcolor: 'surface.dark' },
      }}
    >
      Tạo board mới
    </Box>
  )
}

export function BoardGrid({ q }: { q: string }) {
  const { data, isPending, error } = useBoards(q)

  if (isPending) {
    return (
      <Box sx={gridSx} aria-busy="true" aria-label="Đang tải board">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} variant="rounded" height={TILE_HEIGHT} />
        ))}
      </Box>
    )
  }
  if (error) return <Alert severity="error">{getErrorMessage(error)}</Alert>

  return (
    <>
      {data.length === 0 && (
        <Typography sx={{ fontSize: 14, color: 'text.secondary' }}>
          {q ? `Không có board nào khớp "${q}".` : 'Bạn chưa có board nào. Tạo board đầu tiên để bắt đầu ôn tập.'}
        </Typography>
      )}
      <Box sx={gridSx}>
        {data.map((board) => (
          <BoardTile key={board._id} board={board} />
        ))}
        <CreateTile />
      </Box>
    </>
  )
}
