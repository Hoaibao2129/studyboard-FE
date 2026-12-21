import { useState } from 'react'
import { Box, Button, FormControlLabel, Popover, Radio, RadioGroup, Switch, Typography } from '@mui/material'
import { useSearchParams } from 'react-router'
import { BoardSearchParam } from '../enums.ts'
import type { Label } from '../types.ts'

const ALL = ''

export function CardFilterButton({ labels }: { labels: Label[] }) {
  const [searchParams, setSearchParams] = useSearchParams()
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)
  const label = searchParams.get(BoardSearchParam.Label) ?? ALL
  const priority = searchParams.get(BoardSearchParam.Priority) === '1'
  const activeCount = (label ? 1 : 0) + (priority ? 1 : 0)

  const setParam = (key: string, value: string | null) =>
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        if (value) next.set(key, value)
        else next.delete(key)
        return next
      },
      { replace: true },
    )

  return (
    <>
      <Button
        onClick={(e) => setAnchor(e.currentTarget)}
        aria-haspopup="dialog"
        sx={{ minHeight: 32, py: 0, bgcolor: activeCount ? 'common.white' : 'rgba(255,255,255,.2)', color: activeCount ? 'text.primary' : 'common.white' }}
      >
        {activeCount ? `Lọc (${activeCount})` : 'Lọc'}
      </Button>
      <Popover
        open={anchor !== null}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{ paper: { role: 'dialog', 'aria-label': 'Lọc thẻ', sx: { p: 2, width: 280 } } }}
      >
        <Typography component="h2" sx={{ fontSize: 12, fontWeight: 700, color: 'text.secondary', mb: 0.5 }}>
          Nhãn
        </Typography>
        <RadioGroup value={label} onChange={(e) => setParam(BoardSearchParam.Label, e.target.value || null)}>
          <FormControlLabel value={ALL} control={<Radio size="small" />} label="Tất cả nhãn" />
          {labels.map((l) => (
            <FormControlLabel key={l._id} value={l._id} control={<Radio size="small" />} label={l.name} />
          ))}
        </RadioGroup>
        <FormControlLabel
          sx={{ mt: 1 }}
          control={
            <Switch
              size="small"
              checked={priority}
              onChange={(e) => setParam(BoardSearchParam.Priority, e.target.checked ? '1' : null)}
            />
          }
          label="Chỉ thẻ ưu tiên"
        />
        {activeCount > 0 && (
          <Box sx={{ mt: 1 }}>
            <Button
              size="small"
              onClick={() =>
                setSearchParams(
                  (prev) => {
                    const next = new URLSearchParams(prev)
                    next.delete(BoardSearchParam.Label)
                    next.delete(BoardSearchParam.Priority)
                    return next
                  },
                  { replace: true },
                )
              }
            >
              Xóa lọc
            </Button>
          </Box>
        )}
      </Popover>
    </>
  )
}
