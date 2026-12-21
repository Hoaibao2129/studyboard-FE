import type { QueryClient } from '@tanstack/react-query'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { Card, CardBody, CardFilter, CreateBoardBody, UpdateBoardBody, UpdateCardBody } from '../types.ts'
import {
  createBoard,
  createCard,
  deleteCard,
  getActivities,
  getBoard,
  getBoardCards,
  getBoards,
  getCard,
  setChecklistItem,
  updateBoard,
  updateCard,
} from './boards.api.ts'

export const boardKeys = {
  all: ['boards'] as const,
  lists: () => [...boardKeys.all, 'list'] as const,
  list: (q: string) => [...boardKeys.lists(), { q }] as const,
  detail: (boardId: string) => [...boardKeys.all, 'detail', boardId] as const,
  cardsOf: (boardId: string) => [...boardKeys.all, 'cards', boardId] as const,
  cards: (boardId: string, filter: CardFilter) => [...boardKeys.cardsOf(boardId), filter] as const,
  activities: () => [...boardKeys.all, 'activities'] as const,
}

export const cardKeys = {
  all: ['cards'] as const,
  detail: (cardId: string) => [...cardKeys.all, 'detail', cardId] as const,
}

// ---- Board ----

export function useBoards(q = '') {
  return useQuery({ queryKey: boardKeys.list(q), queryFn: () => getBoards({ q }), placeholderData: keepPreviousData })
}

export function useBoard(boardId: string) {
  return useQuery({ queryKey: boardKeys.detail(boardId), queryFn: () => getBoard(boardId) })
}

export function useCreateBoard() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: CreateBoardBody) => createBoard(body),
    onSuccess: () => qc.invalidateQueries({ queryKey: boardKeys.all }),
  })
}

export function useUpdateBoard(boardId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: UpdateBoardBody) => updateBoard(boardId, body),
    onSuccess: () => qc.invalidateQueries({ queryKey: boardKeys.all }),
  })
}

export function useActivities() {
  return useQuery({ queryKey: boardKeys.activities(), queryFn: () => getActivities(10) })
}

// ---- Card ----

export function useBoardCards(boardId: string, filter: CardFilter) {
  return useQuery({
    queryKey: boardKeys.cards(boardId, filter),
    queryFn: () => getBoardCards(boardId, filter),
    // Đổi bộ lọc: giữ thẻ cũ trong lúc tải, không nháy trống
    placeholderData: keepPreviousData,
  })
}

/** cardId undefined → không gọi (vd form thêm thẻ) */
export function useCard(cardId: string | undefined) {
  return useQuery({
    queryKey: cardKeys.detail(cardId ?? ''),
    queryFn: () => getCard(cardId ?? ''),
    enabled: cardId !== undefined,
  })
}

/** Thẻ đổi → làm mới thẻ, danh sách thẻ, tiến độ board, danh sách board, hoạt động */
function invalidateAfterCardChange(qc: QueryClient, cardId?: string) {
  if (cardId) void qc.invalidateQueries({ queryKey: cardKeys.detail(cardId) })
  return qc.invalidateQueries({ queryKey: boardKeys.all })
}

export function useCreateCard(boardId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: CardBody) => createCard(boardId, body),
    onSuccess: () => invalidateAfterCardChange(qc),
  })
}

export function useUpdateCard(card: Pick<Card, '_id'>) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: UpdateCardBody) => updateCard(card._id, body),
    onSuccess: (updated) => {
      qc.setQueryData(cardKeys.detail(card._id), updated)
      return invalidateAfterCardChange(qc)
    },
  })
}

/** Tick checklist — optimistic, lỗi thì rollback */
export function useToggleChecklistItem(card: Pick<Card, '_id'>) {
  const qc = useQueryClient()
  const key = cardKeys.detail(card._id)
  return useMutation({
    mutationFn: ({ itemId, done }: { itemId: string; done: boolean }) =>
      setChecklistItem(card._id, itemId, done),
    onMutate: async ({ itemId, done }) => {
      await qc.cancelQueries({ queryKey: key })
      const previous = qc.getQueryData<Card>(key)
      if (previous) {
        qc.setQueryData<Card>(key, {
          ...previous,
          checklist: previous.checklist.map((i) => (i._id === itemId ? { ...i, done } : i)),
        })
      }
      return { previous }
    },
    onError: (_error, _vars, context) => {
      if (context?.previous) qc.setQueryData(key, context.previous)
    },
    onSettled: () => invalidateAfterCardChange(qc, card._id),
  })
}

export function useDeleteCard(card: Pick<Card, '_id'>) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: () => deleteCard(card._id),
    onSuccess: () => {
      qc.removeQueries({ queryKey: cardKeys.detail(card._id) })
      return invalidateAfterCardChange(qc)
    },
  })
}
