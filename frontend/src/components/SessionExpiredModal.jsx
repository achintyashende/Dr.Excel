import { ShieldAlert, LogOut } from 'lucide-react'

export default function SessionExpiredModal({ open, status, message, onConfirm }) {
  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="session-expired-title"
    >
      {/* Backdrop */}
      <div className="fixed inset-0 bg-slate-900/65 backdrop-blur-xs" />

      {/* Card */}
      <div className="relative z-10 w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-100 p-6 space-y-4">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
            <ShieldAlert size={22} />
          </div>
          <div className="space-y-1">
            <h3
              id="session-expired-title"
              className="text-lg font-bold text-slate-800"
            >
              Session Expired
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              {message ||
                'Your session has expired. Please log out and log in again to continue.'}
            </p>
            {status && (
              <p className="text-xs text-slate-400 pt-1">
                Error code: {status}
              </p>
            )}
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100">
          <button
            type="button"
            onClick={onConfirm}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-700 hover:bg-blue-800 text-white font-semibold text-sm rounded-xl transition-colors shadow-sm"
          >
            <LogOut size={16} />
            Log Out &amp; Login Again
          </button>
        </div>
      </div>
    </div>
  )
}
