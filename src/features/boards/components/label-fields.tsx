import { useState } from 'react'
import { Box, Button, ButtonBase, IconButton, Menu, MenuItem, TextField, Typography } from '@mui/material'
import type { Control } from 'react-hook-form'
import { Controller, useFieldArray } from 'react-hook-form'
import { LABEL_COLOR_ORDER, LABEL_COLOR_STYLE } from '../enums.ts'
import type { LabelColor } from '../enums.ts'
import { BOARD_LABEL_MAX } from '../schemas/board-form.schema.ts'
import type { BoardFormValues } from '../schemas/board-form.schema.ts'

const legendSx = { fontSize: 12, fontWeight: 700, color: 'text.secondary', p: 0, mb: 1 } as const

interface LabelColorPickerProps {
  index: number
  value: LabelColor
  onChange: (color: LabelColor) => void
}

function LabelColorPicker({ index, value, onChange }: LabelColorPickerProps) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)
  return (
    <>
      <ButtonBase
        aria-label={`Màu nhãn ${index + 1}: ${LABEL_COLOR_STYLE[value].name}`}
        aria-haspopup="menu"
        onClick={(e) => setAnchor(e.currentTarget)}
        sx={{ width: 48, height: 32, flexShrink: 0, borderRadius: 1, bgcolor: LABEL_COLOR_STYLE[value].bg }}
      />
      <Menu anchorEl={anchor} open={anchor !== null} onClose={() => setAnchor(null)}>
        {LABEL_COLOR_ORDER.map((color) => (
          <MenuItem
            key={color}
            selected={color === value}
            onClick={() => {
              onChange(color)
              setAnchor(null)
            }}
            sx={{ gap: 1.5 }}
          >
            <Box component="span" sx={{ width: 32, height: 20, borderRadius: 0.5, bgcolor: LABEL_COLOR_STYLE[color].bg }} />
            {LABEL_COLOR_STYLE[color].name}
          </MenuItem>
        ))}
      </Menu>
    </>
  )
}

export function LabelFields({ control }: { control: Control<BoardFormValues> }) {
  const { fields, append, remove } = useFieldArray({ control, name: 'labels' })

  return (
    <Box component="fieldset" sx={{ border: 0, m: 0, p: 0, display: 'flex', flexDirection: 'column', gap: 1 }}>
      <Typography component="legend" sx={legendSx}>
        Nhãn
      </Typography>
      {fields.map((field, index) => (
        <Box key={field.id} sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
          <Controller
            control={control}
            name={`labels.${index}.color`}
            render={({ field: f }) => <LabelColorPicker index={index} value={f.value} onChange={f.onChange} />}
          />
          <Controller
            control={control}
            name={`labels.${index}.name`}
            render={({ field: f, fieldState }) => (
              <TextField
                {...f}
                inputRef={f.ref}
                fullWidth
                placeholder="Tên nhãn"
                error={!!fieldState.error}
                helperText={fieldState.error?.message}
                slotProps={{ htmlInput: { 'aria-label': `Nhãn ${index + 1}` } }}
              />
            )}
          />
          <IconButton aria-label={`Xóa nhãn ${index + 1}`} onClick={() => remove(index)} sx={{ width: 32, height: 32, fontSize: 18 }}>
            ×
          </IconButton>
        </Box>
      ))}
      {fields.length < BOARD_LABEL_MAX && (
        <Button
          color="inherit"
          onClick={() => append({ name: '', color: LABEL_COLOR_ORDER[fields.length % LABEL_COLOR_ORDER.length] })}
          sx={{ alignSelf: 'flex-start', bgcolor: 'surface.main', fontWeight: 400 }}
        >
          + Thêm nhãn
        </Button>
      )}
    </Box>
  )
}
