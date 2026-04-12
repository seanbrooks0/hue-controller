import { useState, useEffect, useCallback, useRef } from 'react'
import {
  discoverBridges,
  registerUser,
  testConnection,
  getBridgeConfig,
} from '../utils/hueApi'
import {
  saveBridgeConnection,
  loadBridgeConnection,
  clearBridgeConnection,
} from '../utils/storage'
import type { HueBridgeConfig } from '../types/hue'

export type ConnectionStatus = 'disconnected' | 'discovering' | 'pairing' | 'connected'

export interface UseHueBridgeReturn {
  bridgeIp: string | null
  username: string | null
  status: ConnectionStatus
  error: string | null
  bridgeConfig: HueBridgeConfig | null
  discover: () => Promise<void>
  pair: () => Promise<void>
  disconnect: () => void
  connectManualIp: (ip: string) => void
  needsCertAcceptance: boolean
  certUrl: string | null
  isReconnecting: boolean
}

const PAIRING_POLL_INTERVAL = 2000
const PAIRING_TIMEOUT = 30000
const HEALTH_CHECK_INTERVAL = 15000

export function useHueBridge(): UseHueBridgeReturn {
  const savedConnection = loadBridgeConnection()
  const [bridgeIp, setBridgeIp] = useState<string | null>(savedConnection?.bridgeIp ?? null)
  const [username, setUsername] = useState<string | null>(savedConnection?.username ?? null)
  const [status, setStatus] = useState<ConnectionStatus>(savedConnection ? 'connected' : 'disconnected')
  const [error, setError] = useState<string | null>(null)
  const [bridgeConfig, setBridgeConfig] = useState<HueBridgeConfig | null>(null)
  const [needsCertAcceptance, setNeedsCertAcceptance] = useState(false)
  const [certUrl, setCertUrl] = useState<string | null>(null)
  const [isReconnecting, setIsReconnecting] = useState(false)
  const healthCheckRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const reconnectRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const wasConnectedRef = useRef(!!savedConnection)

  // Verify saved connection on mount
  useEffect(() => {
    if (!savedConnection) return
    const { bridgeIp: savedIp, username: savedUser } = savedConnection

    testConnection(savedIp, savedUser).then((result) => {
      if (result === 'ok') {
        getBridgeConfig(savedIp, savedUser)
          .then(setBridgeConfig)
          .catch(() => {})
      } else if (result === 'unauthorized') {
        setStatus('disconnected')
        setError('API key expired. Please re-pair with your bridge.')
        clearBridgeConnection()
      } else {
        // Unreachable — check if it's a cert issue
        if (window.location.protocol === 'https:') {
          setNeedsCertAcceptance(true)
          setCertUrl(`https://${savedIp}`)
        }
        setStatus('disconnected')
        setError('Bridge not reachable. Check your network or re-pair.')
      }
    })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Helper to clear reconnect timer
  const clearReconnect = useCallback(() => {
    if (reconnectRef.current) {
      clearInterval(reconnectRef.current)
      reconnectRef.current = null
    }
  }, [])

  // Helper to mark connected state
  const markConnected = useCallback(() => {
    wasConnectedRef.current = true
    setIsReconnecting(false)
    clearReconnect()
  }, [clearReconnect])

  // Health check polling when connected
  useEffect(() => {
    if (status === 'connected' && bridgeIp && username) {
      healthCheckRef.current = setInterval(async () => {
        const result = await testConnection(bridgeIp, username)
        if (result === 'unauthorized') {
          setStatus('disconnected')
          setError('API key expired or bridge was reset. Please re-pair.')
          clearBridgeConnection()
        } else if (result === 'unreachable') {
          // Stay "connected" in status so UI doesn't reset, but flag reconnecting
          setIsReconnecting(true)
          setError('Bridge connection lost. Reconnecting...')

          // Start reconnection attempts
          if (!reconnectRef.current) {
            reconnectRef.current = setInterval(async () => {
              const retryResult = await testConnection(bridgeIp, username)
              if (retryResult === 'ok') {
                setIsReconnecting(false)
                setError(null)
                clearReconnect()
              } else if (retryResult === 'unauthorized') {
                setStatus('disconnected')
                setError('API key expired or bridge was reset. Please re-pair.')
                clearBridgeConnection()
                clearReconnect()
              }
            }, 5000)
          }
        }
      }, HEALTH_CHECK_INTERVAL)
    }
    return () => {
      if (healthCheckRef.current) {
        clearInterval(healthCheckRef.current)
        healthCheckRef.current = null
      }
    }
  }, [status, bridgeIp, username, clearReconnect])

  const discover = useCallback(async () => {
    setStatus('discovering')
    setError(null)
    setNeedsCertAcceptance(false)

    try {
      const bridges = await discoverBridges()
      if (bridges.length === 0) {
        setError('No Hue Bridge found on your network. Make sure it is powered on and connected.')
        setStatus('disconnected')
        return
      }

      const ip = bridges[0].internalipaddress
      setBridgeIp(ip)

      // If served over HTTPS, check if the user needs to accept the bridge cert
      if (window.location.protocol === 'https:') {
        setCertUrl(`https://${ip}`)
        // Try a test fetch to see if cert is already accepted
        try {
          await fetch(`https://${ip}/api`, { method: 'GET' })
        } catch {
          setNeedsCertAcceptance(true)
        }
      }

      setStatus('pairing')
    } catch {
      setError('Auto-discovery failed. Enter your bridge IP manually below.')
      setStatus('disconnected')
    }
  }, [])

  const pair = useCallback(async () => {
    if (!bridgeIp) {
      setError('No bridge IP. Run discovery first.')
      return
    }

    setStatus('pairing')
    setError(null)

    const startTime = Date.now()

    const poll = async (): Promise<void> => {
      if (Date.now() - startTime > PAIRING_TIMEOUT) {
        setError('Pairing timed out. Press the bridge button and try again.')
        setStatus('disconnected')
        return
      }

      try {
        const registeredUsername = await registerUser(bridgeIp)
        // Success
        setUsername(registeredUsername)
        setStatus('connected')
        markConnected()
        saveBridgeConnection(bridgeIp, registeredUsername)

        // Fetch bridge config
        try {
          const config = await getBridgeConfig(bridgeIp, registeredUsername)
          setBridgeConfig(config)
        } catch {
          // Non-critical — bridge info just won't show in settings
        }
        return
      } catch (err) {
        const message = err instanceof Error ? err.message : ''
        // Error type 101 = link button not pressed
        if (message.includes('link button') || message.includes('not pressed')) {
          await new Promise((r) => setTimeout(r, PAIRING_POLL_INTERVAL))
          return poll()
        }
        setError(`Pairing failed: ${message}`)
        setStatus('disconnected')
      }
    }

    await poll()
  }, [bridgeIp, markConnected])

  const connectManualIp = useCallback((ip: string) => {
    const trimmed = ip.trim()
    if (!trimmed) return
    setBridgeIp(trimmed)
    setError(null)
    setNeedsCertAcceptance(false)

    // If served over HTTPS, check cert
    if (window.location.protocol === 'https:') {
      setCertUrl(`https://${trimmed}`)
      fetch(`https://${trimmed}/api`, { method: 'GET', signal: AbortSignal.timeout(5000) })
        .then(() => {
          setStatus('pairing')
        })
        .catch(() => {
          setNeedsCertAcceptance(true)
          setStatus('pairing')
        })
    } else {
      setStatus('pairing')
    }
  }, [])

  const disconnect = useCallback(() => {
    setBridgeIp(null)
    setUsername(null)
    setStatus('disconnected')
    setError(null)
    setBridgeConfig(null)
    setNeedsCertAcceptance(false)
    setCertUrl(null)
    setIsReconnecting(false)
    wasConnectedRef.current = false
    if (reconnectRef.current) {
      clearInterval(reconnectRef.current)
      reconnectRef.current = null
    }
    clearBridgeConnection()
  }, [])

  return {
    bridgeIp,
    username,
    status,
    error,
    bridgeConfig,
    discover,
    pair,
    disconnect,
    connectManualIp,
    needsCertAcceptance,
    certUrl,
    isReconnecting,
  }
}
