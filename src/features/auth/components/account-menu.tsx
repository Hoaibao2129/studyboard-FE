import { useState } from 'react'
import { ButtonBase, ListItemText, Menu, MenuItem } from '@mui/material'
import { useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { ROUTES } from '../../../lib/routes.ts'
import { getInitials } from '../../../utils/initials.ts'
import { useSessionStore } from '../session.store.ts'

export function AccountMenu() {
  const user = useSessionStore((s) => s.user)
  const signOut = useSessionStore((s) => s.signOut)
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)

  if (!user) return null

  const handleSignOut = () => {
    setAnchor(null)
    signOut()
    queryClient.clear()
    navigate(ROUTES.login, { replace: true })
  }

  return (
    <>
      <ButtonBase
        aria-label={`Tài khoản ${user.name}`}
        aria-haspopup="menu"
        onClick={(e) => setAnchor(e.currentTarget)}
        sx={{
          width: 32,
          height: 32,
          borderRadius: '50%',
          bgcolor: 'success.main',
          color: 'common.white',
          fontWeight: 700,
          fontSize: 13,
        }}
      >
        {getInitials(user.name)}
      </ButtonBase>
      <Menu
        anchorEl={anchor}
        open={anchor !== null}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <MenuItem disabled>
          <ListItemText primary={user.name} />
        </MenuItem>
        <MenuItem onClick={handleSignOut}>Đăng xuất</MenuItem>
      </Menu>
    </>
  )
}
