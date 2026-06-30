import { Download, RefreshCw, X } from 'lucide-react'
import { useSWUpdate, useInstallPrompt } from '@/hooks/usePWA'

export default function PWANotifications() {
  const { needRefresh, updateServiceWorker } = useSWUpdate()
  const { installable, install, dismiss } = useInstallPrompt()

  if (needRefresh) {
    return (
      <div className="fixed bottom-20 left-4 right-4 z-50 bg-brand-blue text-white rounded-2xl shadow-lg px-4 py-3 flex items-center gap-3 max-w-md mx-auto">
        <RefreshCw size={18} className="flex-shrink-0" />
        <p className="flex-1 text-sm font-medium">Bagong update! I-refresh para makita.</p>
        <button
          onClick={() => updateServiceWorker(true)}
          className="bg-white text-brand-blue text-xs font-bold px-3 py-1.5 rounded-xl flex-shrink-0 hover:bg-blue-50 transition-colors"
        >
          I-refresh
        </button>
      </div>
    )
  }

  if (installable) {
    return (
      <div className="fixed bottom-20 left-4 right-4 z-50 bg-white border border-gray-100 rounded-2xl shadow-lg px-4 py-3 flex items-center gap-3 max-w-md mx-auto">
        <div className="w-10 h-10 bg-brand-blue rounded-xl flex items-center justify-center flex-shrink-0">
          <Download size={18} className="text-white" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-gray-800">I-install ang Kamay Aral</p>
          <p className="text-xs text-gray-400">Mag-aral kahit offline!</p>
        </div>
        <div className="flex gap-2 flex-shrink-0">
          <button
            onClick={dismiss}
            className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
            aria-label="Dismiss"
          >
            <X size={16} className="text-gray-400" />
          </button>
          <button
            onClick={install}
            className="bg-brand-blue text-white text-xs font-bold px-3 py-1.5 rounded-xl hover:bg-blue-700 transition-colors"
          >
            I-install
          </button>
        </div>
      </div>
    )
  }

  return null
}
