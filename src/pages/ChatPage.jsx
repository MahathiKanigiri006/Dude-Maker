import { useEffect, useRef, useState } from 'react'
import EmojiPicker from 'emoji-picker-react'
import { Link, useNavigate } from 'react-router-dom'
import { Client } from '@stomp/stompjs'
import {
  ArrowLeft,
  MessageSquare,
  Smile,
  Send,
  MoreVertical,
  UserRound,
  Ban,
  Trash2,
  X
} from 'lucide-react'

import { popup } from '../components/Popup'
import { userById } from '../data'
import Avatar from '../components/Avatar'
import API_BASE_URL from '../api/api'

// Format last-seen time.
function formatLastSeen(ms) {
  if (!ms) return 'Offline'

  const then = new Date(ms)
  const now = new Date()

  if (Number.isNaN(then.getTime())) return 'Offline'

  const mins = Math.max(0, Math.floor((now - then) / 60000))

  // Show minutes for the first 60 minutes
  if (mins < 60) {
    return mins === 0
      ? 'last seen just now'
      : `last seen ${mins} min ago`
  }

  // After 60 minutes, show today's time
  const time = then.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  })

  const isToday = then.toDateString() === now.toDateString()

  if (isToday) {
    return `last seen today at ${time}`
  }

  const yesterday = new Date(now)
  yesterday.setDate(yesterday.getDate() - 1)

  if (then.toDateString() === yesterday.toDateString()) {
    return `last seen yesterday at ${time}`
  }

  return `last seen ${then.toLocaleDateString('en-IN')}`
}

