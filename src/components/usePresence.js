
import { useEffect, useRef, useState } from 'react'
import { Client } from '@stomp/stompjs'
import API_BASE_URL from '../api/api'

export default function usePresence(userIds) {
  const [onlineMap, setOnlineMap] = useState({})
  const clientRef = useRef(null)
  const idsRef = useRef([])

  const idsKey = [...new Set(
    (userIds || [])
      .filter(id => id !== null && id !== undefined && id !== '')
      .map(String)
  )].join(',')

  // Keep the latest user IDs available to the connection.
  useEffect(() => {
    idsRef.current = idsKey ? idsKey.split(',') : []

    const client = clientRef.current
    if (!client?.connected) return

    requestStatuses(client, idsRef.current)
  }, [idsKey])

  function requestStatuses(client, ids) {
    if (!client?.connected) return

    ids.forEach(id => {
      const otherUserId = Number(id)
      if (!Number.isFinite(otherUserId)) return

      client.publish({
        destination: '/app/presence.check',
        body: JSON.stringify({ otherUserId })
      })
    })
  }

  useEffect(() => {
    const token = localStorage.getItem('dm_token')
    if (!token) return

    const base = API_BASE_URL.replace(/\/api\/?$/, '')
    const wsUrl = base.replace(/^http/, 'ws') + '/ws'

    let active = true
    let timer

    const client = new Client({
      brokerURL: wsUrl,
      connectHeaders: {
        Authorization: `Bearer ${token}`
      },
      reconnectDelay: 3000,

      onConnect: () => {
        if (!active) return

        client.subscribe('/user/queue/presence', frame => {
          if (!active) return

          try {
            const status = JSON.parse(frame.body)
            if (status.userId == null) return

            setOnlineMap(prev => ({
              ...prev,
              [String(status.userId)]:
                (status.online === true ||
                  status.online === 'true') &&
                status.visible !== false
            }))
          } catch (error) {
            console.error('Presence response error:', error)
          }
        })

        requestStatuses(client, idsRef.current)

        clearInterval(timer)
        timer = setInterval(() => {
          requestStatuses(client, idsRef.current)
        }, 5000)
      },

      onWebSocketClose: () => {
        clearInterval(timer)
      },

      onStompError: frame => {
        console.error(
          'Presence error:',
          frame.headers?.message || frame.body
        )
      }
    })

    clientRef.current = client
    client.activate()

    return () => {
      active = false
      clearInterval(timer)
      clientRef.current = null
      client.deactivate()
    }
  }, [])

  return onlineMap
}
