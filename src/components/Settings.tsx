import type { ConnectionStatus } from '../hooks/useHueBridge'
import type { HueBridgeConfig } from '../types/hue'

export interface SettingsProps {
  bridgeIp: string | null
  status: ConnectionStatus
  bridgeConfig: HueBridgeConfig | null
  onDisconnect: () => void
  onRepair: () => void
}

function InfoRow({ label, value }: { label: string; value: string | null | undefined }) {
  return (
    <div className="flex items-center justify-between py-3">
      <span className="text-sm text-white/50">{label}</span>
      <span className="text-sm font-medium text-white/80">{value ?? '—'}</span>
    </div>
  )
}

function StatusBadge({ status }: { status: ConnectionStatus }) {
  const styles: Record<ConnectionStatus, { bg: string; text: string; label: string }> = {
    connected: { bg: 'bg-green-500/15', text: 'text-green-400', label: 'Connected' },
    disconnected: { bg: 'bg-red-500/15', text: 'text-red-400', label: 'Disconnected' },
    discovering: { bg: 'bg-yellow-500/15', text: 'text-yellow-400', label: 'Discovering' },
    pairing: { bg: 'bg-amber-500/15', text: 'text-amber-400', label: 'Pairing' },
  }

  const s = styles[status]

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${s.bg} ${s.text}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${status === 'connected' ? 'bg-green-400' : status === 'disconnected' ? 'bg-red-400' : 'bg-amber-400 animate-pulse'}`} />
      {s.label}
    </span>
  )
}

export function Settings({
  bridgeIp,
  status,
  bridgeConfig,
  onDisconnect,
  onRepair,
}: SettingsProps) {
  return (
    <div className="px-4 pb-24 pt-6">
      <h2 className="text-xl font-bold text-white">Settings</h2>

      {/* Connection Status */}
      <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-white/40">Bridge</h3>
          <StatusBadge status={status} />
        </div>

        <div className="mt-4 divide-y divide-white/5">
          <InfoRow label="IP Address" value={bridgeIp} />
          {bridgeConfig && (
            <>
              <InfoRow label="Name" value={bridgeConfig.name} />
              <InfoRow label="Model" value={bridgeConfig.modelid} />
              <InfoRow label="API Version" value={bridgeConfig.apiversion} />
              <InfoRow label="Software" value={bridgeConfig.swversion} />
              <InfoRow label="Bridge ID" value={bridgeConfig.bridgeid} />
            </>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="mt-4 space-y-3">
        <button
          onClick={onRepair}
          className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3.5 text-sm font-medium text-white active:bg-white/10"
        >
          Re-pair Bridge
        </button>
        <button
          onClick={onDisconnect}
          className="w-full rounded-xl border border-red-500/20 bg-red-500/5 px-4 py-3.5 text-sm font-medium text-red-400 active:bg-red-500/10"
        >
          Disconnect
        </button>
      </div>

      {/* App Info */}
      <div className="mt-8 rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-white/40">About</h3>
        <div className="mt-4 divide-y divide-white/5">
          <InfoRow label="Version" value="1.0.0" />
          <InfoRow label="Protocol" value={window.location.protocol === 'https:' ? 'HTTPS' : 'HTTP'} />
        </div>
      </div>
    </div>
  )
}
