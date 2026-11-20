import { useEffect } from 'react';
import { CircleCheck, CircleX, X } from 'lucide-react';

const Toast = ({ message, type = 'success', onClose }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 4000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const isError = type === 'error';
  const Icon = isError ? CircleX : CircleCheck;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed right-4 top-4 z-[60] flex max-w-sm items-center gap-2.5 rounded-md px-3.5 py-2.5 text-[12.5px] font-medium text-white shadow-lg ${
        isError ? 'bg-alert' : 'bg-pine'
      }`}
    >
      <Icon className="h-4 w-4 flex-none" aria-hidden="true" />
      <span className="flex-1">{message}</span>
      <button type="button" onClick={onClose} aria-label="Dismiss notification" className="opacity-70 hover:opacity-100">
        <X className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
};

export default Toast;
