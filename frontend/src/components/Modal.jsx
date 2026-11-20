import { X } from 'lucide-react';

const Modal = ({ open, title, description, onClose, footer, children }) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-[rgba(20,33,28,0.45)] p-4 sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <button type="button" aria-label="Close dialog" className="absolute inset-0 cursor-default" onClick={onClose} />

      <div className="relative z-10 w-full max-w-lg rounded-[10px] border border-line bg-surface shadow-xl">
        <div className="flex items-start justify-between gap-4 border-b border-line-soft px-5 py-4">
          <div className="min-w-0">
            <h2 className="text-[15px] font-semibold text-ink">{title}</h2>
            {description && <p className="mt-1 text-xs text-muted">{description}</p>}
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="icon-btn -mr-1 -mt-1">
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="px-5 py-4">{children}</div>

        {footer && (
          <div className="flex items-center justify-end gap-2 border-t border-line-soft px-5 py-3.5">{footer}</div>
        )}
      </div>
    </div>
  );
};

export default Modal;
