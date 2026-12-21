// Dữ liệu mẫu cho test của feature boards (không dùng trong app).
import { BoardColor, CardStatus, Confidence, LabelColor } from './enums.ts'
import type { Board, Card, ChecklistItem } from './types.ts'

export const testBoard: Board = {
  _id: 'b1',
  title: 'Ôn tập Backend Middle',
  description: '',
  color: BoardColor.Blue,
  labels: [
    { _id: 'l-js', name: 'JS / TS', color: LabelColor.Red },
    { _id: 'l-mongo', name: 'MongoDB', color: LabelColor.Blue },
    { _id: 'l-queue', name: 'Queue · Redis', color: LabelColor.Teal },
  ],
  progress: { done: 19, total: 160 },
  createdAt: '2026-12-01T00:00:00Z',
  updatedAt: '2026-12-21T07:05:00Z',
}

function items(n: number, done: number): ChecklistItem[] {
  return Array.from({ length: n }, (_, i) => ({ _id: `i${i}`, text: `Mục ${i + 1}`, done: i < done }))
}

export function makeCard(overrides: Partial<Card> = {}): Card {
  return {
    _id: 'c1',
    boardId: 'b1',
    title: 'Event loop & bất đồng bộ',
    labelId: 'l-js',
    status: CardStatus.Learning,
    priority: true,
    confidence: Confidence.Okay,
    checklist: [
      { _id: 'i1', text: 'Call stack, heap, Node APIs, callback queue', done: true },
      { _id: 'i2', text: 'Microtask vs macrotask', done: true },
      { _id: 'i3', text: 'Các phase event loop; nextTick chạy trước Promise', done: true },
      { _id: 'i4', text: 'Đoán thứ tự log setTimeout / Promise / nextTick / setImmediate', done: false },
      { _id: 'i5', text: 'Blocking event loop và cách xử lý', done: false },
    ],
    note: 'Thứ tự: sync → nextTick → Promise',
    updatedAt: new Date().toISOString(),
    ...overrides,
  }
}

export const testCards: Card[] = [
  makeCard({ _id: 'k1', title: 'Kafka', labelId: 'l-queue', status: CardStatus.Todo, checklist: items(4, 0), note: '' }),
  makeCard({ _id: 'k2', title: 'Testing', labelId: null, status: CardStatus.Todo, priority: false, checklist: items(2, 0), note: '' }),
  makeCard(),
  makeCard({ _id: 'k4', title: 'Index & hiệu năng', labelId: 'l-mongo', status: CardStatus.Mastered, checklist: items(5, 5) }),
]
