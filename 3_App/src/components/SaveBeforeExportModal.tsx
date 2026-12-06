import { Button } from 'counterfoil-starter-kit'
import Modal from './Modal'

type SaveBeforeExportModalProps = {
  open: boolean
  bookTitle: string
  onClose: () => void
  onSave: () => void
}

export default function SaveBeforeExportModal({
  open,
  bookTitle,
  onClose,
  onSave,
}: SaveBeforeExportModalProps) {
  return (
    <Modal
      open={open}
      title="Save before exporting?"
      onClose={onClose}
      onOverlayClick={onClose}
      stickyFooter
      footer={
        <div className="modal-card__footer-actions">
          <Button variant="primary" size="md" width="fill" onClick={onSave}>
            Save and export
          </Button>
          <Button variant="tertiary" size="md" width="fill" onClick={onClose}>
            Cancel
          </Button>
        </div>
      }
    >
      <p data-component="SaveBeforeExportModal">
        Save your changes to {bookTitle} first so the exported copy matches what
        you see in the reader.
      </p>
    </Modal>
  )
}