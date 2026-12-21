import { Box } from '@mui/material'
import { LABEL_COLOR_STYLE } from '../enums.ts'
import type { Label } from '../types.ts'

export function LabelChip({ label, size = 'small' }: { label: Label; size?: 'small' | 'medium' }) {
  const style = LABEL_COLOR_STYLE[label.color]
  return (
    <Box
      component="span"
      sx={{
        alignSelf: 'flex-start',
        fontSize: size === 'small' ? 12 : 13,
        fontWeight: 600,
        px: size === 'small' ? 1 : 1.25,
        py: size === 'small' ? '1px' : 0.5,
        borderRadius: '3px',
        bgcolor: style.bg,
        color: style.fg,
      }}
    >
      {label.name}
    </Box>
  )
}
