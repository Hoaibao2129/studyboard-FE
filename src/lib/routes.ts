export const ROUTES = {
  home: '/',
  login: '/login',
  boards: '/boards',
  newBoard: '/boards/new',
  boardDetail: (boardId: string) => `/boards/${boardId}`,
  editBoard: (boardId: string) => `/boards/${boardId}/edit`,
  newCard: (boardId: string) => `/boards/${boardId}/cards/new`,
  cardDetail: (boardId: string, cardId: string) => `/boards/${boardId}/cards/${cardId}`,
  editCard: (boardId: string, cardId: string) => `/boards/${boardId}/cards/${cardId}/edit`,
} as const

/** Pattern khai báo trong router */
export const ROUTE_PATTERNS = {
  login: '/login',
  boards: '/boards',
  newBoard: '/boards/new',
  boardDetail: '/boards/:boardId',
  editBoard: '/boards/:boardId/edit',
  newCard: 'cards/new',
  cardDetail: 'cards/:cardId',
  editCard: 'cards/:cardId/edit',
} as const