export default function ChatPage({ id }) {
  const navigate = useNavigate()

  const [u, setU] = useState(null)
  const [msgs, setMsgs] = useState([])
  const [text, setText] = useState('')
  const [showEmojiPicker, setShowEmojiPicker] = useState(false)
  const [loading, setLoading] = useState(true)

  const [presence, setPresence] = useState({
    online: false,
    lastSeen: null,
    visible: false
  })

  const [partnerTyping, setPartnerTyping] = useState(false)

  const [menuOpen, setMenuOpen] = useState(false)
  const [isBlocked, setIsBlocked] = useState(false)
  const [blockLoading, setBlockLoading] = useState(false)

  const stompRef = useRef(null)
  const connectedRef = useRef(false)
  const body = useRef(null)
  const menuRef = useRef(null)

  const lastTypingSent = useRef(0)
  const typingStopTimer = useRef(null)
  const partnerTypingTimer = useRef(null)

  const currentUserId = Number(
    localStorage.getItem('dm_user_id')
  )

  const partnerId = Number(id)

  // Close the menu on outside click or Escape.
  useEffect(() => {
    const handleOutsideClick = event => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target)
      ) {
        setMenuOpen(false)
      }
    }

    const handleEscape = event => {
      if (event.key === 'Escape') {
        setMenuOpen(false)
        setShowEmojiPicker(false)
      }
    }

    document.addEventListener('mousedown', handleOutsideClick)
    document.addEventListener('keydown', handleEscape)

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [])

  // Load the chat partner and conversation.
  useEffect(() => {
    let cancelled = false

    async function loadChat() {
      if (!id) {
        setLoading(false)
        return
      }

      setLoading(true)
      setU(null)
      setMsgs([])

      try {
        const token = localStorage.getItem('dm_token')

        if (!token) {
          throw new Error('Please login again.')
        }

        // Get the other user's basic information.
        const profileResponse = await fetch(
          `${API_BASE_URL}/messages/user/${id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        )

        const profileText = await profileResponse.text()
        let profileData = null

        try {
          profileData = profileText
            ? JSON.parse(profileText)
            : null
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

        if (cancelled) return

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

        // Load conversation messages.
        const messageResponse = await fetch(
          `${API_BASE_URL}/messages/${id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        )

        const messageText = await messageResponse.text()
        let messageData = []

        try {
          messageData = messageText
            ? JSON.parse(messageText)
            : []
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

        if (cancelled) return

        setMsgs(
          Array.isArray(messageData) ? messageData : []
        )

        // Mark received messages as read.
        const markReadResponse = await fetch(
          `${API_BASE_URL}/messages/${id}/read`,
          {
            method: 'PUT',
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        )

        if (markReadResponse.ok && !cancelled) {
          // Refresh the message list and notification badge immediately.
          window.dispatchEvent(new Event('messagesUpdated'))
          window.dispatchEvent(new Event('notificationsUpdated'))
        }
      } catch (error) {
        console.error('Chat loading error:', error)

        if (!cancelled) {
          const oldUser = userById(id)

          if (oldUser) {
            setU(oldUser)
          }

          setMsgs([])
          popup.toast(
            error.message || 'Unable to load conversation.',
            'error'
          )
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    loadChat()

    return () => {
      cancelled = true
    }
  }, [id])

  // Check the current block status using the existing backend.
  useEffect(() => {
    let cancelled = false

    async function checkBlockStatus() {
      if (!id) return

      const token = localStorage.getItem('dm_token')

      if (!token) return

      try {
        const response = await fetch(
          `${API_BASE_URL}/blocks/${id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        )

        if (!response.ok) return

        const data = await response.json()

        if (!cancelled) {
          setIsBlocked(Boolean(data.blockedEitherWay))
        }
      } catch (error) {
        console.error('Block status error:', error)
      }
    }

    checkBlockStatus()

    return () => {
      cancelled = true
    }
  }, [id])

  // WebSocket: messages, presence, read receipts and typing.
  useEffect(() => {
    if (!id) return

    const token = localStorage.getItem('dm_token')

    if (!token) return

    setPresence({
      online: false,
      lastSeen: null,
      visible: false
    })

    setPartnerTyping(false)

    const myId = Number(localStorage.getItem('dm_user_id'))
    const otherId = Number(id)

    const base = API_BASE_URL.replace(/\/api\/?$/, '')
    const wsUrl = base.replace(/^http/, 'ws') + '/ws'

    const client = new Client({
      brokerURL: wsUrl,
      connectHeaders: {
        Authorization: `Bearer ${token}`
      },
      reconnectDelay: 3000,

      onConnect: () => {
        connectedRef.current = true

        // Incoming and echoed messages.
        client.subscribe('/user/queue/messages', frame => {
          try {
            const m = JSON.parse(frame.body)

            const senderId = Number(m.sender?.id)
            const receiverId = Number(m.receiver?.id)

            const inThisChat =
              (senderId === otherId && receiverId === myId) ||
              (senderId === myId && receiverId === otherId)

            if (!inThisChat) return

            setMsgs(previous =>
              previous.some(message => message.id === m.id)
                ? previous
                : [...previous, m]
            )

            if (senderId === otherId) {
              setPartnerTyping(false)

              client.publish({
                destination: '/app/chat.read',
                body: JSON.stringify({
                  otherUserId: otherId
                })
              })
            }
          } catch (error) {
            console.error('Incoming message error:', error)
          }
        })

        // Read receipts.
        client.subscribe('/user/queue/read', frame => {
          try {
            const { readerId } = JSON.parse(frame.body)

            if (Number(readerId) === otherId) {
              setMsgs(previous =>
                previous.map(message => ({
                  ...message,
                  read: true
                }))
              )
            }
          } catch (error) {
            console.error('Read receipt error:', error)
          }
        })

        // Backend message errors use the shared popup.
        client.subscribe('/user/queue/errors', frame => {
          popup.toast(
            frame.body || 'Cannot send message.',
            'error'
          )
        })

        // Presence updates.
        client.subscribe('/user/queue/presence', frame => {
          try {
            const p = JSON.parse(frame.body)

            if (Number(p.userId) !== otherId) return

            setPresence({
              online: Boolean(p.online),
              lastSeen: p.lastSeen || null,
              visible: p.visible !== false
            })

            if (!p.online) {
              setPartnerTyping(false)
            }
          } catch (error) {
            console.error('Presence update error:', error)
          }
        })

        // Typing indicator.
        client.subscribe('/user/queue/typing', frame => {
          try {
            const p = JSON.parse(frame.body)

            if (Number(p.userId) !== otherId) return

            setPartnerTyping(Boolean(p.typing))

            clearTimeout(partnerTypingTimer.current)

            if (p.typing) {
              partnerTypingTimer.current = setTimeout(
                () => setPartnerTyping(false),
                4000
              )
            }
          } catch (error) {
            console.error('Typing update error:', error)
          }
        })

        // Request the current presence status.
        client.publish({
          destination: '/app/presence.check',
          body: JSON.stringify({
            otherUserId: otherId
          })
        })
      },

      onWebSocketClose: () => {
        connectedRef.current = false

        setPresence({
          online: false,
          lastSeen: null,
          visible: false
        })
      },

      onConnectFailure: () => {
        connectedRef.current = false
      },

      onStompError: frame => {
        console.error(
          'Chat WebSocket error:',
          frame.headers?.message
        )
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

  // Keep the latest message visible.
  useEffect(() => {
    if (body.current) {
      body.current.scrollTop = body.current.scrollHeight
    }
  }, [msgs])

  // Send typing status.
  const sendTyping = typing => {
    if (
      connectedRef.current &&
      stompRef.current
    ) {
      stompRef.current.publish({
        destination: '/app/typing',
        body: JSON.stringify({
          otherUserId: Number(id),
          typing
        })
      })
    }
  }

  // Handle message input and typing updates.
  const handleInput = event => {
    const value = event.target.value
    setText(value)

    if (!value.trim()) {
      clearTimeout(typingStopTimer.current)

      if (lastTypingSent.current) {
        sendTyping(false)
        lastTypingSent.current = 0
      }

      return
    }

    const now = Date.now()

    if (now - lastTypingSent.current > 2000) {
      sendTyping(true)
      lastTypingSent.current = now
    }

    clearTimeout(typingStopTimer.current)

    typingStopTimer.current = setTimeout(() => {
      sendTyping(false)
      lastTypingSent.current = 0
    }, 2500)
  }

  // Send a message.
  const send = async event => {
    event.preventDefault()

    const messageText = text.trim()

    if (!messageText) return

    if (isBlocked) {
      popup.toast(
        'Messaging is not allowed because one user has blocked the other.',
        'error'
      )
      return
    }

    clearTimeout(typingStopTimer.current)

    if (lastTypingSent.current) {
      sendTyping(false)
      lastTypingSent.current = 0
    }

    // Prefer WebSocket.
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

    // REST fallback.
    try {
      const token = localStorage.getItem('dm_token')

      if (!token) {
        popup.toast('Please login again.', 'error')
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
        data = responseText
          ? JSON.parse(responseText)
          : null
      } catch {
        data = null
      }

      if (!response.ok) {
        throw new Error(
          data?.message ||
          data?.error ||
          responseText ||
          'Cannot send message.'
        )
      }

      if (data) {
        setMsgs(previous =>
          previous.some(message => message.id === data.id)
            ? previous
            : [...previous, data]
        )
      }

      setText('')
    } catch (error) {
      console.error('Send message error:', error)

      popup.toast(
        error.message ||
          'Cannot send message. One of you may have blocked the other.',
        'error'
      )
    }
  }

  // Add the selected emoji to the input.
  const handleEmojiClick = emojiData => {
    setText(previous => previous + emojiData.emoji)
    setShowEmojiPicker(false)
  }

  // Block/unblock menu action.
  const handleBlockToggle = async () => {
    if (!id || !localStorage.getItem('dm_token') || blockLoading) {
      return
    }

    const currentlyBlocked = isBlocked

    const confirmed = await popup.confirm({
      title: currentlyBlocked
        ? 'Unblock this user?'
        : 'Block this user?',
      message: currentlyBlocked
        ? `Are you sure you want to unblock ${u?.name || 'this user'}?`
        : `Are you sure you want to block ${u?.name || 'this user'}? You will no longer be able to message each other.`,
      confirmText: currentlyBlocked
        ? 'Unblock User'
        : 'Block User',
      cancelText: 'Cancel',
      type: 'danger'
    })

    if (!confirmed) return

    setBlockLoading(true)

    try {
      const token = localStorage.getItem('dm_token')

      const response = await fetch(
        `${API_BASE_URL}/blocks/${id}`,
        {
          method: currentlyBlocked ? 'DELETE' : 'POST',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(
          errorText ||
          `Failed to ${currentlyBlocked ? 'unblock' : 'block'} user.`
        )
      }

      setIsBlocked(!currentlyBlocked)

      popup.toast(
        currentlyBlocked
          ? 'User unblocked successfully.'
          : 'User blocked successfully.',
        'success'
      )

      if (!currentlyBlocked) {
        setPresence({
          online: false,
          lastSeen: null,
          visible: false
        })
        setPartnerTyping(false)
      }
    } catch (error) {
      console.error('Block/unblock error:', error)

      popup.toast(
        error.message || 'Unable to complete the action.',
        'error'
      )
    } finally {
      setBlockLoading(false)
    }
  }

  // Delete is a UI placeholder until backend support is added.
  const handleDeleteConversation = async () => {
    setMenuOpen(false)

    const confirmed = await popup.confirm({
      title: 'Delete Conversation?',
      message:
        'This conversation will be removed from your account. The other user will keep their chat history.',
      confirmText: 'Delete Conversation',
      cancelText: 'Cancel',
      type: 'danger'
    })

    if (!confirmed) return

    try {
      const token = localStorage.getItem('dm_token')

      if (!token) {
        throw new Error('Please login again.')
      }

      const response = await fetch(
        `${API_BASE_URL}/messages/conversations/${id}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(errorText || 'Failed to delete conversation.')
      }

      // Clear the open chat immediately.
      setMsgs([])
      setU(null)
      setPresence({
        online: false,
        lastSeen: null,
        visible: false
      })
      setPartnerTyping(false)

      // Refresh the conversation list and notifications.
      window.dispatchEvent(new Event('messagesUpdated'))
      window.dispatchEvent(new Event('notificationsUpdated'))

      popup.toast('Conversation deleted successfully.', 'success')
      navigate('/messages', { replace: true })
    } catch (error) {
      console.error('Delete conversation error:', error)

      popup.toast(
        error.message || 'Unable to delete conversation.',
        'error'
      )
    }
  }
  const statusText = !presence.visible
    ? ''
    : partnerTyping
      ? 'typing...'
      : presence.online
        ? 'Online'
        : formatLastSeen(presence.lastSeen)

  if (loading) {
    return (
      <div className="chat-empty">
        <MessageSquare size={40} color="#8b8fe0" />
        <b>Loading conversation...</b>
      </div>
    )
  }

  if (!u) {
    return (
      <div className="chat-empty">
        <MessageSquare size={40} color="#8b8fe0" />
        <b>Unable to load this user</b>
        <small>Please try again.</small>
      </div>
    )
  }

  return (
    <>
      {/* Chat header */}
      <div className="chat-head">
        <Link
          to="/messages"
          className="icon-btn back-btn"
          aria-label="Back to messages"
        >
          <ArrowLeft size={20} />
        </Link>

        <Link
          to={`/user/${id}`}
          className="chat-who"
        >
          <Avatar u={u} size={44} />

          <div>
            <b>{u.name}</b>

            {statusText && (
              <small>
                {presence.online && (
                  <i className="dot" />
                )}
                {statusText}
              </small>
            )}
          </div>
        </Link>

        {/* Three-dot chat menu */}
        <div
          ref={menuRef}
          style={{
            position: 'relative',
            marginLeft: 'auto'
          }}
        >
          <button
            type="button"
            className="icon-btn"
            aria-label="Chat options"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(previous => !previous)}
          >
            <MoreVertical size={19} />
          </button>

          {menuOpen && (
            <div
              style={{
                position: 'absolute',
                top: 'calc(100% + 8px)',
                right: 0,
                width: 220,
                padding: 6,
                background: '#fff',
                border: '1px solid #e5e7eb',
                borderRadius: 12,
                boxShadow: '0 8px 24px rgba(0,0,0,0.16)',
                zIndex: 1000
              }}
            >
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false)
                  navigate(`/user/${id}`)
                }}
                style={menuItemStyle}
              >
                <UserRound size={17} />
                View Profile
              </button>

              <button
                type="button"
                disabled={blockLoading}
                onClick={() => {
                  setMenuOpen(false)
                  handleBlockToggle()
                }}
                style={{
                  ...menuItemStyle,
                  color: '#dc2626',
                  opacity: blockLoading ? 0.6 : 1
                }}
              >
                <Ban size={17} />
                {blockLoading
                  ? 'Please wait...'
                  : isBlocked
                    ? 'Unblock User'
                    : 'Block User'}
              </button>

              <div
                style={{
                  height: 1,
                  background: '#e5e7eb',
                  margin: '5px 0'
                }}
              />

              <button
                type="button"
                onClick={handleDeleteConversation}
                style={{
                  ...menuItemStyle,
                  color: '#dc2626'
                }}
              >
                <Trash2 size={17} />
                Delete Conversation
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Messages */}
      <div
        className="chat-body"
        ref={body}
      >
        {!msgs.length && (
          <p className="muted center-t">
            No messages yet. Say hello to {u.name}.
          </p>
        )}

        {msgs.map((m, index) => {
          const senderId = Number(m.sender?.id)
          const isMine = senderId === currentUserId

          return (
            <div
              key={m.id || index}
              className={'msg' + (isMine ? ' me' : '')}
            >
              {!isMine && (
                <Avatar u={u} size={32} />
              )}

              <div className="bubble">
                <div className="message-content">
                  {m.content}
                </div>

                <small className="message-time">
                  {m.createdAt
                    ? new Date(m.createdAt).toLocaleTimeString(
                        [],
                        {
                          hour: '2-digit',
                          minute: '2-digit'
                        }
                      )
                    : ''}

                  {isMine && (
                    <span
                      className="message-ticks"
                      style={{
                        color: m.read ? '#1673ff' : '#7b7b9a',
                        fontWeight: 700,
                        marginLeft: 5,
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

      {/* Message input */}
      <form
        className="chat-input"
        onSubmit={send}
      >
        <div className="field pillfield">
          <input
            placeholder="Type a message..."
            value={text}
            onChange={handleInput}
            disabled={isBlocked}
          />

          <button
            type="button"
            className="emoji-button"
            aria-label="Open emoji picker"
            onClick={() =>
              setShowEmojiPicker(previous => !previous)
            }
            disabled={isBlocked}
          >
            <Smile size={19} color="#8b8fe0" />
          </button>

          {showEmojiPicker && (
            <div className="emoji-picker">
              <EmojiPicker
                onEmojiClick={handleEmojiClick}
                width={320}
                height={400}
              />
            </div>
          )}
        </div>

        <button
          className="send"
          aria-label="Send message"
          disabled={isBlocked || !text.trim()}
        >
          <Send size={19} />
        </button>
      </form>
    </>
  )
}

const menuItemStyle = {
  width: '100%',
  display: 'flex',
  alignItems: 'center',
  gap: 10,
  padding: '11px 12px',
  border: 'none',
  borderRadius: 8,
  background: 'transparent',
  color: '#172554',
  fontSize: 14,
  textAlign: 'left',
  cursor: 'pointer'
}