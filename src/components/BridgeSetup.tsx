import { useEffect, useState } from 'react'
import type { ConnectionStatus } from '../hooks/useHueBridge'

export interface BridgeSetupProps {
  status: ConnectionStatus
  error: string | null
  needsCertAcceptance: boolean
  certUrl: string | null
  onDiscover: () => void
  onPair: () => void
  onManualIp: (ip: string) => void
}

function StatusDot({ status }: { status: ConnectionStatus }) {
  const colors: Record<ConnectionStatus, string> = {
    disconnected: 'bg-red-500',
    discovering: 'bg-yellow-500 animate-pulse',
    pairing: 'bg-amber-400 animate-pulse',
    connected: 'bg-green-500',
  }

  return <span className={`inline-block h-2.5 w-2.5 rounded-full ${colors[status]}`} />
}

function StatusMessage({ status }: { status: ConnectionStatus }) {
  const messages: Record<ConnectionStatus, string> = {
    disconnected: 'Not connected',
    discovering: 'Searching for your Hue Bridge...',
    pairing: 'Press the button on your Hue Bridge',
    connected: 'Connected',
  }

  return <p className="mt-2 text-base text-white/60">{messages[status]}</p>
}

export function BridgeSetup({
  status,
  error,
  needsCertAcceptance,
  certUrl,
  onDiscover,
  onPair,
  onManualIp,
}: BridgeSetupProps) {
  const [manualIp, setManualIp] = useState('')
  // Auto-discover on mount
  useEffect(() => {
    if (status === 'disconnected' && !error) {
      onDiscover()
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Auto-start pairing when bridge is found
  useEffect(() => {
    if (status === 'pairing' && !needsCertAcceptance) {
      onPair()
    }
  }, [status, needsCertAcceptance]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="flex min-h-svh items-center justify-center p-4">
      <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-white/5 p-8 text-center backdrop-blur-xl">
        {/* Bridge icon */}
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-white/5">
          <svg
            className="h-10 w-10 text-white/60"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M8.288 15.038a5.25 5.25 0 0 1 7.424 0M5.106 11.856c3.807-3.808 9.98-3.808 13.788 0M1.924 8.674c5.565-5.565 14.587-5.565 20.152 0M12 20.5h.01"
            />
          </svg>
        </div>

        <h1 className="text-2xl font-bold text-white">Hue Controller</h1>

        <div className="mt-4 flex items-center justify-center gap-2">
          <StatusDot status={status} />
          <StatusMessage status={status} />
        </div>

        {/* Pairing animation */}
        {status === 'pairing' && !needsCertAcceptance && (
          <div className="mt-6">
            <div className="mx-auto h-24 w-24 rounded-2xl border-2 border-dashed border-amber-400/40 p-2">
              <div className="flex h-full w-full items-center justify-center rounded-xl bg-amber-400/10">
                <svg
                  className="h-8 w-8 animate-bounce text-amber-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={2}
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M15.042 21.672 13.684 16.6m0 0-2.51 2.225.569-9.47 5.227 7.917-3.286-.672ZM12 2.25V4.5m5.834.166-1.591 1.591M20.25 10.5H18M7.757 14.743l-1.59 1.59M6 10.5H3.75m4.007-4.243-1.59-1.59"
                  />
                </svg>
              </div>
            </div>
            <p className="mt-3 text-sm text-white/40">Waiting for button press...</p>
          </div>
        )}

        {/* HTTPS cert acceptance */}
        {needsCertAcceptance && certUrl && (
          <div className="mt-6 rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
            <p className="text-sm font-medium text-amber-400">Certificate Required</p>
            <p className="mt-2 text-sm text-white/50">
              Your Hue Bridge uses a self-signed certificate. Open the link below, accept the
              security warning, then return here.
            </p>
            <a
              href={certUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-block rounded-lg bg-amber-500/20 px-4 py-2.5 text-sm font-medium text-amber-400 active:bg-amber-500/30"
            >
              Open Bridge &rarr;
            </a>
            <button
              onClick={onDiscover}
              className="mt-2 block w-full py-2 text-sm text-white/40 active:text-white/60"
            >
              I accepted it, try again
            </button>
          </div>
        )}

        {/* Error state */}
        {error && (
          <div className="mt-6">
            <p className="text-sm text-red-400">{error}</p>
            <button
              onClick={onDiscover}
              className="mt-4 rounded-xl bg-white/10 px-6 py-3 text-sm font-medium text-white active:bg-white/15"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Manual IP entry — shown when discovery fails */}
        {status === 'disconnected' && (
          <div className="mt-6 border-t border-white/10 pt-6">
            <p className="text-sm text-white/40">Or enter your bridge IP manually:</p>
            <form
              onSubmit={(e) => {
                e.preventDefault()
                onManualIp(manualIp)
              }}
              className="mt-3 flex gap-2"
            >
              <input
                type="text"
                value={manualIp}
                onChange={(e) => setManualIp(e.target.value)}
                placeholder="192.168.1.xxx"
                className="min-w-0 flex-1 rounded-lg border border-white/10 bg-white/5 px-3 py-3 text-base text-white placeholder:text-white/20 focus:border-white/30 focus:outline-none"
              />
              <button
                type="submit"
                disabled={!manualIp.trim()}
                className="rounded-lg bg-white/10 px-4 py-3 text-sm font-medium text-white active:bg-white/20 disabled:text-white/20"
              >
                Connect
              </button>
            </form>
          </div>
        )}

        {/* Discovering spinner */}
        {status === 'discovering' && (
          <div className="mt-6 flex justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-white/20 border-t-white/60" />
          </div>
        )}
      </div>
    </div>
  )
}
