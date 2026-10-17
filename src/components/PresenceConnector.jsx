
import { useEffect, useRef } from 'react'
import { Client } from '@stomp/stompjs'
import API_BASE_URL from '../api/api'

export default function PresenceConnector() {
  const clientRef = useRef(null)
  const tokenRef = useRef(null)

  useEffect(() => {
    const token = localStorage.getItem('dm_token')

    if (!token) return

    // Keep one connection for the authenticated app session.
    if (clientRef.current && tokenRef.current === token) return

    const base = API_BASE_URL.replace(/\/api\/?$/, '')
    const wsUrl = base.replace(/^http/, 'ws') + '/ws'

    const client = new Client({
      brokerURL: wsUrl,
      connectHeaders: {
        Authorization: `Bearer ${token}`
      },
      reconnectDelay: 3000,

      onConnect: () => {
        console.log('PRESENCE CONNECTOR: Connected')
      },

      onStompError: frame => {
        console.error(
          'PRESENCE CONNECTOR STOMP ERROR:',
          frame.headers?.message || frame.body
        )
      },

      onWebSocketError: error => {
        console.error('PRESENCE CONNECTOR WEBSOCKET ERROR:', error)
      }
    })

    clientRef.current = client
    tokenRef.current = token
    client.activate()

    return () => {
      if (clientRef.current === client) {
        clientRef.current = null
        tokenRef.current = null
      }

      client.deactivate()
    }
  }, [])

  return null
}
