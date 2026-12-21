import { Alert, Box, Skeleton, Typography } from '@mui/material'
import { getErrorMessage } from '../../../lib/error-messages.ts'
import { useActivities } from '../api/boards.queries.ts'
import { renderActivityText } from '../utils/activity-text.tsx'
import { formatRelativeDay } from '../utils/format-time.ts'

const boxSx = {
  display: 'flex',
  flexDirection: 'column',
  border: 1,
  borderColor: 'divider',
  borderRadius: 1.5,
  m: 0,
  p: 0,
  listStyle: 'none',
} as const

export function RecentActivity() {
  const { data, isPending, error } = useActivities()

  if (isPending) {
    return (
      <Box sx={{ ...boxSx, p: 1.5, gap: 1 }} aria-busy="true" aria-label="Đang tải hoạt động">
        {Array.from({ length: 3 }, (_, i) => (
          <Skeleton key={i} height={24} />
        ))}
      </Box>
    )
  }
  if (error) return <Alert severity="error">{getErrorMessage(error)}</Alert>
  if (data.length === 0) {
    return (
      <Box sx={{ ...boxSx, px: 1.75, py: 1.25 }}>
        <Typography sx={{ fontSize: 14, color: 'text.secondary' }}>Chưa có hoạt động nào</Typography>
      </Box>
    )
  }

  return (
    <Box component="ul" sx={boxSx}>
      {data.map((a) => (
        <Box
          component="li"
          key={a._id}
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 1.5,
            px: 1.75,
            py: 1.25,
            fontSize: 14,
            '&:not(:last-of-type)': { borderBottom: 1, borderColor: 'divider' },
          }}
        >
          <Box component="span" sx={{ flex: 1, minWidth: 200 }}>
            {renderActivityText(a)}
          </Box>
          <Box component="span" sx={{ color: 'neutral.muted' }}>
            {a.boardTitle} · {formatRelativeDay(a.createdAt)}
          </Box>
        </Box>
      ))}
    </Box>
  )
}
