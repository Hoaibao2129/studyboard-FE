import { useParams } from 'react-router'
import { CardFormDialog } from '../features/boards/components/card-form-dialog.tsx'

/** cards/new (thêm) · cards/:cardId/edit (sửa) */
export function CardFormPage() {
  const { boardId = '', cardId } = useParams()
  return <CardFormDialog key={cardId ?? 'new'} boardId={boardId} cardId={cardId} />
}
