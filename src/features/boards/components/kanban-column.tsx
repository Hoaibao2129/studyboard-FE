import type { ReactNode } from 'react'
import { Box, Typography } from '@mui/material'
import { Link as RouterLink, useSearchParams } from 'react-router'
import { ROUTES } from '../../../lib/routes.ts'
import { BoardSearchParam, CARD_STATUS_LABEL } from '../enums.ts'
import type { CardStatus } from '../enums.ts'
import { filterSearch } from '../utils/board-search.ts'

interface KanbanColumnProps {
  boardId: string
  status: CardStatus
  count?: number
  children: ReactNode
}

export function KanbanColumn({ boardId, status, count, children }: KanbanColumnProps) {
  const [searchParams] = useSearchParams()
  const name = CARD_STATUS_LABEL[status]
  return (
    <Box
      component="section"
      aria-label={name}
      sx={{
        flex: '0 0 272px',
        bgcolor: 'surface.main',
        borderRadius: 3,
        p: 1,
        display: 'flex',
        flexDirection: 'column',
        gap: 1,
        maxHeight: '100%',
      }}
    >
      <Typography
        component="h2"
        sx={{ px: 1, pt: 0.75, pb: 0.25, fontSize: 14, fontWeight: 600, display: 'flex', justifyContent: 'space-between' }}
      >
        {name}
        {count !== undefined && (
          <Box component="span" sx={{ color: 'text.disabled', fontWeight: 400 }}>
            {count}
          </Box>
        )}
      </Typography>
      {children}
      <Box
        component={RouterLink}
        to={{
          pathname: ROUTES.newCard(boardId),
          search: filterSearch(searchParams, { [BoardSearchParam.Status]: status }),
        }}
        aria-label={`Thêm thẻ vào ${name}`}
        sx={{
          px: 1,
          py: 0.75,
          borderRadius: 1.5,
          color: 'text.secondary',
          fontSize: 14,
          textDecoration: 'none',
          '&:hover': { bgcolor: 'surface.dark' },
        }}
      >
        + Thêm thẻ
      </Box>
    </Box>
  )
}
