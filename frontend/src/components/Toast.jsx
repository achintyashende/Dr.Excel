import { useEffect, useState } from 'react'
import { X, CheckCircle, AlertCircle } from 'lucide-react'

export default function Toast({ message, type = 'success', onClose }) {
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false)
      onClose?.()
    }, 3000)
    return () => clearTimeout(timer)
  }, [onClose])

  if (!visible) return null

  const styles =
    type === 'success'
      ? 'bg-green-50 border-green-400 text-green-800'
      : 'bg-red-50 border-red-400 text-red-800'

  const Icon = type === 'success' ? CheckCircle : AlertCircle

  return (
    <div className="fixed top-[max(1rem,env(safe-area-inset-top))] left-4 right-4 sm:left-auto sm:right-4 sm:max-w-md z-50 animate-slide-in">
      <div
        className={`flex items-start sm:items-center gap-3 px-4 py-3 rounded-xl border shadow-lg ${styles}`}
      >
        <Icon size={18} className="shrink-0 mt-0.5 sm:mt-0" />
        <span className="text-sm font-medium flex-1 leading-snug">{message}</span>
        <button
          onClick={() => {
            setVisible(false)
            onClose?.()
          }}
          aria-label="Close notification"
          className="ml-1 p-1 -mr-1 hover:opacity-70 shrink-0"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  )
}
