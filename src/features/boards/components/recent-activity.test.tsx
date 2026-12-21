import { screen } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { server } from '../../../test/msw/server.ts'
import { renderRoute } from '../../../test/render.tsx'
import { ActivityAction, CardStatus } from '../enums.ts'
import type { Activity } from '../types.ts'
import { RecentActivity } from './recent-activity.tsx'

const yesterday = new Date()
yesterday.setDate(yesterday.getDate() - 1)

const activities: Activity[] = [
  {
    _id: 'a1',
    action: ActivityAction.CardMoved,
    cardTitle: 'Index & hiệu năng',
    boardId: 'b1',
    boardTitle: 'Ôn tập Backend Middle',
    detail: { status: CardStatus.Mastered },
    createdAt: new Date().toISOString(),
  },
  {
    _id: 'a2',
    action: ActivityAction.CardCreated,
    cardTitle: 'Rate limiting',
    boardId: 'b2',
    boardTitle: 'System Design',
    detail: {},
    createdAt: yesterday.toISOString(),
  },
]

describe('RecentActivity', () => {
  it('[AC-BRD-05] hiện câu hoạt động kèm board · thời gian', async () => {
    server.use(http.get('*/activities', () => HttpResponse.json(activities)))
    renderRoute(<RecentActivity />)

    const items = await screen.findAllByRole('listitem')
    expect(items[0]).toHaveTextContent('Chuyển Index & hiệu năng sang Đã nắm chắc')
    expect(items[1]).toHaveTextContent('Thêm thẻ Rate limiting')
    expect(items[1]).toHaveTextContent('System Design · Hôm qua')
  })

  it('[AC-BRD-05] không có hoạt động → "Chưa có hoạt động nào"', async () => {
    server.use(http.get('*/activities', () => HttpResponse.json([])))
    renderRoute(<RecentActivity />)

    expect(await screen.findByText('Chưa có hoạt động nào')).toBeInTheDocument()
  })
})
