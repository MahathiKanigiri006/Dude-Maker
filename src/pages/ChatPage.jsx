import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Client } from '@stomp/stompjs'

import {
  ArrowLeft,
  MoreVertical,
  Paperclip,
  Smile,
  Send,
  MessageSquare
} from 'lucide-react'

import { userById } from '../data'
import Avatar from '../components/Avatar'
import API_BASE_URL from '../api/api'

// NEW: "last seen 5 min ago" / "last seen today at 3:45 PM" ...
function formatLastSeen(ms) {

  if (!ms) return 'Offline'

  const then = new Date(ms)
  const now = new Date()
  const mins = Math.floor((now - then) / 60000)

  if (mins < 1) return 'last seen just now'
  if (mins < 60) return `last seen ${mins} min ago`

  const time = then.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit'
  })

  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const startOfYesterday = new Date(startOfToday - 86400000)

  if (then >= startOfToday) return `last seen today at ${time}`
  if (then >= startOfYesterday) return `last seen yesterday at ${time}`

  return `last seen ${then.toLocaleDateString()}`
}

export default function ChatPage({ id }) {

  const [u, setU] = useState(null)
  const [msgs, setMsgs] = useState([])
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(true)

  // NEW: replaces the old `online` boolean
  const [presence, setPresence] = useState({
    online: false,
    lastSeen: null,
    visible: false
  })
  const [partnerTyping, setPartnerTyping] = useState(false)   // NEW

  const stompRef = useRef(null)
  const connectedRef = useRef(false)
  const body = useRef()

  // NEW: typing timers
  const lastTypingSent = useRef(0)
  const typingStopTimer = useRef(null)
  const partnerTypingTimer = useRef(null)

  const currentUserId =
    Number(localStorage.getItem('dm_user_id'))

  // ==========================================================
  // Get chat user + conversation
  // ==========================================================
  useEffect(() => {

    if (!id) {
      setLoading(false)
      return
    }

    const loadChat = async () => {

      try {

        const token = localStorage.getItem('dm_token')

        if (!token) {
          throw new Error('Please login again.')
        }

        // 1. Get MINIMAL user information for chat
        const profileResponse = await fetch(
          `${API_BASE_URL}/messages/user/${id}`,
          { headers: { Authorization: `Bearer ${token}` } }
        )

        const profileText = await profileResponse.text()
        let profileData = null

        try {
          profileData = profileText ? JSON.parse(profileText) : null
        } catch {
          profileData = null
        }

        if (!profileResponse.ok) {
          throw new Error(
            profileData?.message ||
            profileData?.error ||
            profileText ||
            'Unable to load chat user'
          )
        }

        setU({
          id: profileData.userId,
          userId: profileData.userId,
          name: profileData.displayName || 'User',
          age: null,
          gender: '',
          college: '',
          area: '',
          location: '',
          about: '',
          interests: [],
          photo: profileData.profileImageUrl || ''
        })

        // 2. Get conversation
        const messageResponse = await fetch(
          `${API_BASE_URL}/messages/${id}`,
          { headers: { Authorization: `Bearer ${token}` } }
        )

        const messageText = await messageResponse.text()
        let messageData = []

        try {
          messageData = messageText ? JSON.parse(messageText) : []
        } catch {
          messageData = []
        }

        if (!messageResponse.ok) {
          throw new Error(
            messageData?.message ||
            messageData?.error ||
            messageText ||
            'Unable to load messages'
          )
        }

        setMsgs(Array.isArray(messageData) ? messageData : [])

        // 3. Mark received messages as read
        await fetch(
          `${API_BASE_URL}/messages/${id}/read`,
          {
            method: 'PUT',
            headers: { Authorization: `Bearer ${token}` }
          }
        )

      } catch (error) {

        console.error('Chat loading error:', error)

        const oldUser = userById(id)
        if (oldUser) {
          setU(oldUser)
        }

        setMsgs([])

      } finally {

        setLoading(false)

      }
    }

    loadChat()

  }, [id])


  // ==========================================================
  // WebSocket connection (chat + presence + typing)
  // ==========================================================
  useEffect(() => {

    if (!id) return

    const token = localStorage.getItem('dm_token')
    if (!token) return

    // reset per-chat state when switching chats
    setPresence({ online: false, lastSeen: null, visible: false })
    setPartnerTyping(false)

    const myId = Number(localStorage.getItem('dm_user_id'))
    const partnerId = Number(id)

    // http://localhost:8080/api  ->  ws://localhost:8080/ws
    const base = API_BASE_URL.replace(/\/api\/?$/, '')
    const wsUrl = base.replace(/^http/, 'ws') + '/ws'

    const client = new Client({
      brokerURL: wsUrl,
      connectHeaders: { Authorization: `Bearer ${token}` },
      reconnectDelay: 3000,

      onConnect: () => {

        connectedRef.current = true

        // Incoming + echoed messages
        client.subscribe('/user/queue/messages', frame => {

          const m = JSON.parse(frame.body)
          const senderId = Number(m.sender?.id)
          const receiverId = Number(m.receiver?.id)

          const inThisChat =
            (senderId === partnerId && receiverId === myId) ||
            (senderId === myId && receiverId === partnerId)

          if (!inThisChat) return

          setMsgs(prev =>
            prev.some(x => x.id === m.id) ? prev : [...prev, m]
          )

          if (senderId === partnerId) {

            // NEW: a message arrived, so they are no longer typing
            setPartnerTyping(false)

            client.publish({
              destination: '/app/chat.read',
              body: JSON.stringify({ otherUserId: partnerId })
            })
          }
        })

        // Partner read my messages -> ticks turn blue
        client.subscribe('/user/queue/read', frame => {
          const { readerId } = JSON.parse(frame.body)
          if (Number(readerId) === partnerId) {
            setMsgs(prev => prev.map(x => ({ ...x, read: true })))
          }
        })

        // Errors (e.g. blocked user)
        client.subscribe('/user/queue/errors', frame => {
          alert(frame.body || 'Cannot send message.')
        })

        // CHANGED: presence (answer to check + live changes), same queue
        client.subscribe('/user/queue/presence', frame => {
          const p = JSON.parse(frame.body)
          if (Number(p.userId) === partnerId) {
            setPresence({
              online: !!p.online,
              lastSeen: p.lastSeen || null,
              visible: p.visible !== false
            })
            if (!p.online) setPartnerTyping(false)
          }
        })

        // NEW: typing indicator
        client.subscribe('/user/queue/typing', frame => {
          const p = JSON.parse(frame.body)
          if (Number(p.userId) !== partnerId) return

          setPartnerTyping(!!p.typing)

          clearTimeout(partnerTypingTimer.current)
          if (p.typing) {
            // safety: hide it if the "stopped typing" event never arrives
            partnerTypingTimer.current = setTimeout(
              () => setPartnerTyping(false),
              4000
            )
          }
        })

        // Ask for the current status
        client.publish({
          destination: '/app/presence.check',
          body: JSON.stringify({ otherUserId: partnerId })
        })
      },

      onWebSocketClose: () => {
        connectedRef.current = false
      }
    })

    client.activate()
    stompRef.current = client

    return () => {
      connectedRef.current = false
      clearTimeout(typingStopTimer.current)
      clearTimeout(partnerTypingTimer.current)
      lastTypingSent.current = 0
      client.deactivate()
    }

  }, [id])


  // ==========================================================
  // Scroll to bottom
  // ==========================================================
  useEffect(() => {
    if (body.current) {
      body.current.scrollTop = body.current.scrollHeight
    }
  }, [msgs])


  // ==========================================================
  // Loading
  // ==========================================================
  if (loading) {
    return (
      <div className="chat-empty">
        <MessageSquare size={40} color="#8b8fe0" />
        <b>Loading conversation...</b>
      </div>
    )
  }


  // ==========================================================
  // User could not be loaded
  // ==========================================================
  if (!u) {
    return (
      <div className="chat-empty">
        <MessageSquare size={40} color="#8b8fe0" />
        <b>Unable to load this user</b>
        <small>Please try again.</small>
      </div>
    )
  }


  // ==========================================================
  // NEW: typing events (sent while I type)
  // ==========================================================
  const sendTyping = typing => {
    if (connectedRef.current && stompRef.current) {
      stompRef.current.publish({
        destination: '/app/typing',
        body: JSON.stringify({ otherUserId: Number(id), typing })
      })
    }
  }

  const handleInput = e => {

    const value = e.target.value
    setText(value)

    // Input emptied -> stop typing right away
    if (!value.trim()) {
      clearTimeout(typingStopTimer.current)
      if (lastTypingSent.current) {
        sendTyping(false)
        lastTypingSent.current = 0
      }
      return
    }

    // Send "typing" at most once every 2 seconds
    const now = Date.now()
    if (now - lastTypingSent.current > 2000) {
      sendTyping(true)
      lastTypingSent.current = now
    }

    // No keystroke for 2.5 s -> stopped typing
    clearTimeout(typingStopTimer.current)
    typingStopTimer.current = setTimeout(() => {
      sendTyping(false)
      lastTypingSent.current = 0
    }, 2500)
  }


  // ==========================================================
  // Send message (WebSocket first, REST as fallback)
  // ==========================================================
  const send = async e => {

    e.preventDefault()

    const messageText = text.trim()
    if (!messageText) return

    // NEW: sending ends the typing state
    clearTimeout(typingStopTimer.current)
    if (lastTypingSent.current) {
      sendTyping(false)
      lastTypingSent.current = 0
    }

    // Send through WebSocket when connected
    if (connectedRef.current && stompRef.current) {
      stompRef.current.publish({
        destination: '/app/chat.send',
        body: JSON.stringify({
          receiverId: Number(id),
          content: messageText
        })
      })
      setText('')
      return
    }

    // Fallback: original REST code
    try {

      const token = localStorage.getItem('dm_token')

      if (!token) {
        alert('Please login again.')
        return
      }

      const response = await fetch(
        `${API_BASE_URL}/messages/${id}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'text/plain',
            Authorization: `Bearer ${token}`
          },
          body: messageText
        }
      )

      const responseText = await response.text()
      let data = null

      try {
        data = responseText ? JSON.parse(responseText) : null
      } catch {
        data = null
      }

      if (!response.ok) {
        throw new Error(
          'Cannot send message. One of you has blocked the other.'
        )
      }

      setMsgs(prev =>
        data && prev.some(x => x.id === data.id) ? prev : [...prev, data]
      )

      setText('')

    } catch (error) {

      console.error('Send message error:', error)

      alert(
        error.message ||
        'Cannot send message. One of you has blocked the other.'
      )
    }
  }


  // NEW: header status text
  const statusText =
    !presence.visible ? '' :
    partnerTyping ? 'typing...' :
    presence.online ? 'Online' :
    formatLastSeen(presence.lastSeen)


  return (
    <>

      {/* Chat Header */}
      <div className="chat-head">

        <Link
          to="/messages"
          className="icon-btn back-btn"
          aria-label="Back to messages"
        >
          <ArrowLeft size={20} />
        </Link>

        <Link to={'/user/' + id} className="chat-who">

          <Avatar u={u} size={44} />

          <div>
            <b>{u.name}</b>
            {statusText && (
              <small>
                {presence.online && <i className="dot" />}
                {statusText}
              </small>
            )}
          </div>

        </Link>

        <Link
          to={'/user/' + id}
          className="icon-btn"
          aria-label="Profile and block options"
        >
          <MoreVertical size={19} />
        </Link>

      </div>


      {/* Chat Body */}
      <div className="chat-body" ref={body}>

        {!msgs.length && (
          <p className="muted center-t">
            No messages yet. Say hello to {u.name}.
          </p>
        )}

        {msgs.map((m, i) => {

          const senderId = Number(m.sender?.id)
          const isMine = senderId === currentUserId

          return (

            <div
              key={m.id || i}
              className={'msg' + (isMine ? ' me' : '')}
            >

              {!isMine && <Avatar u={u} size={32} />}

              <div className="bubble">

                <div className="message-content">
                  {m.content}
                </div>

                <small className="message-time">

                  {m.createdAt
                    ? new Date(m.createdAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit'
                      })
                    : ''}

                  {isMine && (
                    <span
                      className="message-ticks"
                      style={{
                        color: m.read ? '#1673ff' : '#7b7b9a',
                        fontWeight: '700',
                        marginLeft: '5px',
                        letterSpacing: '-1px'
                      }}
                      title={m.read ? 'Read' : 'Delivered'}
                    >
                      {m.read ? '✓✓' : '✓'}
                    </span>
                  )}

                </small>

              </div>

            </div>
          )
        })}

      </div>


      {/* Message Input */}
      <form className="chat-input" onSubmit={send}>

        <button
          type="button"
          className="icon-btn"
          aria-label="Attach"
        >
          <Paperclip size={19} />
        </button>

        <div className="field pillfield">
          <input
            placeholder="Type a message..."
            value={text}
            onChange={handleInput}
          />
          <Smile size={19} color="#8b8fe0" />
        </div>

        <button className="send" aria-label="Send message">
          <Send size={19} />
        </button>

      </form>

    </>
  )
}