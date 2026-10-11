import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Client } from '@stomp/stompjs'
import {
  Search,
  SquarePen,
  MessageSquare,
  UserPlus,
  Send
} from 'lucide-react'

import Avatar from '../components/Avatar'
import ChatPage from './ChatPage'
import API_BASE_URL from '../api/api'

export default function MessagesPage() {

  const { id } = useParams()

  const [q, setQ] = useState('')
  const [convos, setConvos] = useState([])
  const [loading, setLoading] = useState(true)

  // Always holds the currently open chat id
  // The WebSocket callback needs the latest value
  const idRef = useRef(id)
  idRef.current = id

  const myId = Number(localStorage.getItem('dm_user_id'))

  // ==========================================================
  // Load all conversations
  // ==========================================================
  const loadConversations = async () => {

    try {

      const token = localStorage.getItem('dm_token')

      if (!token) {
        setLoading(false)
        return
      }

      const response = await fetch(
        `${API_BASE_URL}/messages/conversations`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data?.message ||
          data?.error ||
          'Failed to load conversations'
        )
      }

      setConvos(Array.isArray(data) ? data : [])

    } catch (error) {

      console.error('Conversation error:', error)
      setConvos([])

    } finally {

      setLoading(false)

    }
  }

  
  useEffect(() => {
    loadConversations()

    const handleMessagesUpdated = () => {
      loadConversations()
    }

    window.addEventListener(
      'messagesUpdated',
      handleMessagesUpdated
    )

    return () => {
      window.removeEventListener(
        'messagesUpdated',
        handleMessagesUpdated
      )
    }
  }, [])



  // ==========================================================
  // WebSocket - keep conversation list live
  // ==========================================================
  useEffect(() => {

    const token = localStorage.getItem('dm_token')

    if (!token) return

    const base = API_BASE_URL.replace(/\/api\/?$/, '')
    const wsUrl = base.replace(/^http/, 'ws') + '/ws'

    let firstConnect = true

    const client = new Client({

      brokerURL: wsUrl,

      connectHeaders: {
        Authorization: `Bearer ${token}`
      },

      reconnectDelay: 3000,

      onConnect: () => {

        // After reconnect, refresh the conversation list
        // to catch any missed messages
        if (!firstConnect) {
          loadConversations()
        }

        firstConnect = false

        client.subscribe(
          '/user/queue/messages',
          frame => {

            const m = JSON.parse(frame.body)

            const senderId = Number(m.sender?.id)
            const receiverId = Number(m.receiver?.id)

            const incoming = senderId !== myId

            const otherId =
              incoming
                ? senderId
                : receiverId

            // Is this person's chat currently open?
            const chatOpen =
              String(idRef.current) === String(otherId)

            setConvos(prev => {

              const existing =
                prev.find(
                  c => Number(c.userId) === otherId
                )

              const unread =
                (existing?.unreadCount || 0) +
                (incoming && !chatOpen ? 1 : 0)

              const updated = {

                // Keep existing user information if available
                userId: otherId,

                displayName:
                  existing?.displayName || 'User',

                profileImageUrl:
                  existing?.profileImageUrl || '',

                lastMessage: m.content,

                lastMessageTime: m.createdAt,

                unreadCount: unread
              }

              // Move conversation to the top
              return [
                updated,
                ...prev.filter(
                  c => Number(c.userId) !== otherId
                )
              ]
            })
          }
        )
      }
    })

    client.activate()

    return () => {
      client.deactivate()
    }

  }, [])


  // ==========================================================
  // Opening a chat clears its unread badge
  // ==========================================================
  useEffect(() => {

    if (!id) return

    setConvos(prev =>
      prev.map(c =>
        String(c.userId) === String(id)
          ? {
              ...c,
              unreadCount: 0
            }
          : c
      )
    )

  }, [id])


  // ==========================================================
  // Search conversations
  // ==========================================================
  const filtered = convos.filter(c => {

    const searchText = q.toLowerCase()

    return (
      String(c.userId)
        .toLowerCase()
        .includes(searchText) ||

      String(c.displayName || '')
        .toLowerCase()
        .includes(searchText)
    )
  })


  // ==========================================================
  // Loading state
  // ==========================================================
  if (loading) {

    return (
      <div className="empty-convo">

        <h2>
          Loading messages...
        </h2>

      </div>
    )
  }


  // ==========================================================
  // No conversations
  // ==========================================================
  if (!convos.length && !id) {

    return (
      <div className="empty-convo">

        <div className="bubbles">

          <MessageSquare
            size={54}
            fill="#7c5cff"
            color="#7c5cff"
          />

          <Send
            size={34}
            color="#5b3df0"
            className="plane"
          />

        </div>

        <h2>
          No conversations yet
        </h2>

        <p>
          Start a conversation with someone nearby
          and make a new friend!
        </p>

        <Link
          to="/nearby"
          className="btn btn-primary btn-lg"
        >

          <UserPlus size={18} />

          Find People

        </Link>

      </div>
    )
  }


  // ==========================================================
  // Main Messages Page
  // ==========================================================
  return (

    <div
      className={
        'msg-grid' +
        (id ? ' has-chat' : '')
      }
    >

      {/* =====================================================
          Conversation List
          ===================================================== */}

      <section className="card convo-list">

        <div className="row-between">

          <h2>
            Messages
          </h2>

          <Link
            to="/nearby"
            aria-label="New message"
            className="icon-btn"
          >

            <SquarePen size={19} />

          </Link>

        </div>


        {/* =================================================
            Search
            ================================================= */}

        <div className="field pillfield">

          <Search size={17} />

          <input
            placeholder="Search conversations..."
            value={q}
            onChange={e =>
              setQ(e.target.value)
            }
          />

        </div>


        {/* =================================================
            Conversations
            ================================================= */}

        <div className="convos">

          {filtered.map(c => (

            <ConversationItem
              key={c.userId}
              conversation={c}
              active={
                String(c.userId) === String(id)
              }
            />

          ))}

        </div>

      </section>


      {/* =====================================================
          Chat
          ===================================================== */}

      <section className="card chat">

        <ChatPage id={id} />

      </section>

    </div>
  )
}


