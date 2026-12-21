import { zodResolver } from '@hookform/resolvers/zod'
import { Alert, Box, Button, Checkbox, CircularProgress, FormControlLabel, MenuItem, TextField, Typography } from '@mui/material'
import { Controller, useForm } from 'react-hook-form'
import { useNavigate, useSearchParams } from 'react-router'
import { z } from 'zod'
import { ErrorCode } from '../../../enums/error-code.ts'
import { getErrorMessage, isApiError } from '../../../lib/error-messages.ts'
import { applyApiFieldErrors } from '../../../lib/form-errors.ts'
import { ROUTES } from '../../../lib/routes.ts'
import { useBoard, useCard, useCreateCard, useUpdateCard } from '../api/boards.queries.ts'
import { BoardSearchParam, CARD_STATUS_LABEL, CARD_STATUS_ORDER, CardStatus } from '../enums.ts'
import { cardToFormValues, CardFormSchema, emptyCardForm, toCardBody } from '../schemas/card-form.schema.ts'
import type { CardFormValues } from '../schemas/card-form.schema.ts'
import type { Card, Label } from '../types.ts'
import { filterSearch } from '../utils/board-search.ts'
import { CardDialogFrame } from './card-dialog-frame.tsx'

const TITLE_ID = 'card-form-title'
const NO_LABEL = ''

interface CardFormProps {
  boardId: string
  labels: Label[]
  card?: Card
  defaultStatus: CardStatus
  onDone: (card: Card) => void
  onCancel: () => void
}

function CardForm({ boardId, labels, card, defaultStatus, onDone, onCancel }: CardFormProps) {
  const createCard = useCreateCard(boardId)
  const updateCard = useUpdateCard({ _id: card?._id ?? '' })
  const mutation = card ? updateCard : createCard
  const form = useForm<CardFormValues>({
    resolver: zodResolver(CardFormSchema),
    defaultValues: card ? cardToFormValues(card) : emptyCardForm(defaultStatus),
  })

  const onSubmit = form.handleSubmit((values) =>
    mutation.mutate(toCardBody(values), {
      onSuccess: onDone,
      onError: (error) => applyApiFieldErrors(error, (field, err) => form.setError(field as keyof CardFormValues, err)),
    }),
  )
  const hasFieldErrors = Object.keys(form.formState.errors).length > 0

  return (
    <Box component="form" noValidate onSubmit={onSubmit}>
      <Box sx={{ px: 3, py: 2.5, display: 'flex', flexDirection: 'column', gap: 2 }}>
        {mutation.isError && !hasFieldErrors && <Alert severity="error">{getErrorMessage(mutation.error)}</Alert>}
        <Controller
          control={form.control}
          name="title"
          render={({ field, fieldState }) => (
            <TextField
              {...field}
              inputRef={field.ref}
              label="Tiêu đề thẻ"
              required
              autoFocus
              error={!!fieldState.error}
              helperText={fieldState.error?.message}
            />
          )}
        />
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 1.5 }}>
          <Controller
            control={form.control}
            name="labelId"
            render={({ field }) => (
              <TextField {...field} inputRef={field.ref} select label="Nhãn">
                <MenuItem value={NO_LABEL}>Không có nhãn</MenuItem>
                {labels.map((l) => (
                  <MenuItem key={l._id} value={l._id}>
                    {l.name}
                  </MenuItem>
                ))}
              </TextField>
            )}
          />
          <Controller
            control={form.control}
            name="status"
            render={({ field }) => (
              <TextField {...field} inputRef={field.ref} select label="Danh sách">
                {CARD_STATUS_ORDER.map((s) => (
                  <MenuItem key={s} value={s}>
                    {CARD_STATUS_LABEL[s]}
                  </MenuItem>
                ))}
              </TextField>
            )}
          />
        </Box>
        <Controller
          control={form.control}
          name="priority"
          render={({ field }) => (
            <FormControlLabel
              control={<Checkbox size="small" checked={field.value} onChange={(e) => field.onChange(e.target.checked)} />}
              label="Đánh dấu ưu tiên"
              slotProps={{ typography: { sx: { fontSize: 14 } } }}
            />
          )}
        />
        <Controller
          control={form.control}
          name="checklistText"
          render={({ field, fieldState }) => (
            <TextField
              {...field}
              inputRef={field.ref}
              label="Checklist"
              multiline
              minRows={5}
              error={!!fieldState.error}
              helperText={
                fieldState.error?.message ??
                (card
                  ? 'Mỗi dòng là một mục. Mục giữ nguyên chữ sẽ giữ trạng thái đã tick.'
                  : 'Mỗi dòng là một mục. Có thể để trống và thêm sau.')
              }
            />
          )}
        />
      </Box>
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, px: 3, pt: 1.5, pb: 2.5 }}>
        <Button onClick={onCancel} color="inherit" sx={{ color: 'text.secondary' }}>
          Hủy
        </Button>
        <Button type="submit" variant="contained" loading={mutation.isPending}>
          {card ? 'Lưu' : 'Thêm thẻ'}
        </Button>
      </Box>
    </Box>
  )
}

const StatusParam = z.enum(CardStatus)

/** SCR-06: thêm thẻ (không có cardId) hoặc sửa thẻ */
export function CardFormDialog({ boardId, cardId }: { boardId: string; cardId?: string }) {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const board = useBoard(boardId)
  const card = useCard(cardId)
  const editing = cardId !== undefined
  const search = filterSearch(searchParams)
  const parsedStatus = StatusParam.safeParse(searchParams.get(BoardSearchParam.Status))
  const defaultStatus = parsedStatus.success ? parsedStatus.data : CardStatus.Todo

  const toBoard = () => navigate({ pathname: ROUTES.boardDetail(boardId), search })
  const toCard = (id: string) => navigate({ pathname: ROUTES.cardDetail(boardId, id), search })
  const close = editing ? () => toCard(cardId) : toBoard

  const loading = board.isPending || (editing && card.isPending)
  const error = board.error ?? (editing ? card.error : null)

  return (
    <CardDialogFrame
      titleId={TITLE_ID}
      maxWidth={520}
      onClose={close}
      tone="paper"
      headerTitle={
        <Typography id={TITLE_ID} component="h1" sx={{ fontSize: 16, fontWeight: 600 }}>
          {editing ? 'Sửa thẻ' : 'Thêm thẻ mới'}
        </Typography>
      }
    >
      {loading && !error && (
        <Box sx={{ display: 'grid', placeItems: 'center', py: 6 }}>
          <CircularProgress aria-label="Đang tải" />
        </Box>
      )}
      {error && (
        <Box sx={{ p: 3 }}>
          <Alert severity="error">
            {isApiError(error, ErrorCode.NotFound) ? (editing ? 'Không tìm thấy thẻ' : 'Không tìm thấy board') : getErrorMessage(error)}
          </Alert>
        </Box>
      )}
      {!loading && !error && board.data && (
        <CardForm
          boardId={boardId}
          labels={board.data.labels}
          card={editing ? card.data : undefined}
          defaultStatus={defaultStatus}
          onDone={(saved) => (editing ? toCard(saved._id) : toBoard())}
          onCancel={close}
        />
      )}
    </CardDialogFrame>
  )
}
