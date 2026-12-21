import { Alert, Box, Checkbox, FormControlLabel, LinearProgress, Typography } from '@mui/material'
import { getErrorMessage } from '../../../lib/error-messages.ts'
import { useToggleChecklistItem } from '../api/boards.queries.ts'
import type { Card } from '../types.ts'
import { checklistProgress } from '../utils/progress.ts'

export function ChecklistSection({ card }: { card: Card }) {
  const toggle = useToggleChecklistItem(card)
  const { percent } = checklistProgress(card.checklist)

  return (
    <Box component="section" aria-labelledby="checklist-heading" sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Typography id="checklist-heading" component="h2" sx={{ fontSize: 16, fontWeight: 600 }}>
          Checklist
        </Typography>
        <Typography component="span" sx={{ fontSize: 13, color: 'text.secondary' }}>
          {percent}%
        </Typography>
      </Box>
      <LinearProgress
        variant="determinate"
        value={percent}
        color="success"
        aria-label="Tiến độ checklist"
        sx={{ height: 8, borderRadius: 1, bgcolor: 'neutral.track' }}
      />
      {toggle.isError && <Alert severity="error">{getErrorMessage(toggle.error)}</Alert>}
      {card.checklist.length === 0 ? (
        <Typography sx={{ fontSize: 14, color: 'text.secondary', py: 0.75 }}>
          Chưa có mục nào. Thêm mục ở “Sửa thẻ”.
        </Typography>
      ) : (
        card.checklist.map((item) => (
          <FormControlLabel
            key={item._id}
            sx={{ alignItems: 'flex-start', mx: 0, gap: 1 }}
            control={
              <Checkbox
                size="small"
                checked={item.done}
                onChange={(e) => toggle.mutate({ itemId: item._id, done: e.target.checked })}
                sx={{ p: 0.25 }}
              />
            }
            label={item.text}
            slotProps={{
              typography: {
                sx: {
                  fontSize: 14,
                  pt: 0.25,
                  ...(item.done && { textDecoration: 'line-through', color: 'text.disabled' }),
                },
              },
            }}
          />
        ))
      )}
    </Box>
  )
}
