import type { ReactNode } from 'react'
import { Box, Button, Dialog, IconButton } from '@mui/material'

interface CardDialogFrameProps {
  titleId: string
  maxWidth: number
  onClose: () => void
  children: ReactNode
  /** Nền dialog: xám (chi tiết thẻ) hoặc trắng (form) */
  tone?: 'surface' | 'paper'
  /** Tiêu đề nằm giữa hàng đầu (form thẻ); không có → hiện nút "×" */
  headerTitle?: ReactNode
}

/** Khung dialog chung của SCR-05 / SCR-06: nút "Quay lại board" + "×" */
export function CardDialogFrame({ titleId, maxWidth, onClose, children, tone = 'surface', headerTitle }: CardDialogFrameProps) {
  return (
    <Dialog
      open
      onClose={onClose}
      scroll="body"
      aria-labelledby={titleId}
      slotProps={{
        paper: { sx: { width: '100%', maxWidth, borderRadius: 3, bgcolor: tone === 'surface' ? 'surface.main' : 'background.paper', m: { xs: 1, sm: 4 } } },
        backdrop: { sx: { bgcolor: 'rgba(13,42,74,.85)' } },
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          px: 2,
          pt: 1.5,
          ...(headerTitle !== undefined && { pb: 1.5, borderBottom: 1, borderColor: 'divider' }),
        }}
      >
        <Button
          onClick={onClose}
          color="inherit"
          startIcon={
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M10 3 5 8l5 5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          }
          sx={{ minHeight: 32, py: 0, color: 'text.secondary', bgcolor: tone === 'surface' ? 'surface.dark' : 'surface.main' }}
        >
          Quay lại board
        </Button>
        {headerTitle !== undefined ? (
          <Box sx={{ flex: 1, textAlign: 'center', pr: { sm: 15 } }}>{headerTitle}</Box>
        ) : (
          <>
            <Box sx={{ flex: 1 }} />
            <IconButton aria-label="Đóng" onClick={onClose} sx={{ width: 32, height: 32, fontSize: 20, color: 'text.secondary' }}>
              ×
            </IconButton>
          </>
        )}
      </Box>
      {children}
    </Dialog>
  )
}
