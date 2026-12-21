// Enum của feature boards — GIẢ ĐỊNH giá trị BE, khớp lại theo handoff API.

/** 4 cột cố định của board */
export const CardStatus = {
  Todo: 'todo',
  Learning: 'learning',
  Review: 'review',
  Mastered: 'mastered',
} as const
export type CardStatus = (typeof CardStatus)[keyof typeof CardStatus]

export const CARD_STATUS_ORDER: CardStatus[] = [
  CardStatus.Todo,
  CardStatus.Learning,
  CardStatus.Review,
  CardStatus.Mastered,
]

export const CARD_STATUS_LABEL: Record<CardStatus, string> = {
  [CardStatus.Todo]: 'Cần ôn',
  [CardStatus.Learning]: 'Đang ôn',
  [CardStatus.Review]: 'Cần ôn lại',
  [CardStatus.Mastered]: 'Đã nắm chắc',
}

export const BoardColor = {
  Blue: 'blue',
  Green: 'green',
  Orange: 'orange',
  Red: 'red',
  Pink: 'pink',
  Gray: 'gray',
} as const
export type BoardColor = (typeof BoardColor)[keyof typeof BoardColor]

export const BOARD_COLOR_HEX: Record<BoardColor, string> = {
  [BoardColor.Blue]: '#1f5fa8',
  [BoardColor.Green]: '#1f845a',
  [BoardColor.Orange]: '#c25100',
  [BoardColor.Red]: '#c9372c',
  [BoardColor.Pink]: '#ae4787',
  [BoardColor.Gray]: '#626f86',
}

export const BOARD_COLOR_LABEL: Record<BoardColor, string> = {
  [BoardColor.Blue]: 'Xanh dương',
  [BoardColor.Green]: 'Xanh lá',
  [BoardColor.Orange]: 'Cam',
  [BoardColor.Red]: 'Đỏ',
  [BoardColor.Pink]: 'Hồng',
  [BoardColor.Gray]: 'Xám',
}

export const LabelColor = {
  Red: 'red',
  Green: 'green',
  Blue: 'blue',
  Yellow: 'yellow',
  Teal: 'teal',
  Pink: 'pink',
  Gray: 'gray',
} as const
export type LabelColor = (typeof LabelColor)[keyof typeof LabelColor]

export const LABEL_COLOR_STYLE: Record<LabelColor, { bg: string; fg: string; name: string }> = {
  [LabelColor.Red]: { bg: '#c9372c', fg: '#ffffff', name: 'Đỏ' },
  [LabelColor.Green]: { bg: '#1f845a', fg: '#ffffff', name: 'Xanh lá' },
  [LabelColor.Blue]: { bg: '#0055cc', fg: '#ffffff', name: 'Xanh dương' },
  [LabelColor.Yellow]: { bg: '#e2b203', fg: '#172b4d', name: 'Vàng' },
  [LabelColor.Teal]: { bg: '#206a83', fg: '#ffffff', name: 'Xanh ngọc' },
  [LabelColor.Pink]: { bg: '#ae4787', fg: '#ffffff', name: 'Hồng' },
  [LabelColor.Gray]: { bg: '#626f86', fg: '#ffffff', name: 'Xám' },
}

export const LABEL_COLOR_ORDER = Object.values(LabelColor)

export const BoardTemplate = {
  Empty: 'empty',
  BackendRoadmap: 'backend_roadmap',
} as const
export type BoardTemplate = (typeof BoardTemplate)[keyof typeof BoardTemplate]

export const BOARD_TEMPLATE_LABEL: Record<BoardTemplate, string> = {
  [BoardTemplate.Empty]: 'Board trống',
  [BoardTemplate.BackendRoadmap]: 'Sao chép lộ trình Backend (33 thẻ)',
}

export const Confidence = {
  Unknown: 1,
  Vague: 2,
  Okay: 3,
  Good: 4,
  Solid: 5,
} as const
export type Confidence = (typeof Confidence)[keyof typeof Confidence]

export const CONFIDENCE_LABEL: Record<Confidence, string> = {
  [Confidence.Unknown]: 'Chưa biết',
  [Confidence.Vague]: 'Mơ hồ',
  [Confidence.Okay]: 'Tạm ổn',
  [Confidence.Good]: 'Khá chắc',
  [Confidence.Solid]: 'Rất chắc',
}

export const CONFIDENCE_ORDER = Object.values(Confidence)

export const ActivityAction = {
  ChecklistTicked: 'checklist_ticked',
  CardMoved: 'card_moved',
  CardCreated: 'card_created',
} as const
export type ActivityAction = (typeof ActivityAction)[keyof typeof ActivityAction]

/** Search param trên URL của board */
export const BoardSearchParam = {
  Query: 'q',
  Label: 'label',
  Priority: 'priority',
  Status: 'status',
} as const
