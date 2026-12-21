// Giả lập API BE (GIẢ ĐỊNH) cho dev. Khi có BE thật: tắt VITE_API_MOCK.
import { delay, http, HttpResponse } from 'msw'
import { ErrorCode } from '../enums/error-code.ts'
import { ActivityAction, BoardTemplate, CardStatus } from '../features/boards/enums.ts'
import type {
  Activity,
  Board,
  BoardSummary,
  Card,
  CardBody,
  CreateBoardBody,
  UpdateBoardBody,
  UpdateCardBody,
} from '../features/boards/types.ts'
import { activities, BACKEND_TEMPLATE, boards, cards, MOCK_USER, newId } from './db.ts'
import type { DbBoard } from './db.ts'

// Chỉ chặn request tới BE, không đụng request tải trang / module của Vite
const API = import.meta.env.VITE_API_URL
const LATENCY = 250

function error(status: number, code: string, message: string, details?: unknown) {
  return HttpResponse.json({ statusCode: status, code, message, details }, { status })
}
const notFound = (what: string) => error(404, ErrorCode.NotFound, `Không tìm thấy ${what}`)

function cardsOf(boardId: string) {
  return cards.filter((c) => c.boardId === boardId)
}

function progressOf(boardId: string) {
  const all = cardsOf(boardId).flatMap((c) => c.checklist)
  return { done: all.filter((i) => i.done).length, total: all.length }
}

function toBoard(b: DbBoard): Board {
  return { ...b, progress: progressOf(b._id) }
}

function toSummary(b: DbBoard): BoardSummary {
  const { done, total } = progressOf(b._id)
  return {
    _id: b._id,
    title: b.title,
    color: b.color,
    cardCount: cardsOf(b._id).length,
    masteredPercent: total === 0 ? 0 : Math.round((done / total) * 100),
  }
}

function logActivity(card: Card, action: Activity['action'], detail: Activity['detail'] = {}) {
  const board = boards.find((b) => b._id === card.boardId)
  activities.unshift({
    _id: newId('a'),
    action,
    cardTitle: card.title,
    boardId: card.boardId,
    boardTitle: board?.title ?? '',
    detail,
    createdAt: new Date().toISOString(),
  })
}

function validateTitle(title: string | undefined, max: number) {
  const value = title?.trim() ?? ''
  if (!value) return error(400, ErrorCode.ValidationFailed, 'Dữ liệu không hợp lệ', [{ field: 'title', message: 'Bắt buộc' }])
  if (value.length > max) {
    return error(400, ErrorCode.ValidationFailed, 'Dữ liệu không hợp lệ', [{ field: 'title', message: `Tối đa ${max} ký tự` }])
  }
  return null
}

function applyLabels(labels: UpdateBoardBody['labels']) {
  return labels.map((l) => ({ _id: l._id ?? newId('lb'), name: l.name.trim(), color: l.color }))
}

