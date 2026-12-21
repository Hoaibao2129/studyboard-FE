// Dữ liệu giả lập BE (chỉ dùng khi dev với VITE_API_MOCK=true). Nội dung lấy từ design.
// Giữ trong bộ nhớ: reload trang là về mặc định.
import {
  ActivityAction,
  BoardColor,
  CardStatus,
  Confidence,
  LabelColor,
} from '../features/boards/enums.ts'
import type { Activity, Card, ChecklistItem, Label } from '../features/boards/types.ts'

export interface DbBoard {
  _id: string
  title: string
  description: string
  color: BoardColor
  labels: Label[]
  createdAt: string
  updatedAt: string
}

let seq = 0
export const newId = (prefix: string) => `${prefix}${Date.now().toString(36)}${(seq++).toString(36)}`

function todayAt(h: number, m: number) {
  const d = new Date()
  d.setHours(h, m, 0, 0)
  return d.toISOString()
}
function daysAgo(days: number, h = 9) {
  const d = new Date()
  d.setDate(d.getDate() - days)
  d.setHours(h, 0, 0, 0)
  return d.toISOString()
}

export const MOCK_USER = { _id: 'u1', name: 'Hoài Bảo' }

const backendLabels: Label[] = [
  { _id: 'lb-js', name: 'JS / TS', color: LabelColor.Red },
  { _id: 'lb-node', name: 'Node.js', color: LabelColor.Green },
  { _id: 'lb-mongo', name: 'MongoDB', color: LabelColor.Blue },
  { _id: 'lb-api', name: 'API', color: LabelColor.Yellow },
  { _id: 'lb-queue', name: 'Queue · Redis', color: LabelColor.Teal },
  { _id: 'lb-arch', name: 'Kiến trúc', color: LabelColor.Pink },
  { _id: 'lb-more', name: 'Mở rộng', color: LabelColor.Gray },
]

export const boards: DbBoard[] = [
  {
    _id: 'b-backend',
    title: 'Ôn tập Backend Middle',
    description: 'Chuẩn bị phỏng vấn Backend Middle',
    color: BoardColor.Blue,
    labels: backendLabels,
    createdAt: daysAgo(30),
    updatedAt: todayAt(14, 5),
  },
  {
    _id: 'b-system',
    title: 'System Design',
    description: '',
    color: BoardColor.Green,
    labels: [
      { _id: 'lb-sd-theory', name: 'Lý thuyết', color: LabelColor.Blue },
      { _id: 'lb-sd-design', name: 'Bài tập thiết kế', color: LabelColor.Green },
      { _id: 'lb-sd-interview', name: 'Câu hỏi phỏng vấn', color: LabelColor.Red },
    ],
    createdAt: daysAgo(10),
    updatedAt: daysAgo(1),
  },
  {
    _id: 'b-english',
    title: 'Tiếng Anh phỏng vấn',
    description: '',
    color: BoardColor.Pink,
    labels: [{ _id: 'lb-en-speak', name: 'Speaking', color: LabelColor.Pink }],
    createdAt: daysAgo(5),
    updatedAt: daysAgo(3),
  },
]

function items(texts: string[], doneCount: number): ChecklistItem[] {
  return texts.map((text, i) => ({ _id: newId('ci'), text, done: i < doneCount }))
}
function filler(n: number, prefix: string) {
  return Array.from({ length: n }, (_, i) => `${prefix} — mục ${i + 1}`)
}

function card(
  boardId: string,
  title: string,
  labelId: string | null,
  status: CardStatus,
  checklist: ChecklistItem[],
  opts: Partial<Pick<Card, 'priority' | 'note' | 'confidence' | 'updatedAt'>> = {},
): Card {
  return {
    _id: newId('c'),
    boardId,
    title,
    labelId,
    status,
    priority: opts.priority ?? false,
    confidence: opts.confidence ?? null,
    checklist,
    note: opts.note ?? '',
    updatedAt: opts.updatedAt ?? daysAgo(2),
  }
}

