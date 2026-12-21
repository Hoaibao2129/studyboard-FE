import { Box, Button, Typography } from '@mui/material'
import { Link as RouterLink } from 'react-router'
import { SearchField } from '../../../components/search-field.tsx'
import { ROUTES } from '../../../lib/routes.ts'
import { BoardSearchParam } from '../enums.ts'
import type { Board } from '../types.ts'
import { percent } from '../utils/progress.ts'
import { CardFilterButton } from './card-filter-button.tsx'

const translucentSx = { minHeight: 32, py: 0, bgcolor: 'rgba(255,255,255,.2)', color: 'common.white' } as const

export function BoardToolbar({ board }: { board: Board }) {
  const { done, total } = board.progress
  return (
    <Box
      sx={{ display: 'flex', alignItems: 'center', gap: 1.5, px: 2, py: 1.5, bgcolor: 'rgba(0,0,0,.14)', color: 'common.white', flexWrap: 'wrap' }}
    >
      <Typography component="h1" sx={{ fontSize: 18, fontWeight: 700 }}>
        {board.title}
      </Typography>
      <Box component="span" sx={{ fontSize: 13, px: 1, py: '3px', borderRadius: 1, bgcolor: 'rgba(255,255,255,.2)' }}>
        {percent(done, total)}% · {done}/{total} mục đã nắm
      </Box>
      <Box sx={{ flex: 1 }} />
      <SearchField param={BoardSearchParam.Query} label="Tìm thẻ" placeholder="Tìm thẻ" sx={{ width: 180, border: 0 }} />
      <CardFilterButton labels={board.labels} />
      <Button component={RouterLink} to={ROUTES.editBoard(board._id)} sx={translucentSx}>
        Sửa board
      </Button>
    </Box>
  )
}
