import { Outlet, useParams } from 'react-router'
import { AppHeader } from '../components/app-header.tsx'
import { BackLink } from '../components/back-link.tsx'
import { AccountMenu } from '../features/auth/components/account-menu.tsx'
import { BoardView } from '../features/boards/components/board-view.tsx'
import { ROUTES } from '../lib/routes.ts'

/** /boards/:boardId — route con (thẻ, thêm/sửa thẻ) hiện dạng dialog qua <Outlet /> */
export function BoardDetailPage() {
  const { boardId = '' } = useParams()

  return (
    <>
      <BoardView
        boardId={boardId}
        header={
          <AppHeader variant="dark" right={<AccountMenu />}>
            <BackLink to={ROUTES.boards} variant="dark">
              Board của bạn
            </BackLink>
          </AppHeader>
        }
      />
      <Outlet />
    </>
  )
}
