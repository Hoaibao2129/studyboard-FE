import { createTheme } from '@mui/material'

declare module '@mui/material/styles' {
  interface Palette {
    surface: { main: string; dark: string; hover: string }
    neutral: { muted: string; border: string; track: string }
    priority: { main: string; contrastText: string }
  }
  interface PaletteOptions {
    surface?: { main: string; dark: string; hover: string }
    neutral?: { muted: string; border: string; track: string }
    priority?: { main: string; contrastText: string }
  }
}

// Bảng màu theo design "Bảng ôn tập"
export const theme = createTheme({
  palette: {
    primary: { main: '#0c66e4', dark: '#0055cc' },
    success: { main: '#1f845a' },
    error: { main: '#c9372c', dark: '#ae2e24' },
    warning: { main: '#b38600' },
    text: { primary: '#172b4d', secondary: '#44546f', disabled: '#626f86' },
    divider: '#dfe1e6',
    background: { default: '#f4f5f7', paper: '#ffffff' },
    surface: { main: '#f1f2f4', dark: '#e4e6ea', hover: '#d5d8dd' },
    /** chữ phụ nhạt, viền input, nền thanh tiến độ */
    neutral: { muted: '#6b778c', border: '#c1c7d0', track: '#dcdfe4' },
    /** nhãn "Ưu tiên: Cao" */
    priority: { main: '#f8e6a0', contrastText: '#533f04' },
  },
  shape: { borderRadius: 4 },
  typography: {
    fontFamily: '-apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    button: { textTransform: 'none', fontWeight: 600 },
  },
  components: {
    MuiButton: { defaultProps: { disableElevation: true } },
    MuiTextField: { defaultProps: { size: 'small' } },
  },
})
