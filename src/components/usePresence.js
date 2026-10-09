import { useEffect, useRef, useState } from 'react'
import { Client } from '@stomp/stompjs'
import API_BASE_URL from '../api/api'

// Returns { [userId]: true } only for users who are really online right now.
// Uses the existing backend websocket (/app/presence.check -> /user/queue/presence).
// No backend change needed.
export default function usePresence(userIds) {

  const [onlineMap, setOnlineMap] = useState({})
  const clientRef = useRef(null)
  const idsRef = useRef([])

  const key = (userIds || []).filter(Boolean).join(',')

  const askAll = () => {
    const c = clientRef.current
    if (!c || !c.connected) return
    idsRef.current.forEach(id => {
      c.publish({
        destination: '/app/presence.check',
        body: JSON.stringify({ otherUserId: Number(id) })
      })
    })
  }

  // keep latest ids and re-check whenever the list changes
  useEffect(() => {
    idsRef.current = key ? key.split(',') : []
    setOnlineMap({})
    askAll()
  }, [key])

  // one socket + refresh every 30s
  useEffect(() => {

    const token = localStorage.getItem('dm_token')
    if (!token) return

    const base = API_BASE_URL.replace(/\/api\/?$/, '')
    const wsUrl = base.replace(/^http/, 'ws') + '/ws'

    const client = new Client({
      brokerURL: wsUrl,
      connectHeaders: { Authorization: `Bearer ${token}` },
      reconnectDelay: 3000,
      onConnect: () => {
        client.subscribe('/user/queue/presence', frame => {
          const p = JSON.parse(frame.body)
          setOnlineMap(prev => ({
            ...prev,
            [p.userId]: !!p.online && p.visible !== false
          }))
        })
        askAll()
      }
    })

    client.activate()
    clientRef.current = client

    const timer = setInterval(askAll, 30000)

    return () => {
      clearInterval(timer)
      client.deactivate()
      clientRef.current = null
    }
  }, [])

  return onlineMap
}
