import { useState, useEffect } from 'react'
import { useRegisterSW } from 'virtual:pwa-register/react'

const INSTALL_DISMISSED_KEY = 'pwa_install_dismissed_until'
const DISMISS_DURATION_MS = 7 * 24 * 60 * 60 * 1000 // 7 days

export function useNetworkStatus() {
  const [isOnline, setIsOnline] = useState(navigator.onLine)

  useEffect(() => {
    const on = () => setIsOnline(true)
    const off = () => setIsOnline(false)
    window.addEventListener('online', on)
    window.addEventListener('offline', off)
    return () => {
      window.removeEventListener('online', on)
      window.removeEventListener('offline', off)
    }
  }, [])

  return isOnline
}

export function useSWUpdate() {
  const {
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegisterSW()

  return { needRefresh, updateServiceWorker }
}

export function useInstallPrompt() {
  const [installable, setInstallable] = useState(false)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [deferred, setDeferred] = useState<any>(null)

  useEffect(() => {
    const dismissed = localStorage.getItem(INSTALL_DISMISSED_KEY)
    if (dismissed && Date.now() < Number(dismissed)) return

    const handler = (e: Event) => {
      e.preventDefault()
      setDeferred(e)
      setInstallable(true)
    }
    window.addEventListener('beforeinstallprompt', handler)
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  const install = async () => {
    if (!deferred) return
    deferred.prompt()
    const { outcome } = await deferred.userChoice
    if (outcome === 'accepted') {
      setInstallable(false)
      setDeferred(null)
    }
  }

  const dismiss = () => {
    setInstallable(false)
    localStorage.setItem(INSTALL_DISMISSED_KEY, String(Date.now() + DISMISS_DURATION_MS))
  }

  return { installable, install, dismiss }
}
