import { z } from 'zod'
import { BoardColor, BoardTemplate, LabelColor } from '../enums.ts'
import type { Board, CreateBoardBody, UpdateBoardBody } from '../types.ts'

// Ràng buộc GIẢ ĐỊNH — khớp lại DTO BE khi có handoff.
export const BOARD_LABEL_MAX = 10

export const BoardFormSchema = z.object({
  title: z.string().trim().min(1, 'Bắt buộc').max(100, 'Tối đa 100 ký tự'),
  description: z.string().trim().max(300, 'Tối đa 300 ký tự'),
  color: z.enum(BoardColor),
  labels: z
    .array(
      z.object({
        labelId: z.string().optional(),
        name: z.string().trim().min(1, 'Bắt buộc').max(30, 'Tối đa 30 ký tự'),
        color: z.enum(LabelColor),
      }),
    )
    .max(BOARD_LABEL_MAX, `Tối đa ${BOARD_LABEL_MAX} nhãn`),
  template: z.enum(BoardTemplate),
})
export type BoardFormValues = z.infer<typeof BoardFormSchema>

export const EMPTY_BOARD_FORM: BoardFormValues = {
  title: '',
  description: '',
  color: BoardColor.Blue,
  labels: [],
  template: BoardTemplate.Empty,
}

export function boardToFormValues(board: Board): BoardFormValues {
  return {
    title: board.title,
    description: board.description,
    color: board.color,
    labels: board.labels.map((l) => ({ labelId: l._id, name: l.name, color: l.color })),
    template: BoardTemplate.Empty,
  }
}

export function toUpdateBoardBody(values: BoardFormValues): UpdateBoardBody {
  return {
    title: values.title,
    description: values.description,
    color: values.color,
    labels: values.labels.map((l) => (l.labelId ? { _id: l.labelId, name: l.name, color: l.color } : { name: l.name, color: l.color })),
  }
}

export function toCreateBoardBody(values: BoardFormValues): CreateBoardBody {
  return { ...toUpdateBoardBody(values), template: values.template }
}
