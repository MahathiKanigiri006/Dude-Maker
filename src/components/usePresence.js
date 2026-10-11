
import { useEffect, useRef, useState } from 'react'
import { Client } from '@stomp/stompjs'
import API_BASE_URL from '../api/api'

export default function usePresence(userIds) {
  const [onlineMap, setOnlineMap] = useState({})
  const clientRef = useRef(null)
  const idsRef = useRef([])

  // Normalize IDs so strings and numbers match consistently.
  const key = [...new Set(
    (userIds || [])
      .filter(id => id !== null && id !== undefined && id !== '')
      .map(id => String(id))
  )].join(',')

  const askAll = () => {
    const client = clientRef.current

    if (!client || !client.connected) return

    idsRef.current.forEach(id => {
      const userId = Number(id)

      if (!Number.isFinite(userId)) return

      client.publish({
        destination: '/app/presence.check',
        body: JSON.stringify({
          otherUserId: userId
        })
      })
    })
  }

  // Keep the current user IDs and check their status when the list changes.
  useEffect(() => {
    idsRef.current = key ? key.split(',') : []

    setOnlineMap({})

    askAll()
  }, [key])

  // Maintain one WebSocket connection for this hook instance.
  useEffect(() => {
    const token = localStorage.getItem('dm_token')

    if (!token) return

    const base = API_BASE_URL.replace(/\/api\/?$/, '')
    const wsUrl = base.replace(/^http/, 'ws') + '/ws'

    const client = new Client({
      brokerURL: wsUrl,

      connectHeaders: {
        Authorization: `Bearer ${token}`
      },

      reconnectDelay: 3000,

      onConnect: () => {
        client.subscribe('/user/queue/presence', frame => {
          try {
            const presence = JSON.parse(frame.body)

            if (
              presence.userId === null ||
              presence.userId === undefined
            ) {
              return
            }

            const userId = String(presence.userId)
            const isOnline =
              !!presence.online &&
              presence.visible !== false

            setOnlineMap(prev => ({
              ...prev,
              [userId]: isOnline
            }))
          } catch (error) {
            console.error(
              'Failed to parse presence response:',
              error
            )
          }
        })

        // Check all currently displayed users after connecting.
        askAll()
      },

      onStompError: frame => {
        console.error(
          'Presence WebSocket error:',
          frame.headers?.message || frame.body
        )
      },

      onWebSocketError: error => {
        console.error('Presence WebSocket connection error:', error)
      }
    })

    clientRef.current = client
    client.activate()

    const timer = setInterval(() => {
      askAll()
    }, 30000)

    return () => {
      clearInterval(timer)

      clientRef.current = null

      client.deactivate()
    }
  }, [])

  return onlineMap
}
