import { describe, expect, it } from 'vitest'
import { BoardColor, BoardTemplate, CardStatus, LabelColor } from '../enums.ts'
import { BoardFormSchema, toCreateBoardBody } from './board-form.schema.ts'
import { CardFormSchema, emptyCardForm, parseChecklist, toCardBody } from './card-form.schema.ts'

describe('BoardFormSchema', () => {
  it('[AC-BRD-06] tên trống → "Bắt buộc"', () => {
    const result = BoardFormSchema.safeParse({
      title: '   ',
      description: '',
      color: BoardColor.Blue,
      labels: [],
      template: BoardTemplate.Empty,
    })
    expect(result.success).toBe(false)
    expect(result.error?.issues[0]).toMatchObject({ path: ['title'], message: 'Bắt buộc' })
  })

  it('toCreateBoardBody giữ _id nhãn cũ, bỏ với nhãn mới', () => {
    const body = toCreateBoardBody({
      title: 'A',
      description: '',
      color: BoardColor.Green,
      labels: [
        { labelId: 'l1', name: 'Cũ', color: LabelColor.Red },
        { name: 'Mới', color: LabelColor.Blue },
      ],
      template: BoardTemplate.BackendRoadmap,
    })
    expect(body.labels).toEqual([
      { _id: 'l1', name: 'Cũ', color: LabelColor.Red },
      { name: 'Mới', color: LabelColor.Blue },
    ])
    expect(body.template).toBe(BoardTemplate.BackendRoadmap)
  })
})

describe('CardFormSchema', () => {
  it('[AC-CARD-07] tiêu đề trống → "Bắt buộc"', () => {
    const result = CardFormSchema.safeParse(emptyCardForm())
    expect(result.error?.issues[0]).toMatchObject({ path: ['title'], message: 'Bắt buộc' })
  })

  it('checklist: mỗi dòng không rỗng là 1 mục, tối đa 30', () => {
    expect(parseChecklist(' a \n\n b\n')).toEqual(['a', 'b'])
    const tooMany = Array.from({ length: 31 }, (_, i) => `m${i}`).join('\n')
    expect(CardFormSchema.safeParse({ ...emptyCardForm(), title: 'x', checklistText: tooMany }).success).toBe(false)
  })

  it('toCardBody: labelId rỗng → null', () => {
    expect(toCardBody({ ...emptyCardForm(CardStatus.Learning), title: 'T', checklistText: 'a\nb' })).toEqual({
      title: 'T',
      labelId: null,
      status: CardStatus.Learning,
      priority: false,
      checklist: ['a', 'b'],
    })
  })
})
