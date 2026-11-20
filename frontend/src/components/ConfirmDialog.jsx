import { CircleAlert } from 'lucide-react';
import Modal from './Modal';

const ConfirmDialog = ({
  open,
  title,
  message,
  confirmLabel = 'Delete',
  loadingLabel = 'Deleting…',
  loading,
  onConfirm,
  onCancel,
}) => (
  <Modal open={open} title={title} onClose={onCancel}>
    <div className="flex gap-3.5">
      <div className="flex h-9 w-9 flex-none items-center justify-center rounded-full bg-alert-tint">
        <CircleAlert className="h-4 w-4 text-alert" aria-hidden="true" />
      </div>
      <p className="pt-1.5 text-[13px] leading-relaxed text-ink-soft">{message}</p>
    </div>

    <div className="mt-5 flex justify-end gap-2">
      <button type="button" className="btn-ghost" onClick={onCancel} disabled={loading}>
        Cancel
      </button>
      <button type="button" className="btn-danger" onClick={onConfirm} disabled={loading}>
        {loading ? loadingLabel : confirmLabel}
      </button>
    </div>
  </Modal>
);

export default ConfirmDialog;
