// Type response — GIẢ ĐỊNH, khớp lại theo file handoff API của BE.
import type {
  ActivityAction,
  BoardColor,
  BoardTemplate,
  CardStatus,
  Confidence,
  LabelColor,
} from './enums.ts'

export interface Label {
  _id: string
  name: string
  color: LabelColor
}

export interface BoardSummary {
  _id: string
  title: string
  color: BoardColor
  cardCount: number
  /** 0–100 */
  masteredPercent: number
}

export interface Board {
  _id: string
  title: string
  description: string
  color: BoardColor
  labels: Label[]
  /** số mục checklist đã tick / tổng của cả board */
  progress: { done: number; total: number }
  createdAt: string
  updatedAt: string
}

export interface ChecklistItem {
  _id: string
  text: string
  done: boolean
}

export interface Card {
  _id: string
  boardId: string
  title: string
  labelId: string | null
  status: CardStatus
  priority: boolean
  confidence: Confidence | null
  checklist: ChecklistItem[]
  note: string
  updatedAt: string
}

export interface Activity {
  _id: string
  action: ActivityAction
  cardTitle: string
  boardId: string
  boardTitle: string
  detail: { count?: number; status?: CardStatus }
  createdAt: string
}

export interface BoardLabelInput {
  _id?: string
  name: string
  color: LabelColor
}

export interface CreateBoardBody {
  title: string
  description: string
  color: BoardColor
  labels: BoardLabelInput[]
  template: BoardTemplate
}

export type UpdateBoardBody = Omit<CreateBoardBody, 'template'>

export interface CardBody {
  title: string
  labelId: string | null
  status: CardStatus
  priority: boolean
  /** Sửa thẻ: mục giữ nguyên chữ thì BE giữ trạng thái tick */
  checklist: string[]
}

export type UpdateCardBody = Partial<CardBody> & {
  note?: string
  confidence?: Confidence | null
}

export interface CardFilter {
  q?: string
  label?: string
  priority?: boolean
}
