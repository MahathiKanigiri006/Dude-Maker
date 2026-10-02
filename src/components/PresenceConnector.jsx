import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { Client } from '@stomp/stompjs'
import API_BASE_URL from '../api/api'

// Keeps ONE socket open on every page while the user is logged in.
// It renders nothing. Its only job is to make the server see you as online.
export default function PresenceConnector() {

  const location = useLocation()
  const clientRef = useRef(null)
  const tokenRef = useRef(null)

  // Runs on every page change, so login and logout are noticed
  useEffect(() => {

    const token = localStorage.getItem('dm_token')

    // Logged out -> disconnect (the server marks you Offline)
    if (!token) {
      if (clientRef.current) {
        clientRef.current.deactivate()
        clientRef.current = null
        tokenRef.current = null
      }
      return
    }

    // Already connected with this same token -> nothing to do
    if (clientRef.current && tokenRef.current === token) return

    // Token changed (a different user logged in) -> reconnect
    if (clientRef.current) {
      clientRef.current.deactivate()
    }

    const base = API_BASE_URL.replace(/\/api\/?$/, '')
    const wsUrl = base.replace(/^http/, 'ws') + '/ws'

    const client = new Client({
      brokerURL: wsUrl,
      connectHeaders: { Authorization: `Bearer ${token}` },
      reconnectDelay: 3000
    })

    client.activate()
    clientRef.current = client
    tokenRef.current = token

  }, [location.pathname])

  // Disconnect when the whole app closes
  useEffect(() => {
    return () => {
      if (clientRef.current) {
        clientRef.current.deactivate()
        clientRef.current = null
      }
    }
  }, [])

  return null
}