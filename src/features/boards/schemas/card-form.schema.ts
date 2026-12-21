import { z } from 'zod'
import { CardStatus } from '../enums.ts'
import type { Card, CardBody } from '../types.ts'

// Ràng buộc GIẢ ĐỊNH — khớp lại DTO BE khi có handoff.
export const CHECKLIST_MAX = 30

export function parseChecklist(text: string): string[] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
}

export const CardFormSchema = z.object({
  title: z.string().trim().min(1, 'Bắt buộc').max(200, 'Tối đa 200 ký tự'),
  /** '' = không nhãn */
  labelId: z.string(),
  status: z.enum(CardStatus),
  priority: z.boolean(),
  checklistText: z
    .string()
    .refine((text) => parseChecklist(text).length <= CHECKLIST_MAX, `Tối đa ${CHECKLIST_MAX} mục`),
})
export type CardFormValues = z.infer<typeof CardFormSchema>

export function emptyCardForm(status: CardStatus = CardStatus.Todo): CardFormValues {
  return { title: '', labelId: '', status, priority: false, checklistText: '' }
}

export function cardToFormValues(card: Card): CardFormValues {
  return {
    title: card.title,
    labelId: card.labelId ?? '',
    status: card.status,
    priority: card.priority,
    checklistText: card.checklist.map((i) => i.text).join('\n'),
  }
}

export function toCardBody(values: CardFormValues): CardBody {
  return {
    title: values.title,
    labelId: values.labelId || null,
    status: values.status,
    priority: values.priority,
    checklist: parseChecklist(values.checklistText),
  }
}
