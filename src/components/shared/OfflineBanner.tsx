import { WifiOff } from 'lucide-react'
import { useNetworkStatus } from '@/hooks/usePWA'

export default function OfflineBanner() {
  const isOnline = useNetworkStatus()

  if (isOnline) return null

  return (
    <div
      className="fixed top-0 left-0 right-0 z-[100] flex items-center justify-center gap-2 bg-amber-500 text-white text-xs font-semibold py-2 px-4"
      role="alert"
    >
      <WifiOff size={14} />
      Offline — some features may not be available
    </div>
  )
}
