import type { ReactNode } from 'react'
import { ActivityAction, CARD_STATUS_LABEL } from '../enums.ts'
import type { Activity } from '../types.ts'

/** Câu mô tả 1 hoạt động, tên thẻ in đậm */
export function renderActivityText(activity: Activity): ReactNode {
  const card = <b>{activity.cardTitle}</b>
  switch (activity.action) {
    case ActivityAction.ChecklistTicked:
      return (
        <>
          Tick {activity.detail.count ?? 1} mục trong {card}
        </>
      )
    case ActivityAction.CardMoved:
      return (
        <>
          Chuyển {card} sang {activity.detail.status ? CARD_STATUS_LABEL[activity.detail.status] : 'cột khác'}
        </>
      )
    case ActivityAction.CardCreated:
      return <>Thêm thẻ {card}</>
  }
}
