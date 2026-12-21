import { useEffect, useState } from 'react'
import type { SxProps, Theme } from '@mui/material'
import { InputBase } from '@mui/material'
import { useSearchParams } from 'react-router'
import { useDebouncedValue } from '../hooks/use-debounced-value.ts'

interface SearchFieldProps {
  /** Tên search param trên URL */
  param?: string
  label: string
  placeholder: string
  sx?: SxProps<Theme>
}

/** Ô tìm kiếm ghi giá trị (đã debounce) lên URL `?<param>=` */
export function SearchField({ param = 'q', label, placeholder, sx }: SearchFieldProps) {
  const [searchParams, setSearchParams] = useSearchParams()
  const [value, setValue] = useState(() => searchParams.get(param) ?? '')
  const debounced = useDebouncedValue(value.trim())

  useEffect(() => {
    setSearchParams(
      (prev) => {
        if ((prev.get(param) ?? '') === debounced) return prev
        const next = new URLSearchParams(prev)
        if (debounced) next.set(param, debounced)
        else next.delete(param)
        return next
      },
      { replace: true },
    )
  }, [debounced, param, setSearchParams])

  return (
    <InputBase
      type="search"
      value={value}
      onChange={(e) => setValue(e.target.value)}
      placeholder={placeholder}
      inputProps={{ 'aria-label': label }}
      sx={[
        {
          minHeight: 32,
          px: 1.25,
          fontSize: 14,
          bgcolor: 'background.paper',
          border: 1,
          borderColor: 'neutral.border',
          borderRadius: 1,
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    />
  )
}
