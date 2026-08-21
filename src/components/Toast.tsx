import React, { useEffect } from 'react';
import { CheckCircle2, AlertTriangle, Info, XCircle, X } from 'lucide-react';
import { ToastNotification } from '../types';

interface ToastProps {
  toast: ToastNotification | null;
  onClose: () => void;
}

export const Toast: React.FC<ToastProps> = ({ toast, onClose }) => {
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => {
      onClose();
    }, 4000);
    return () => clearTimeout(timer);
  }, [toast, onClose]);

  if (!toast) return null;

  const getToastStyle = () => {
    switch (toast.type) {
      case 'success':
        return {
          bg: 'bg-emerald-900/95 text-emerald-100 border-emerald-700',
          icon: <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />,
        };
      case 'warning':
        return {
          bg: 'bg-amber-900/95 text-amber-100 border-amber-700',
          icon: <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />,
        };
      case 'error':
        return {
          bg: 'bg-red-900/95 text-red-100 border-red-700',
          icon: <XCircle className="w-5 h-5 text-red-400 shrink-0" />,
        };
      case 'info':
      default:
        return {
          bg: 'bg-slate-900/95 text-slate-100 border-slate-700',
          icon: <Info className="w-5 h-5 text-indigo-400 shrink-0" />,
        };
    }
  };

  const style = getToastStyle();

  return (
    <div className="fixed bottom-6 right-6 z-50 animate-bounce-short">
      <div className={`flex items-center gap-3 px-4 py-3 rounded-lg border shadow-xl max-w-md ${style.bg}`}>
        {style.icon}
        <span className="text-sm font-medium pr-2">{toast.message}</span>
        <button
          onClick={onClose}
          className="text-slate-400 hover:text-white p-1 rounded-md transition-colors ml-auto"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