const B = 'b-backend'
export const cards: Card[] = [
  card(B, 'NestJS', 'lb-node', CardStatus.Todo, items(filler(7, 'NestJS'), 0), { priority: true }),
  card(B, 'Kafka', 'lb-queue', CardStatus.Todo, items(filler(4, 'Kafka'), 0), { priority: true }),
  card(B, 'Event-driven patterns', 'lb-arch', CardStatus.Todo, items(filler(4, 'Event-driven'), 0), { priority: true }),
  card(B, 'Testing', 'lb-more', CardStatus.Todo, items(filler(2, 'Testing'), 0)),
  card(
    B,
    'Event loop & bất đồng bộ',
    'lb-js',
    CardStatus.Learning,
    items(
      [
        'Call stack, heap, Node APIs, callback queue',
        'Microtask vs macrotask',
        'Các phase event loop; nextTick chạy trước Promise',
        'Đoán thứ tự log setTimeout / Promise / nextTick / setImmediate',
        'Blocking event loop và cách xử lý',
      ],
      3,
    ),
    {
      priority: true,
      confidence: Confidence.Okay,
      updatedAt: todayAt(14, 5),
      note:
        'Thứ tự: sync → process.nextTick → Promise (microtask) → timers → I/O → setImmediate.\n' +
        'Ví dụ BIDU: JSON.parse file export lớn làm block event loop → chuyển sang stream.',
    },
  ),
  card(B, 'Data modeling', 'lb-mongo', CardStatus.Learning, items(filler(4, 'Data modeling'), 2), { priority: true }),
  card(B, 'Webhook', 'lb-api', CardStatus.Learning, items(filler(4, 'Webhook'), 1), {
    priority: true,
    note: 'Ký HMAC, retry có backoff, idempotency key.',
  }),
  card(B, 'Promise & async/await', 'lb-js', CardStatus.Review, items(filler(5, 'Promise'), 4), {
    priority: true,
    note: 'Promise.all vs allSettled vs race.',
  }),
  card(B, 'TypeScript', 'lb-js', CardStatus.Review, items(filler(5, 'TypeScript'), 3)),
  card(B, 'Index & hiệu năng', 'lb-mongo', CardStatus.Mastered, items(filler(5, 'Index'), 5), {
    priority: true,
    confidence: Confidence.Good,
    note: 'Compound index theo ESR: Equality → Sort → Range.',
    updatedAt: todayAt(11, 30),
  }),
  card(B, 'Aggregation', 'lb-mongo', CardStatus.Mastered, items(filler(2, 'Aggregation'), 2)),

  card('b-system', 'Rate limiting', 'lb-sd-theory', CardStatus.Todo, items(
    [
      'Token bucket vs sliding window',
      'Rate limit theo user và theo IP',
      'Lưu bộ đếm trên Redis',
      'Trả 429 và header Retry-After',
    ],
    0,
  ), { priority: true, updatedAt: daysAgo(1) }),
  card('b-system', 'Thiết kế URL shortener', 'lb-sd-design', CardStatus.Learning, items(filler(4, 'URL shortener'), 2)),
  card('b-system', 'CAP theorem', 'lb-sd-interview', CardStatus.Mastered, items(filler(3, 'CAP'), 3)),
  card('b-english', 'Giới thiệu bản thân', 'lb-en-speak', CardStatus.Learning, items(filler(4, 'Intro'), 1)),
  card('b-english', 'Kể về dự án khó nhất', 'lb-en-speak', CardStatus.Todo, items(filler(3, 'Project'), 0)),
]

export const activities: Activity[] = [
  {
    _id: 'a1',
    action: ActivityAction.ChecklistTicked,
    cardTitle: 'Event loop & bất đồng bộ',
    boardId: B,
    boardTitle: 'Ôn tập Backend Middle',
    detail: { count: 2 },
    createdAt: todayAt(14, 5),
  },
  {
    _id: 'a2',
    action: ActivityAction.CardMoved,
    cardTitle: 'Index & hiệu năng',
    boardId: B,
    boardTitle: 'Ôn tập Backend Middle',
    detail: { status: CardStatus.Mastered },
    createdAt: todayAt(11, 30),
  },
  {
    _id: 'a3',
    action: ActivityAction.CardCreated,
    cardTitle: 'Rate limiting',
    boardId: 'b-system',
    boardTitle: 'System Design',
    detail: {},
    createdAt: daysAgo(1, 20),
  },
]

/** Thẻ mẫu cho template "Sao chép lộ trình Backend" */
export const BACKEND_TEMPLATE = cards.filter((c) => c.boardId === B)
