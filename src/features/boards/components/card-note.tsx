import { useEffect, useState } from 'react'
import { Box, TextField, Typography } from '@mui/material'
import { useDebouncedValue } from '../../../hooks/use-debounced-value.ts'
import { getErrorMessage } from '../../../lib/error-messages.ts'
import { useUpdateCard } from '../api/boards.queries.ts'
import type { Card } from '../types.ts'

export const NOTE_AUTOSAVE_MS = 800

/** Ghi chú tự lưu khi ngừng gõ. Dùng `key={card._id}` ở nơi gọi để reset khi đổi thẻ. */
export function CardNote({ card }: { card: Card }) {
  const update = useUpdateCard(card)
  const { mutate } = update
  const [text, setText] = useState(card.note)
  const debounced = useDebouncedValue(text, NOTE_AUTOSAVE_MS)
  const [saved, setSaved] = useState(card.note)

  useEffect(() => {
    if (debounced === saved) return
    mutate({ note: debounced }, { onSuccess: () => setSaved(debounced) })
  }, [debounced, saved, mutate])

  let status = 'Tự lưu khi ngừng gõ'
  if (update.isPending) status = 'Đang lưu…'
  else if (update.isError) status = `Chưa lưu được: ${getErrorMessage(update.error)}`
  else if (update.isSuccess && text === saved) status = 'Đã lưu'

  return (
    <Box component="section" sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
      <Typography component="label" htmlFor="card-note" sx={{ fontSize: 16, fontWeight: 600 }}>
        Ghi chú
      </Typography>
      <TextField
        id="card-note"
        multiline
        minRows={5}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Ghi lại ý chính, ví dụ, câu hỏi hay gặp…"
        sx={{ '& .MuiInputBase-root': { bgcolor: 'background.paper', fontSize: 14, lineHeight: 1.5 } }}
      />
      <Typography
        role="status"
        sx={{ fontSize: 12, color: update.isError ? 'error.main' : 'text.disabled' }}
      >
        {status}
      </Typography>
    </Box>
  )
}
