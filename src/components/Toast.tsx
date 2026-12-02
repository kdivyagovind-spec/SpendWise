import { CheckCircle2, AlertCircle, X } from 'lucide-react';

export interface ToastMessage {
  id: number;
  type: 'success' | 'error';
  message: string;
}

interface ToastProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export function Toast({ toast, onDismiss }: ToastProps) {
  if (!toast) return null;

  const isSuccess = toast.type === 'success';

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 flex max-w-sm items-center gap-3 rounded-xl border border-[#E4E7F0] bg-white px-4 py-3 shadow-lg"
    >
      {isSuccess ? (
        <CheckCircle2
          className="h-5 w-5 shrink-0 text-[#16A34A]"
          aria-hidden="true"
        />
      ) : (
        <AlertCircle
          className="h-5 w-5 shrink-0 text-[#DC2626]"
          aria-hidden="true"
        />
      )}
      <p className="text-sm font-medium text-[#1E293B]">{toast.message}</p>
      <button
        type="button"
        onClick={onDismiss}
        className="ml-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[#64748B] hover:bg-[#F7F8FC] hover:text-[#1E293B]"
        aria-label="Dismiss notification"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