/* =========================================================
   Conversation Item

   IMPORTANT:
   No API call here anymore.

   Before:
   Every conversation made:
   GET /messages/user/{userId}

   Now:
   We directly use:
   conversation.displayName
   conversation.profileImageUrl

   These values are already returned by:
   GET /messages/conversations
   ========================================================= */

function ConversationItem({ conversation, active }) {
  const user = {
    id: conversation.userId,
    name: conversation.displayName || 'User',
    age: null,
    gender: '',
    college: '',
    location: '',
    area: '',
    interests: [],
    photo: conversation.profileImageUrl || ''
  }

  const messageDate = conversation.lastMessageTime
    ? new Date(conversation.lastMessageTime)
    : null

  const validDate =
    messageDate && !Number.isNaN(messageDate.getTime())

  const now = new Date()
  const yesterday = new Date(now)
  yesterday.setDate(yesterday.getDate() - 1)

  const isToday =
    validDate && messageDate.toDateString() === now.toDateString()

  const isYesterday =
    validDate && messageDate.toDateString() === yesterday.toDateString()

  const formatTime = date =>
  date.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  })

  let displayTime = ''

  if (validDate) {
    if (isToday) {
      displayTime = formatTime(messageDate)
    } else if (isYesterday) {
      displayTime = 'Yesterday'
    } else {
      displayTime = messageDate.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short'
      })
    }
  }

  return (
    <Link
      to={'/messages/' + user.id}
      className={'convo' + (active ? ' active' : '')}
    >
      <Avatar u={user} size={46} />

      <div>
        <b>{user.name}</b>

        <small className="conversation-last-message">
          {conversation.lastMessage || 'No messages yet'}
        </small>
      </div>

      <div className="cmeta">
        <small>{displayTime}</small>

        {conversation.unreadCount > 0 && (
          <em className="badge purple">
            {conversation.unreadCount}
          </em>
        )}
      </div>
    </Link>
  )
}