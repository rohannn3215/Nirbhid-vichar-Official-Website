import { AlertTriangle, ArrowLeft, Trash2 } from 'lucide-react';

interface UnsavedChangesModalProps {
  isOpen: boolean;
  onStay: () => void;
  onExit: () => void;
  title?: string;
  message?: string;
  stayText?: string;
  discardText?: string;
}

export function UnsavedChangesModal({
  isOpen,
  onStay,
  onExit,
  title = "Are you sure you want to go back?",
  message = "Your entered news data is not published yet. If you discard, all changes will be lost.",
  stayText = "Go Back to Article",
  discardText = "Discard & Leave"
}: UnsavedChangesModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[999] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in select-none">
      <div className="w-full max-w-md bg-white dark:bg-gray-900 rounded-3xl p-6 border border-gray-200 dark:border-white/10 shadow-2xl space-y-5 text-center">
        <div className="w-14 h-14 bg-red-100 dark:bg-red-900/30 text-brand-red rounded-full flex items-center justify-center mx-auto shadow-inner">
          <AlertTriangle className="w-7 h-7 animate-pulse" />
        </div>

        <div>
          <h3 className="text-xl font-black text-gray-900 dark:text-white">
            {title}
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 leading-relaxed">
            {message}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            type="button"
            onClick={onStay}
            className="flex-1 flex items-center justify-center gap-2 py-3 px-4 bg-brand-red hover:bg-brand-red-dark text-white font-bold text-sm rounded-xl transition-all shadow-lg shadow-brand-red/20 active:scale-95 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            {stayText}
          </button>
          <button
            type="button"
            onClick={onExit}
            className="flex-1 flex items-center justify-center gap-2 py-3 px-4 bg-gray-100 dark:bg-white/10 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20 dark:hover:text-red-400 text-gray-700 dark:text-gray-300 font-bold text-sm rounded-xl transition-all active:scale-95 border border-gray-200 dark:border-white/10 cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            {discardText}
          </button>
        </div>
      </div>
    </div>
  );
}
