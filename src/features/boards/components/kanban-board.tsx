import { Alert, Box, Skeleton } from '@mui/material'
import { useSearchParams } from 'react-router'
import { getErrorMessage } from '../../../lib/error-messages.ts'
import { useBoardCards } from '../api/boards.queries.ts'
import { CARD_STATUS_ORDER } from '../enums.ts'
import type { Label } from '../types.ts'
import { readCardFilter } from '../utils/board-search.ts'
import { CardTile } from './card-tile.tsx'
import { KanbanColumn } from './kanban-column.tsx'

const rowSx = { flex: 1, overflowX: 'auto', px: 2, pt: 1.5, pb: 3, display: 'flex', gap: 1.5, alignItems: 'flex-start' } as const

export function KanbanBoard({ boardId, labels }: { boardId: string; labels: Label[] }) {
  const [searchParams] = useSearchParams()
  const filter = readCardFilter(searchParams)
  const { data, isPending, error } = useBoardCards(boardId, filter)
  const labelById = new Map(labels.map((l) => [l._id, l]))
  const filtering = Boolean(filter.q || filter.label || filter.priority)

  return (
    <>
      {error && (
        <Alert severity="error" sx={{ mx: 2, mt: 1.5 }}>
          {getErrorMessage(error)}
        </Alert>
      )}
      {data && data.length === 0 && filtering && (
        <Alert severity="info" sx={{ mx: 2, mt: 1.5 }}>
          Không có thẻ nào khớp bộ lọc.
        </Alert>
      )}
      <Box component="main" sx={rowSx} aria-busy={isPending}>
        {CARD_STATUS_ORDER.map((status) => {
          const cards = data?.filter((c) => c.status === status) ?? []
          return (
            <KanbanColumn key={status} boardId={boardId} status={status} count={data ? cards.length : undefined}>
              {isPending &&
                Array.from({ length: 2 }, (_, i) => <Skeleton key={i} variant="rounded" height={72} sx={{ borderRadius: 2 }} />)}
              {cards.map((card) => (
                <CardTile key={card._id} card={card} label={card.labelId ? labelById.get(card.labelId) : undefined} />
              ))}
            </KanbanColumn>
          )
        })}
      </Box>
    </>
  )
}
