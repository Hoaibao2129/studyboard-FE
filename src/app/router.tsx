import { createBrowserRouter, Navigate } from 'react-router'
import { RedirectIfAuthed, RequireAuth } from '../features/auth/components/require-auth.tsx'
import { ROUTE_PATTERNS, ROUTES } from '../lib/routes.ts'
import { BoardDetailPage } from '../pages/board-detail-page.tsx'
import { BoardFormPage } from '../pages/board-form-page.tsx'
import { BoardsPage } from '../pages/boards-page.tsx'
import { CardDetailPage } from '../pages/card-detail-page.tsx'
import { CardFormPage } from '../pages/card-form-page.tsx'
import { LoginPage } from '../pages/login-page.tsx'
import { NotFoundPage } from '../pages/not-found-page.tsx'

export const router = createBrowserRouter([
  {
    element: <RedirectIfAuthed />,
    children: [{ path: ROUTE_PATTERNS.login, element: <LoginPage /> }],
  },
  {
    element: <RequireAuth />,
    children: [
      { path: ROUTES.home, element: <Navigate to={ROUTES.boards} replace /> },
      { path: ROUTE_PATTERNS.boards, element: <BoardsPage /> },
      { path: ROUTE_PATTERNS.newBoard, element: <BoardFormPage /> },
      { path: ROUTE_PATTERNS.editBoard, element: <BoardFormPage /> },
      {
        path: ROUTE_PATTERNS.boardDetail,
        element: <BoardDetailPage />,
        children: [
          { path: ROUTE_PATTERNS.newCard, element: <CardFormPage /> },
          { path: ROUTE_PATTERNS.cardDetail, element: <CardDetailPage /> },
          { path: ROUTE_PATTERNS.editCard, element: <CardFormPage /> },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
