import { zodResolver } from '@hookform/resolvers/zod'
import {
  Alert,
  Box,
  Button,
  ButtonBase,
  FormControlLabel,
  Radio,
  RadioGroup,
  TextField,
  Typography,
} from '@mui/material'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { Link as RouterLink, useNavigate } from 'react-router'
import { getErrorMessage } from '../../../lib/error-messages.ts'
import { applyApiFieldErrors } from '../../../lib/form-errors.ts'
import { ROUTES } from '../../../lib/routes.ts'
import { useCreateBoard, useUpdateBoard } from '../api/boards.queries.ts'
import { BOARD_COLOR_HEX, BOARD_COLOR_LABEL, BOARD_TEMPLATE_LABEL, BoardColor, BoardTemplate } from '../enums.ts'
import {
  boardToFormValues,
  BoardFormSchema,
  EMPTY_BOARD_FORM,
  toCreateBoardBody,
  toUpdateBoardBody,
} from '../schemas/board-form.schema.ts'
import type { BoardFormValues } from '../schemas/board-form.schema.ts'
import type { Board } from '../types.ts'
import { BoardPreview } from './board-preview.tsx'
import { LabelFields } from './label-fields.tsx'

const fieldLabelSx = { fontSize: 12, fontWeight: 700, color: 'text.secondary', p: 0, mb: 1 } as const

type BoardFormProps = { mode: 'create'; board?: undefined } | { mode: 'edit'; board: Board }

export function BoardForm({ mode, board }: BoardFormProps) {
  const navigate = useNavigate()
  const createBoard = useCreateBoard()
  const updateBoard = useUpdateBoard(board?._id ?? '')
  const mutation = mode === 'create' ? createBoard : updateBoard

  const form = useForm<BoardFormValues>({
    resolver: zodResolver(BoardFormSchema),
    defaultValues: board ? boardToFormValues(board) : EMPTY_BOARD_FORM,
  })
  const [title, color] = useWatch({ control: form.control, name: ['title', 'color'] })

  const onError = (error: unknown) =>
    applyApiFieldErrors(error, (field, err) => form.setError(field as keyof BoardFormValues, err))

  const onSubmit = form.handleSubmit((values) => {
    if (mode === 'create') {
      createBoard.mutate(toCreateBoardBody(values), {
        onSuccess: (created) => navigate(ROUTES.boardDetail(created._id)),
        onError,
      })
    } else {
      updateBoard.mutate(toUpdateBoardBody(values), {
        onSuccess: (updated) => navigate(ROUTES.boardDetail(updated._id)),
        onError,
      })
    }
  })

  const cancelTo = board ? ROUTES.boardDetail(board._id) : ROUTES.boards
  const heading = mode === 'create' ? 'Tạo board mới' : 'Sửa board'
  const hasFieldErrors = Object.keys(form.formState.errors).length > 0

  return (
    <Box sx={{ display: 'flex', gap: 5, flexWrap: 'wrap', alignItems: 'flex-start' }}>
      <Box
        component="form"
        noValidate
        onSubmit={onSubmit}
        sx={{ flex: '999 1 460px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2.5 }}
      >
        <Typography component="h1" sx={{ fontSize: 24, fontWeight: 700 }}>
          {heading}
        </Typography>

        {mutation.isError && !hasFieldErrors && <Alert severity="error">{getErrorMessage(mutation.error)}</Alert>}

        <Controller
          control={form.control}
          name="title"
          render={({ field, fieldState }) => (
            <TextField
              {...field}
              inputRef={field.ref}
              label="Tên board"
              required
              autoFocus={mode === 'create'}
              error={!!fieldState.error}
              helperText={fieldState.error?.message}
            />
          )}
        />

        <Controller
          control={form.control}
          name="description"
          render={({ field, fieldState }) => (
            <TextField
              {...field}
              inputRef={field.ref}
              label="Mô tả"
              placeholder="Mục tiêu hoặc hạn chót của board"
              error={!!fieldState.error}
              helperText={fieldState.error?.message}
            />
          )}
        />

        <Box component="fieldset" sx={{ border: 0, m: 0, p: 0 }}>
          <Typography component="legend" sx={fieldLabelSx}>
            Màu nền
          </Typography>
          <Controller
            control={form.control}
            name="color"
            render={({ field }) => (
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                {Object.values(BoardColor).map((c) => (
                  <ButtonBase
                    key={c}
                    aria-label={BOARD_COLOR_LABEL[c]}
                    aria-pressed={field.value === c}
                    onClick={() => field.onChange(c)}
                    sx={{
                      width: 56,
                      height: 40,
                      borderRadius: 1,
                      bgcolor: BOARD_COLOR_HEX[c],
                      boxShadow: field.value === c ? '0 0 0 2px #fff, 0 0 0 4px #172b4d' : 'none',
                    }}
                  />
                ))}
              </Box>
            )}
          />
        </Box>

        <LabelFields control={form.control} />

        {mode === 'create' && (
          <Box component="fieldset" sx={{ border: 0, m: 0, p: 0 }}>
            <Typography component="legend" sx={fieldLabelSx}>
              Bắt đầu từ
            </Typography>
            <Controller
              control={form.control}
              name="template"
              render={({ field }) => (
                <RadioGroup {...field}>
                  {Object.values(BoardTemplate).map((t) => (
                    <FormControlLabel
                      key={t}
                      value={t}
                      control={<Radio size="small" />}
                      label={BOARD_TEMPLATE_LABEL[t]}
                      slotProps={{ typography: { sx: { fontSize: 14 } } }}
                    />
                  ))}
                </RadioGroup>
              )}
            />
          </Box>
        )}

        <Box sx={{ display: 'flex', gap: 1, pt: 0.5 }}>
          <Button type="submit" variant="contained" loading={mutation.isPending}>
            {mode === 'create' ? 'Tạo board' : 'Lưu'}
          </Button>
          <Button component={RouterLink} to={cancelTo} color="inherit" sx={{ color: 'text.secondary' }}>
            Hủy
          </Button>
        </Box>
      </Box>

      <Box sx={{ flex: '1 1 300px', minWidth: 0 }}>
        <BoardPreview title={title} color={color} />
      </Box>
    </Box>
  )
}
