import { Box, Typography } from '@mui/material'
import { Link as RouterLink } from 'react-router'
import { ROUTES } from '../../../lib/routes.ts'
import { BOARD_COLOR_HEX } from '../enums.ts'
import type { BoardSummary } from '../types.ts'

export const TILE_HEIGHT = 112

export function BoardTile({ board }: { board: BoardSummary }) {
  return (
    <Box
      component={RouterLink}
      to={ROUTES.boardDetail(board._id)}
      sx={{
        height: TILE_HEIGHT,
        borderRadius: 1.5,
        bgcolor: BOARD_COLOR_HEX[board.color],
        color: 'common.white',
        textDecoration: 'none',
        px: 1.5,
        py: 1.25,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        '&:hover': { filter: 'brightness(0.92)' },
      }}
    >
      <Typography component="span" sx={{ fontWeight: 700, fontSize: 16, lineHeight: 1.25 }}>
        {board.title}
      </Typography>
      <Typography component="span" sx={{ fontSize: 12, opacity: 0.9 }}>
        {board.cardCount} thẻ · {board.masteredPercent}% đã nắm
      </Typography>
    </Box>
  )
}
