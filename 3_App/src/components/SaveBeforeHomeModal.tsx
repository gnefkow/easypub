import { Button } from 'counterfoil-starter-kit'
import Modal from './Modal'

type SaveBeforeHomeModalProps = {
  open: boolean
  changeCount: number
  bookTitle: string
  onClose: () => void
  onSave: () => void
  onDiscard: () => void
}

export default function SaveBeforeHomeModal({
  open,
  changeCount,
  bookTitle,
  onClose,
  onSave,
  onDiscard,
}: SaveBeforeHomeModalProps) {
  const changeLabel = changeCount === 1 ? 'change' : 'changes'

  return (
    <Modal
      open={open}
      title="Save your changes?"
      onClose={onClose}
      onOverlayClick={onClose}
      stickyFooter
      footer={
        <div className="modal-card__footer-actions">
          <Button variant="primary" size="md" width="fill" onClick={onSave}>
            Save Changes
          </Button>
          <Button variant="tertiary" size="md" width="fill" onClick={onDiscard}>
            No, discard {changeCount} {changeLabel}.
          </Button>
        </div>
      }
    >
      <p data-component="SaveBeforeHomeModal">
        Would you like to save {changeCount} {changeLabel} to {bookTitle} before
        returning to the home page?
      </p>
    </Modal>
  )
}