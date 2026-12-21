import { useState } from 'react'
import { Alert, Box, Button, Menu, MenuItem, Typography } from '@mui/material'
import { Link as RouterLink, useNavigate, useSearchParams } from 'react-router'
import { ConfirmDialog } from '../../../components/confirm-dialog.tsx'
import { getErrorMessage } from '../../../lib/error-messages.ts'
import { ROUTES } from '../../../lib/routes.ts'
import { useDeleteCard, useUpdateCard } from '../api/boards.queries.ts'
import { CARD_STATUS_LABEL, CARD_STATUS_ORDER, CONFIDENCE_LABEL, CONFIDENCE_ORDER } from '../enums.ts'
import type { Card } from '../types.ts'
import { filterSearch } from '../utils/board-search.ts'

const groupLabelSx = { fontSize: 12, fontWeight: 600, color: 'text.secondary' } as const
const actionSx = {
  minHeight: 32,
  justifyContent: 'flex-start',
  px: 1.5,
  fontWeight: 400,
  bgcolor: 'surface.dark',
  color: 'text.primary',
  '&:hover': { bgcolor: 'surface.hover' },
} as const

export function CardActions({ card }: { card: Card }) {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const update = useUpdateCard(card)
  const remove = useDeleteCard(card)
  const [confidenceAnchor, setConfidenceAnchor] = useState<HTMLElement | null>(null)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const search = filterSearch(searchParams)

  const handleDelete = () =>
    remove.mutate(undefined, {
      onSuccess: () => {
        setConfirmOpen(false)
        navigate({ pathname: ROUTES.boardDetail(card.boardId), search })
      },
    })

  return (
    <Box component="aside" sx={{ flex: '1 1 168px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 1 }}>
      <Typography component="h2" sx={groupLabelSx}>
        Chuyển đến
      </Typography>
      {CARD_STATUS_ORDER.map((status) => {
        const current = card.status === status
        return (
          <Button
            key={status}
            aria-pressed={current}
            disabled={update.isPending}
            onClick={() => !current && update.mutate({ status })}
            sx={current ? { ...actionSx, bgcolor: 'primary.main', color: 'common.white', fontWeight: 600, '&:hover': { bgcolor: 'primary.dark' } } : actionSx}
          >
            {CARD_STATUS_LABEL[status]}
          </Button>
        )
      })}

      <Typography component="h2" sx={{ ...groupLabelSx, mt: 1.5 }}>
        Thao tác
      </Typography>
      <Button component={RouterLink} to={{ pathname: ROUTES.editCard(card.boardId, card._id), search }} sx={actionSx}>
        Sửa thẻ
      </Button>
      <Button aria-haspopup="menu" onClick={(e) => setConfidenceAnchor(e.currentTarget)} sx={actionSx}>
        Đặt mức tự tin
      </Button>
      <Button onClick={() => setConfirmOpen(true)} sx={{ ...actionSx, color: 'error.dark' }}>
        Xóa thẻ
      </Button>
      {update.isError && <Alert severity="error">{getErrorMessage(update.error)}</Alert>}

      <Menu anchorEl={confidenceAnchor} open={confidenceAnchor !== null} onClose={() => setConfidenceAnchor(null)}>
        {CONFIDENCE_ORDER.map((level) => (
          <MenuItem
            key={level}
            selected={card.confidence === level}
            onClick={() => {
              setConfidenceAnchor(null)
              update.mutate({ confidence: level })
            }}
          >
            {level}/5 · {CONFIDENCE_LABEL[level]}
          </MenuItem>
        ))}
      </Menu>

      <ConfirmDialog
        open={confirmOpen}
        title="Xóa thẻ?"
        message={
          remove.isError
            ? getErrorMessage(remove.error)
            : `Thẻ “${card.title}” cùng checklist và ghi chú sẽ bị xóa vĩnh viễn.`
        }
        confirmLabel="Xóa thẻ"
        destructive
        loading={remove.isPending}
        onConfirm={handleDelete}
        onClose={() => setConfirmOpen(false)}
      />
    </Box>
  )
}
