import { useParams } from 'react-router'
import { CardDetailDialog } from '../features/boards/components/card-detail-dialog.tsx'

export function CardDetailPage() {
  const { boardId = '', cardId = '' } = useParams()
  return <CardDetailDialog key={cardId} boardId={boardId} cardId={cardId} />
}
