import { KeyRound, Plus, Copy, Check } from 'lucide-react'
import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase'

function generateCode() {
  return Math.random().toString(36).substring(2, 10).toUpperCase()
}

interface CodeEntry {
  code: string
  is_used: boolean
  created_at: string
}

export default function AdminCodesPage() {
  const [codes, setCodes] = useState<CodeEntry[]>([])
  const [fetching, setFetching] = useState(true)
  const [loading, setLoading] = useState(false)
  const [copiedCode, setCopiedCode] = useState<string | null>(null)

  const fetchCodes = useCallback(async () => {
    setFetching(true)
    const { data } = await supabase
      .from('verification_codes')
      .select('code, is_used, created_at')
      .order('created_at', { ascending: false })
    if (data) setCodes(data as CodeEntry[])
    setFetching(false)
  }, [])

  useEffect(() => {
    fetchCodes()
  }, [fetchCodes])

  const handleGenerate = async () => {
    setLoading(true)
    const newCode = generateCode()

    const { data, error } = await supabase
      .from('verification_codes')
      .insert({ code: newCode })
      .select()
      .single()

    if (!error && data) {
      setCodes((prev) => [data as CodeEntry, ...prev])
    }
    setLoading(false)
  }

  const copyToClipboard = async (code: string) => {
    await navigator.clipboard.writeText(code)
    setCopiedCode(code)
    setTimeout(() => setCopiedCode(null), 2000)
  }

  return (
    <div className="px-4 pt-6 pb-4 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Verification Codes</h1>
          <p className="page-subtitle">Generate codes for teacher registration.</p>
        </div>
        <button
          onClick={handleGenerate}
          disabled={loading}
          className="flex items-center gap-1.5 bg-brand-blue text-white text-sm font-semibold px-3 py-2 rounded-xl hover:bg-brand-blue-light transition-colors disabled:opacity-50"
        >
          <Plus size={16} />
          Generate
        </button>
      </div>

      {fetching ? (
        <div className="card flex flex-col items-center py-12 text-center">
          <div className="w-8 h-8 border-2 border-brand-blue border-t-transparent rounded-full animate-spin mb-3" />
          <p className="text-sm text-gray-400">Loading codes…</p>
        </div>
      ) : codes.length === 0 ? (
        <div className="card flex flex-col items-center py-12 text-center">
          <KeyRound size={44} className="text-gray-200 mb-3" />
          <p className="text-sm font-medium text-gray-500">No codes yet</p>
          <p className="text-xs text-gray-400 mt-1">
            Tap Generate to create a new teacher verification code.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {codes.map((entry) => (
            <div key={entry.code} className="card flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${
                    entry.is_used ? 'bg-gray-300' : 'bg-green-500'
                  }`}
                />
                <span className="font-mono font-semibold text-gray-800 tracking-widest">
                  {entry.code}
                </span>
              </div>
              <div className="flex items-center gap-2">
                {entry.is_used ? (
                  <span className="text-xs text-gray-400 font-medium">Used</span>
                ) : (
                  <button
                    onClick={() => copyToClipboard(entry.code)}
                    className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors text-gray-500"
                    title="Copy code"
                  >
                    {copiedCode === entry.code ? (
                      <Check size={16} className="text-green-500" />
                    ) : (
                      <Copy size={16} />
                    )}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
