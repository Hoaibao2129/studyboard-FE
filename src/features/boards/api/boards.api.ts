// Endpoint GIẢ ĐỊNH — khớp lại theo file handoff API của BE.
import { http } from '../../../lib/http.ts'
import type {
  Activity,
  Board,
  BoardSummary,
  Card,
  CardBody,
  CardFilter,
  CreateBoardBody,
  UpdateBoardBody,
  UpdateCardBody,
} from '../types.ts'

export async function getBoards(params: { q?: string }) {
  const { data } = await http.get<BoardSummary[]>('/boards', { params: params.q ? params : {} })
  return data
}

export async function getBoard(boardId: string) {
  const { data } = await http.get<Board>(`/boards/${boardId}`)
  return data
}

export async function createBoard(body: CreateBoardBody) {
  const { data } = await http.post<Board>('/boards', body)
  return data
}

export async function updateBoard(boardId: string, body: UpdateBoardBody) {
  const { data } = await http.patch<Board>(`/boards/${boardId}`, body)
  return data
}

export async function getBoardCards(boardId: string, filter: CardFilter) {
  const params: Record<string, string> = {}
  if (filter.q) params.q = filter.q
  if (filter.label) params.label = filter.label
  if (filter.priority) params.priority = '1'
  const { data } = await http.get<Card[]>(`/boards/${boardId}/cards`, { params })
  return data
}

export async function getCard(cardId: string) {
  const { data } = await http.get<Card>(`/cards/${cardId}`)
  return data
}

export async function createCard(boardId: string, body: CardBody) {
  const { data } = await http.post<Card>(`/boards/${boardId}/cards`, body)
  return data
}

export async function updateCard(cardId: string, body: UpdateCardBody) {
  const { data } = await http.patch<Card>(`/cards/${cardId}`, body)
  return data
}

export async function setChecklistItem(cardId: string, itemId: string, done: boolean) {
  const { data } = await http.patch<Card>(`/cards/${cardId}/checklist/${itemId}`, { done })
  return data
}

export async function deleteCard(cardId: string) {
  await http.delete(`/cards/${cardId}`)
}

export async function getActivities(limit = 10) {
  const { data } = await http.get<Activity[]>('/activities', { params: { limit } })
  return data
}
