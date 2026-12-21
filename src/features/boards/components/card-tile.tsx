import { Box } from '@mui/material'
import { Link as RouterLink, useSearchParams } from 'react-router'
import { ROUTES } from '../../../lib/routes.ts'
import type { Card, Label } from '../types.ts'
import { filterSearch } from '../utils/board-search.ts'
import { checklistProgress } from '../utils/progress.ts'
import { LabelChip } from './label-chip.tsx'

export function CardTile({ card, label }: { card: Card; label?: Label }) {
  const [searchParams] = useSearchParams()
  const { done, total } = checklistProgress(card.checklist)
  const complete = total > 0 && done === total

  return (
    <Box
      component={RouterLink}
      to={{ pathname: ROUTES.cardDetail(card.boardId, card._id), search: filterSearch(searchParams) }}
      sx={{
        bgcolor: 'background.paper',
        borderRadius: 2,
        boxShadow: '0 1px 1px #091e4240',
        px: 1.25,
        py: 1,
        textDecoration: 'none',
        display: 'flex',
        flexDirection: 'column',
        gap: 0.75,
        '&:hover': { boxShadow: '0 0 0 2px #0c66e4' },
      }}
    >
      {label && <LabelChip label={label} />}
      <Box component="span" sx={{ fontSize: 14, lineHeight: 1.35, color: 'text.primary' }}>
        {card.title}
      </Box>
      <Box component="span" sx={{ display: 'flex', gap: 1, alignItems: 'center', fontSize: 12, color: 'text.secondary' }}>
        {card.priority && (
          <Box component="span" sx={{ color: 'warning.main', fontWeight: 700 }}>
            Ưu tiên
          </Box>
        )}
        {total > 0 && (
          <Box
            component="span"
            aria-label={`Checklist ${done}/${total}`}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: '3px',
              px: 0.5,
              py: '1px',
              borderRadius: '3px',
              ...(complete && { bgcolor: 'success.main', color: 'common.white' }),
            }}
          >
            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
              <rect x="1" y="1" width="10" height="10" rx="2" fill="none" stroke="currentColor" strokeWidth="1.4" />
              <path d="m3.5 6 1.8 1.8L8.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
            </svg>
            {done}/{total}
          </Box>
        )}
        {card.note.trim() && (
          <Box component="span" sx={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
              <path d="M2 2.5h8M2 5.5h8M2 8.5h5" stroke="currentColor" strokeWidth="1.4" fill="none" />
            </svg>
            Ghi chú
          </Box>
        )}
      </Box>
    </Box>
  )
}
