import { useState, useMemo } from 'react'
import { useHueBridge } from './hooks/useHueBridge'
import { useLights } from './hooks/useLights'
import { useSelection } from './hooks/useSelection'
import { useLightShow } from './hooks/useLightShow'
import { BridgeSetup } from './components/BridgeSetup'
import { Navigation, type Tab } from './components/Navigation'
import { Settings } from './components/Settings'
import { LightGrid } from './components/LightGrid'
import { LightCard } from './components/LightCard'
import { GroupControls } from './components/GroupControls'
import { LightShowTab } from './components/LightShowTab'

function App() {
  const bridge = useHueBridge()
  const {
    lights,
    loading,
    error,
    toggleLight,
    setBrightness,
    setColor,
    setGroupOn,
    setGroupBrightness,
    setGroupColor,
  } = useLights(bridge.bridgeIp, bridge.username)
  const selection = useSelection()
  const allLightIds = useMemo(() => Object.keys(lights), [lights])
  const lightShowPlayer = useLightShow(bridge.bridgeIp, bridge.username, allLightIds)
  const [activeTab, setActiveTab] = useState<Tab>('lights')

  // Show setup flow when not connected
  if (bridge.status !== 'connected') {
    return (
      <div className="min-h-svh bg-[#0a0a0f]">
        <BridgeSetup
          status={bridge.status}
          error={bridge.error}
          needsCertAcceptance={bridge.needsCertAcceptance}
          certUrl={bridge.certUrl}
          onDiscover={bridge.discover}
          onPair={bridge.pair}
          onManualIp={bridge.connectManualIp}
        />
      </div>
    )
  }

  const lightEntries = Object.entries(lights)

  // Main app — connected to bridge
  return (
    <div className="min-h-svh bg-[#0a0a0f]">
      {/* Disconnection banner */}
      {bridge.isReconnecting && (
        <div className="sticky top-0 z-50 flex items-center justify-center gap-2 bg-red-500/10 px-4 py-2 backdrop-blur-sm">
          <div className="h-3 w-3 animate-spin rounded-full border border-red-400/30 border-t-red-400" />
          <p className="text-xs font-medium text-red-400">
            Bridge disconnected. Reconnecting...
          </p>
        </div>
      )}

      {activeTab === 'lights' && (
        <>
          <div className="px-4 pt-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-white">Lights</h2>
              {selection.isSelecting && (
                <button
                  onClick={selection.clear}
                  className="text-sm text-white/50 active:text-white/80"
                >
                  Cancel
                </button>
              )}
            </div>
            {error && (
              <p className="mt-2 text-sm text-red-400">{error}</p>
            )}
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-white/20 border-t-white" />
            </div>
          ) : lightEntries.length === 0 ? (
            <div className="px-4 py-20 text-center">
              <p className="text-white/50">No lights found.</p>
              <p className="mt-1 text-sm text-white/30">
                Make sure your lights are paired with the bridge.
              </p>
            </div>
          ) : (
            <LightGrid>
              {lightEntries.map(([id, light]) => (
                <LightCard
                  key={id}
                  lightId={id}
                  light={light}
                  isSelecting={selection.isSelecting}
                  isSelected={selection.selectedIds.has(id)}
                  onToggle={toggleLight}
                  onBrightness={setBrightness}
                  onColor={setColor}
                  onLongPress={selection.toggle}
                  onSelect={selection.toggle}
                />
              ))}
            </LightGrid>
          )}

          {/* Group controls panel — visible when 1+ lights selected */}
          {selection.isSelecting && (
            <GroupControls
              selectedIds={selection.selectedIds}
              lights={lights}
              totalCount={lightEntries.length}
              onGroupOn={setGroupOn}
              onGroupBrightness={setGroupBrightness}
              onGroupColor={setGroupColor}
              onSelectAll={selection.selectAll}
              onDone={selection.clear}
            />
          )}
        </>
      )}

      {activeTab === 'lightshow' && (
        <LightShowTab lights={lights} player={lightShowPlayer} />
      )}

      {activeTab === 'settings' && (
        <Settings
          bridgeIp={bridge.bridgeIp}
          status={bridge.status}
          bridgeConfig={bridge.bridgeConfig}
          onDisconnect={bridge.disconnect}
          onRepair={() => {
            bridge.disconnect()
            bridge.discover()
          }}
        />
      )}

      <Navigation activeTab={activeTab} onTabChange={setActiveTab} />
    </div>
  )
}

export default App
