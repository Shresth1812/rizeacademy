import React from 'react';
import { useApp } from '../context/AppContext';
import { CheckCircle, XCircle, AlertTriangle, Info, X } from 'lucide-react';

export const ToastContainer = () => {
  const { toasts, removeToast } = useApp();

  return (
    <div className="fixed top-5 right-5 z-[9999] flex flex-col gap-3 w-full max-w-sm pointer-events-none">
      {toasts.map((toast) => {
        const isSuccess = toast.type === 'success';
        const isError = toast.type === 'error';
        const isWarning = toast.type === 'warning';
        
        let bgColor = 'bg-white';
        let borderColor = 'border-slate-100';
        let textColor = 'text-slate-800';
        let Icon = Info;
        let iconColor = 'text-indigo-500';

        if (isSuccess) {
          bgColor = 'bg-emerald-50';
          borderColor = 'border-emerald-200';
          textColor = 'text-emerald-900';
          Icon = CheckCircle;
          iconColor = 'text-emerald-600';
        } else if (isError) {
          bgColor = 'bg-rose-50';
          borderColor = 'border-rose-200';
          textColor = 'text-rose-900';
          Icon = XCircle;
          iconColor = 'text-rose-600';
        } else if (isWarning) {
          bgColor = 'bg-amber-50';
          borderColor = 'border-amber-200';
          textColor = 'text-amber-900';
          Icon = AlertTriangle;
          iconColor = 'text-amber-600';
        }

        return (
          <div
            key={toast.id}
            className={`flex items-start gap-3 p-4 rounded-xl border ${bgColor} ${borderColor} ${textColor} shadow-lg pointer-events-auto transition-all duration-300 transform translate-y-0 scale-100 animate-slide-in`}
            style={{
              animation: 'fadeIn 0.2s ease-out forwards'
            }}
          >
            <Icon className={`w-5 h-5 shrink-0 ${iconColor} mt-0.5`} />
            <div className="flex-1 text-sm font-medium leading-relaxed">{toast.message}</div>
            <button
              onClick={() => removeToast(toast.id)}
              className="p-0.5 rounded-lg hover:bg-slate-900/5 transition-colors text-slate-400 hover:text-slate-700 shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
