import type { ReactNode } from 'react'
import { Alert, Box, CircularProgress, Typography } from '@mui/material'
import { useNavigate, useSearchParams } from 'react-router'
import { ErrorCode } from '../../../enums/error-code.ts'
import { getErrorMessage, isApiError } from '../../../lib/error-messages.ts'
import { ROUTES } from '../../../lib/routes.ts'
import { useBoard, useCard } from '../api/boards.queries.ts'
import { CARD_STATUS_LABEL, CONFIDENCE_LABEL } from '../enums.ts'
import type { Card, Label } from '../types.ts'
import { filterSearch } from '../utils/board-search.ts'
import { formatUpdatedAt } from '../utils/format-time.ts'
import { CardActions } from './card-actions.tsx'
import { CardDialogFrame } from './card-dialog-frame.tsx'
import { CardNote } from './card-note.tsx'
import { ChecklistSection } from './checklist-section.tsx'
import { LabelChip } from './label-chip.tsx'

const TITLE_ID = 'card-detail-title'
const metaLabelSx = { fontSize: 12, fontWeight: 600, color: 'text.secondary' } as const
const pillSx = { fontSize: 13, fontWeight: 600, px: 1.25, py: 0.5, borderRadius: '3px', alignSelf: 'flex-start' } as const

function Meta({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
      <Typography component="span" sx={metaLabelSx}>
        {title}
      </Typography>
      {children}
    </Box>
  )
}

function CardDetailBody({ card, label }: { card: Card; label?: Label }) {
  return (
    <>
      <Box sx={{ px: 3, pt: 1, pb: 0.5, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
        <Typography id={TITLE_ID} component="h1" sx={{ fontSize: 20, fontWeight: 600 }}>
          {card.title}
        </Typography>
        <Typography component="span" sx={{ fontSize: 14, color: 'text.secondary' }}>
          trong danh sách <u>{CARD_STATUS_LABEL[card.status]}</u> · cập nhật {formatUpdatedAt(card.updatedAt)}
        </Typography>
      </Box>
      <Box sx={{ display: 'flex', gap: 3, px: 3, pt: 2, pb: 3, flexWrap: 'wrap', alignItems: 'flex-start' }}>
        <Box sx={{ flex: '999 1 420px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2.75 }}>
          <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
            <Meta title="Nhãn">
              {label ? <LabelChip label={label} size="medium" /> : <Box sx={{ ...pillSx, bgcolor: 'surface.dark' }}>Không có</Box>}
            </Meta>
            <Meta title="Ưu tiên">
              <Box sx={{ ...pillSx, ...(card.priority ? { bgcolor: 'priority.main', color: 'priority.contrastText' } : { bgcolor: 'surface.dark' }) }}>
                {card.priority ? 'Cao' : 'Thường'}
              </Box>
            </Meta>
            <Meta title="Mức tự tin">
              <Box sx={{ ...pillSx, bgcolor: 'surface.dark' }}>
                {card.confidence ? `${card.confidence}/5 · ${CONFIDENCE_LABEL[card.confidence]}` : 'Chưa đặt'}
              </Box>
            </Meta>
          </Box>
          <ChecklistSection card={card} />
          <CardNote key={card._id} card={card} />
        </Box>
        <CardActions card={card} />
      </Box>
    </>
  )
}

export function CardDetailDialog({ boardId, cardId }: { boardId: string; cardId: string }) {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { data: card, isPending, error } = useCard(cardId)
  const { data: board } = useBoard(boardId)
  const close = () => navigate({ pathname: ROUTES.boardDetail(boardId), search: filterSearch(searchParams) })
  const label = card?.labelId ? board?.labels.find((l) => l._id === card.labelId) : undefined

  return (
    <CardDialogFrame titleId={TITLE_ID} maxWidth={760} onClose={close}>
      {isPending && (
        <Box sx={{ display: 'grid', placeItems: 'center', py: 8 }}>
          <CircularProgress aria-label="Đang tải thẻ" />
        </Box>
      )}
      {error && (
        <Box sx={{ p: 3 }}>
          <Typography id={TITLE_ID} component="h1" sx={{ position: 'absolute', left: -9999 }}>
            Lỗi
          </Typography>
          <Alert severity="error">
            {isApiError(error, ErrorCode.NotFound) ? 'Không tìm thấy thẻ' : getErrorMessage(error)}
          </Alert>
        </Box>
      )}
      {card && <CardDetailBody card={card} label={label} />}
    </CardDialogFrame>
  )
}
