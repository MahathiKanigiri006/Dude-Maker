import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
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

export default function ChatPage({ id }) {

  const [u, setU] = useState(null)
  const [msgs, setMsgs] = useState([])
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(true)

  const body = useRef()

  // Get user profile + conversation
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

        // -----------------------------
        // 1. Get user's profile
        // -----------------------------

        const profileResponse = await fetch(
          `${API_BASE_URL}/profiles/${id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        )

        const profileText =
          await profileResponse.text()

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
            'Unable to load user profile'
          )
        }

        // Convert backend profile to the format Avatar expects
        let interests = []

        try {
          interests = profileData.interests
            ? JSON.parse(profileData.interests)
            : []
        } catch {
          interests = []
        }

        setU({
          id: profileData.userId,
          userId: profileData.userId,
          name: profileData.displayName,
          age: profileData.age,
          gender: profileData.gender,
          college: profileData.college,
          area: profileData.locationText,
          location: profileData.locationText,
          about: profileData.aboutMe,
          interests,
          photo: profileData.profileImageUrl || ''
        })


        // -----------------------------
        // 2. Get conversation
        // -----------------------------

        const messageResponse = await fetch(
          `${API_BASE_URL}/messages/${id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        )

        const messageText =
          await messageResponse.text()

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
            'Unable to load messages'
          )
        }

        setMsgs(
          Array.isArray(messageData)
            ? messageData
            : []
        )
        // Mark received messages as read
      await fetch(
        `${API_BASE_URL}/messages/${id}/read`,
        {
          method: 'PUT',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      } catch (error) {

        console.error(
          'Chat loading error:',
          error
        )

        // Fallback to old frontend user data if available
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


  // Scroll to bottom
  useEffect(() => {

    if (body.current) {
      body.current.scrollTop =
        body.current.scrollHeight
    }

  }, [msgs])


  if (loading) {

    return (
      <div className="chat-empty">

        <MessageSquare
          size={40}
          color="#8b8fe0"
        />

        <b>Loading conversation...</b>

      </div>
    )
  }


  if (!u) {

    return (
      <div className="chat-empty">

        <MessageSquare
          size={40}
          color="#8b8fe0"
        />

        <b>Unable to load this user</b>

        <small>
          Please try again.
        </small>

      </div>
    )
  }


  // -----------------------------
  // Send message
  // -----------------------------

  const send = async e => {

    e.preventDefault()

    const messageText = text.trim()

    if (!messageText) return

    try {

      const token =
        localStorage.getItem('dm_token')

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

      const responseText =
        await response.text()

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
          'Failed to send message'
        )

      }

      // Add saved MySQL message to UI
      setMsgs(prev => [
        ...prev,
        data
      ])

      setText('')

    } catch (error) {

      console.error(
        'Send message error:',
        error
      )

      alert(
        error.message ||
        'Failed to send message'
      )

    }

  }


  const currentUserId =
    Number(
      localStorage.getItem('dm_user_id')
    )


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


        <Link
          to={'/user/' + id}
          className="chat-who"
        >

          <Avatar
            u={u}
            size={44}
          />

          <div>

            <b>{u.name}</b>

            <small>
              <i className="dot" />
              Online
            </small>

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

      <div
        className="chat-body"
        ref={body}
      >

        {!msgs.length && (
          <p className="muted center-t">
            No messages yet.
            Say hello to {u.name}.
          </p>
        )}


        {msgs.map((m, i) => {

          const senderId =
            Number(m.sender?.id)

          const isMine =
            senderId === currentUserId

          return (
            <div
              key={m.id || i}
              className={
                'msg' +
                (isMine ? ' me' : '')
              }
            >

              {!isMine && (
                <Avatar
                  u={u}
                  size={32}
                />
              )}


              <div className="bubble">

                {m.content}

                <small>
                  {m.createdAt
                    ? new Date(
                        m.createdAt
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

              </div>

            </div>
          )

        })}

      </div>


      {/* Message Input */}

      <form
        className="chat-input"
        onSubmit={send}
      >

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
            onChange={e =>
              setText(e.target.value)
            }
          />

          <Smile
            size={19}
            color="#8b8fe0"
          />

        </div>


        <button
          className="send"
          aria-label="Send message"
        >
          <Send size={19} />
        </button>

      </form>

    </>
  )
}