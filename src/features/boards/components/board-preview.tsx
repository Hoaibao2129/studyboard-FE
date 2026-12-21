import { Box, Typography } from '@mui/material'
import { BOARD_COLOR_HEX, CardStatus, CARD_STATUS_LABEL } from '../enums.ts'
import type { BoardColor } from '../enums.ts'

const PREVIEW_COLUMNS = [
  { status: CardStatus.Todo, label: 'Cần ôn', cards: 2 },
  { status: CardStatus.Learning, label: CARD_STATUS_LABEL[CardStatus.Learning], cards: 1 },
  { status: CardStatus.Mastered, label: 'Đã nắm', cards: 0 },
]

export function BoardPreview({ title, color }: { title: string; color: BoardColor }) {
  return (
    <Box component="aside" aria-label="Xem trước" sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
      <Typography component="span" sx={{ fontSize: 12, fontWeight: 700, color: 'text.secondary' }}>
        Xem trước
      </Typography>
      <Box
        data-color={color}
        sx={{ bgcolor: BOARD_COLOR_HEX[color], borderRadius: 1.5, p: 1.5, display: 'flex', flexDirection: 'column', gap: 1.25 }}
      >
        <Typography component="span" sx={{ color: 'common.white', fontWeight: 700, fontSize: 15, minHeight: 22, overflowWrap: 'anywhere' }}>
          {title.trim() || 'Tên board'}
        </Typography>
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 1 }}>
          {PREVIEW_COLUMNS.map((col) => (
            <Box
              key={col.status}
              aria-hidden="true"
              sx={{ bgcolor: 'surface.main', borderRadius: 1.5, p: 0.75, display: 'flex', flexDirection: 'column', gap: 0.75, height: 120 }}
            >
              <Typography component="span" sx={{ fontSize: 11, fontWeight: 600, color: 'text.secondary' }}>
                {col.label}
              </Typography>
              {Array.from({ length: col.cards }, (_, i) => (
                <Box key={i} sx={{ height: 22, bgcolor: 'background.paper', borderRadius: 1, boxShadow: '0 1px 0 #091e4240' }} />
              ))}
            </Box>
          ))}
        </Box>
      </Box>
    </Box>
  )
}
