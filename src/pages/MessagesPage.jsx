import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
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

  useEffect(() => {

    const loadConversations = async () => {

      try {

        const token =
          localStorage.getItem('dm_token')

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

        setConvos(
          Array.isArray(data) ? data : []
        )

      } catch (error) {

        console.error(
          'Conversation error:',
          error
        )

        setConvos([])

      } finally {

        setLoading(false)

      }
    }

    loadConversations()

  }, [])


  const filtered = convos.filter(c =>
    String(c.userId).includes(
      q.toLowerCase()
    )
  )


  if (loading) {

    return (
      <div className="empty-convo">
        <h2>Loading messages...</h2>
      </div>
    )

  }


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

        <h2>No conversations yet</h2>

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


  return (
    <div
      className={
        'msg-grid' +
        (id ? ' has-chat' : '')
      }
    >

      <section className="card convo-list">

        <div className="row-between">

          <h2>Messages</h2>

          <Link
            to="/nearby"
            aria-label="New message"
            className="icon-btn"
          >
            <SquarePen size={19} />
          </Link>

        </div>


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


        <div className="convos">

          {filtered.map(c => (

            <ConversationItem
              key={c.userId}
              conversation={c}
              active={
                String(c.userId) ===
                String(id)
              }
            />

          ))}

        </div>

      </section>


      <section className="card chat">

        <ChatPage id={id} />

      </section>

    </div>
  )
}


function ConversationItem({
  conversation,
  active
}) {

  const [user, setUser] = useState(null)

  useEffect(() => {

    const loadUser = async () => {

      try {

        const token =
          localStorage.getItem('dm_token')

        const response = await fetch(
          `${API_BASE_URL}/profiles/${conversation.userId}`,
          {
            headers: {
              Authorization:
                `Bearer ${token}`
            }
          }
        )

        const data =
          await response.json()

        if (response.ok) {

          let interests = []

          try {
            interests = data.interests
              ? JSON.parse(data.interests)
              : []
          } catch {
            interests = []
          }

          setUser({
            id: data.userId,
            name: data.displayName,
            age: data.age,
            gender: data.gender,
            college: data.college,
            location: data.locationText,
            area: data.locationText,
            interests,
            photo:
              data.profileImageUrl || ''
          })
        }

      } catch (error) {

        console.error(
          'Profile loading error:',
          error
        )

      }

    }

    loadUser()

  }, [conversation.userId])


  if (!user) {

    return (
      <div className="convo">
        <small>Loading...</small>
      </div>
    )
  }


  return (

    <Link
      to={'/messages/' + user.id}
      className={
        'convo' +
        (active ? ' active' : '')
      }
    >

      <Avatar
        u={user}
        size={46}
      />

      <div>

        <b>{user.name}</b>

        <small>
          {conversation.lastMessage ||
            'Say hello'}
        </small>

      </div>


      <div className="cmeta">

        <small>
          {conversation.lastMessageTime
            ? new Date(
                conversation.lastMessageTime
              ).toLocaleTimeString(
                [],
                {
                  hour: '2-digit',
                  minute: '2-digit'
                }
              )
            : ''
          }
        </small>


        {conversation.unreadCount > 0 && (

          <em className="badge purple">
            {conversation.unreadCount}
          </em>

        )}

      </div>

    </Link>
  )
}