export const handlers = [
  http.post(`${API}/auth/login`, async () => {
    await delay(LATENCY)
    return HttpResponse.json({ user: MOCK_USER })
  }),

  http.get(`${API}/boards`, async ({ request }) => {
    await delay(LATENCY)
    const q = new URL(request.url).searchParams.get('q')?.toLowerCase() ?? ''
    return HttpResponse.json(boards.filter((b) => b.title.toLowerCase().includes(q)).map(toSummary))
  }),

  http.post(`${API}/boards`, async ({ request }) => {
    await delay(LATENCY)
    const body = (await request.json()) as CreateBoardBody
    const invalid = validateTitle(body.title, 100)
    if (invalid) return invalid
    const now = new Date().toISOString()
    const board: DbBoard = {
      _id: newId('b'),
      title: body.title.trim(),
      description: body.description.trim(),
      color: body.color,
      labels: applyLabels(body.labels),
      createdAt: now,
      updatedAt: now,
    }
    boards.unshift(board)
    if (body.template === BoardTemplate.BackendRoadmap) {
      BACKEND_TEMPLATE.forEach((c) =>
        cards.push({
          ...c,
          _id: newId('c'),
          boardId: board._id,
          labelId: null,
          note: '',
          confidence: null,
          checklist: c.checklist.map((i) => ({ ...i, _id: newId('ci'), done: false })),
          status: CardStatus.Todo,
          updatedAt: now,
        }),
      )
    }
    return HttpResponse.json(toBoard(board), { status: 201 })
  }),

  http.get(`${API}/boards/:boardId`, async ({ params }) => {
    await delay(LATENCY)
    const board = boards.find((b) => b._id === params.boardId)
    return board ? HttpResponse.json(toBoard(board)) : notFound('board')
  }),

  http.patch(`${API}/boards/:boardId`, async ({ params, request }) => {
    await delay(LATENCY)
    const board = boards.find((b) => b._id === params.boardId)
    if (!board) return notFound('board')
    const body = (await request.json()) as UpdateBoardBody
    const invalid = validateTitle(body.title, 100)
    if (invalid) return invalid
    const labels = applyLabels(body.labels)
    const labelIds = new Set(labels.map((l) => l._id))
    Object.assign(board, {
      title: body.title.trim(),
      description: body.description.trim(),
      color: body.color,
      labels,
      updatedAt: new Date().toISOString(),
    })
    cardsOf(board._id).forEach((c) => {
      if (c.labelId && !labelIds.has(c.labelId)) c.labelId = null
    })
    return HttpResponse.json(toBoard(board))
  }),

  http.get(`${API}/boards/:boardId/cards`, async ({ params, request }) => {
    await delay(LATENCY)
    if (!boards.some((b) => b._id === params.boardId)) return notFound('board')
    const sp = new URL(request.url).searchParams
    const q = sp.get('q')?.toLowerCase() ?? ''
    const label = sp.get('label')
    const priority = sp.get('priority') === '1'
    return HttpResponse.json(
      cardsOf(String(params.boardId)).filter(
        (c) =>
          c.title.toLowerCase().includes(q) && (!label || c.labelId === label) && (!priority || c.priority),
      ),
    )
  }),

  http.post(`${API}/boards/:boardId/cards`, async ({ params, request }) => {
    await delay(LATENCY)
    if (!boards.some((b) => b._id === params.boardId)) return notFound('board')
    const body = (await request.json()) as CardBody
    const invalid = validateTitle(body.title, 200)
    if (invalid) return invalid
    const card: Card = {
      _id: newId('c'),
      boardId: String(params.boardId),
      title: body.title.trim(),
      labelId: body.labelId,
      status: body.status,
      priority: body.priority,
      confidence: null,
      checklist: body.checklist.map((text) => ({ _id: newId('ci'), text, done: false })),
      note: '',
      updatedAt: new Date().toISOString(),
    }
    cards.push(card)
    logActivity(card, ActivityAction.CardCreated)
    return HttpResponse.json(card, { status: 201 })
  }),

  http.get(`${API}/cards/:cardId`, async ({ params }) => {
    await delay(LATENCY)
    const card = cards.find((c) => c._id === params.cardId)
    return card ? HttpResponse.json(card) : notFound('thẻ')
  }),

  http.patch(`${API}/cards/:cardId`, async ({ params, request }) => {
    await delay(LATENCY)
    const card = cards.find((c) => c._id === params.cardId)
    if (!card) return notFound('thẻ')
    const body = (await request.json()) as UpdateCardBody
    if (body.title !== undefined) {
      const invalid = validateTitle(body.title, 200)
      if (invalid) return invalid
      card.title = body.title.trim()
    }
    if (body.checklist) {
      // Mục giữ nguyên chữ thì giữ trạng thái tick
      card.checklist = body.checklist.map(
        (text) => card.checklist.find((i) => i.text === text) ?? { _id: newId('ci'), text, done: false },
      )
    }
    if (body.status !== undefined && body.status !== card.status) {
      card.status = body.status
      logActivity(card, ActivityAction.CardMoved, { status: body.status })
    }
    if (body.labelId !== undefined) card.labelId = body.labelId
    if (body.priority !== undefined) card.priority = body.priority
    if (body.note !== undefined) card.note = body.note
    if (body.confidence !== undefined) card.confidence = body.confidence
    card.updatedAt = new Date().toISOString()
    return HttpResponse.json(card)
  }),

  http.patch(`${API}/cards/:cardId/checklist/:itemId`, async ({ params, request }) => {
    await delay(LATENCY)
    const card = cards.find((c) => c._id === params.cardId)
    const item = card?.checklist.find((i) => i._id === params.itemId)
    if (!card || !item) return notFound('mục checklist')
    const { done } = (await request.json()) as { done: boolean }
    item.done = done
    card.updatedAt = new Date().toISOString()
    if (done) logActivity(card, ActivityAction.ChecklistTicked, { count: 1 })
    return HttpResponse.json(card)
  }),

  http.delete(`${API}/cards/:cardId`, async ({ params }) => {
    await delay(LATENCY)
    const index = cards.findIndex((c) => c._id === params.cardId)
    if (index < 0) return notFound('thẻ')
    cards.splice(index, 1)
    return new HttpResponse(null, { status: 204 })
  }),

  http.get(`${API}/activities`, async ({ request }) => {
    await delay(LATENCY)
    const limit = Number(new URL(request.url).searchParams.get('limit') ?? 10)
    return HttpResponse.json(activities.slice(0, limit))
  }),
]
