import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import {
  Bell,
  Check,
  ChevronRight,
  MessageSquare,
  Heart,
  MapPin,
  Star
} from 'lucide-react'

import API_BASE_URL from '../api/api'


// ==========================================================
// ICONS
// ==========================================================

const IC = {
  msg: [MessageSquare, '#ece7ff', '#6d28d9'],
  heart: [Heart, '#ffe4f6', '#e11fb4'],
  pin: [MapPin, '#efe7ff', '#6d28d9'],
  star: [Star, '#fff4cc', '#f5a300'],
  bell: [Bell, '#ece7ff', '#6d28d9']
}


// ==========================================================
// TABS
// ==========================================================

const TABS = [
  ['all', 'All'],
  ['msg', 'Messages'],
  ['act', 'Activity']
]
const formatNotificationTime = value => {
  if (!value) return ''

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return ''

  const now = new Date()

  const isToday =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate()

  const yesterday = new Date(now)
  yesterday.setDate(now.getDate() - 1)

  const isYesterday =
    date.getFullYear() === yesterday.getFullYear() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getDate() === yesterday.getDate()

  const time = date.toLocaleTimeString('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  })

  if (isToday) return `Today, ${time}`
  if (isYesterday) return `Yesterday, ${time}`

  const dateText = date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short'
  })

  return `${dateText}, ${time}`
}


// ==========================================================
// PAGE
// ==========================================================

export default function NotificationsPage() {

  const nav = useNavigate()

  const [items, setItems] =
    useState([])

  const [tab, setTab] =
    useState('all')

  const [loading, setLoading] =
    useState(true)
  
  const soundEnabledRef = useRef(false)
  const knownNotificationIds = useRef(null)
  const audioContextRef = useRef(null)
  const playNotificationSound = () => {
    if (!soundEnabledRef.current) return

    try {
      const AudioContextClass =
        window.AudioContext || window.webkitAudioContext

      if (!AudioContextClass) return

      if (!audioContextRef.current) {
        audioContextRef.current = new AudioContextClass()
      }

      const audioContext = audioContextRef.current

      if (audioContext.state !== 'running') return

      const oscillator = audioContext.createOscillator()
      const gain = audioContext.createGain()

      oscillator.type = 'sine'
      oscillator.frequency.setValueAtTime(
        880,
        audioContext.currentTime
      )

      gain.gain.setValueAtTime(0.12, audioContext.currentTime)
      gain.gain.exponentialRampToValueAtTime(
        0.001,
        audioContext.currentTime + 0.25
      )

      oscillator.connect(gain)
      gain.connect(audioContext.destination)

      oscillator.start()
      oscillator.stop(audioContext.currentTime + 0.25)
    } catch (error) {
      console.error('Notification sound error:', error)
    }
  }

  // ==========================================================
  // LOAD NOTIFICATIONS
  // ==========================================================

  const loadNotifications = async (
    showLoading = false,
    detectNew = false
  ) => {

    try {

      if (showLoading) {
        setLoading(true)
      }

      const token =
        localStorage.getItem('dm_token')

      if (!token) {

        setItems([])

        return
      }


      const response =
        await fetch(
          `${API_BASE_URL}/notifications`,
          {
            method: 'GET',

            headers: {
              Authorization:
                `Bearer ${token}`
            }
          }
        )


      const responseText =
        await response.text()

      let data = []


      if (responseText) {

        try {

          data =
            JSON.parse(responseText)

        } catch {

          data = []

        }

      }


      if (!response.ok) {

        throw new Error(
          data?.message ||
          data?.error ||
          responseText ||
          'Failed to load notifications'
        )
      }


      const formatted =
        Array.isArray(data)

          ? data.map(n => ({

              id:
                n.id,

              
              type:
                n.type === 'MESSAGE'
                  ? 'msg'
                  : n.type === 'PROFILE_VIEW'
                    ? 'act'
                    : 'act',

              title:
                n.type === 'MESSAGE'
                  ? `${n.actorUser?.displayName ||
                      n.actorUser?.name ||
                      n.actorUser?.email?.split('@')[0] ||
                      'Someone'} sent you a message`
                  : n.type === 'PROFILE_VIEW'
                    ? 'Profile viewed'
                    : n.title || 'Notification',

              text: n.message || '',
              createdAt:
              n.createdAt ??
              n.created_at ??
              n.timestamp ??
              n.createdDate ??
              null,

            time: formatNotificationTime(
              n.createdAt ??
              n.created_at ??
              n.timestamp ??
              n.createdDate ??
              null
            ),

              userId: n.actorUser?.id || null,

              icon:
                n.type === 'MESSAGE'
                  ? 'msg'
                  : n.type === 'PROFILE_VIEW'
                    ? 'heart'
                    : 'bell',


            }))

          : []


      const currentIds = new Set(
  formatted.map(item => item.id)
)

if (knownNotificationIds.current === null) {
  // Initial load: remember existing notifications without a sound.
  knownNotificationIds.current = currentIds
} else if (detectNew) {
  const hasNewNotification = formatted.some(
    item => !knownNotificationIds.current.has(item.id)
  )

  if (hasNewNotification) {
    playNotificationSound()
  }

  knownNotificationIds.current = currentIds
} else {
  knownNotificationIds.current = currentIds
}

setItems(formatted)


    } catch (error) {

      console.error(
        'Notification error:',
        error
      )

      setItems([])

    } finally {

      if (showLoading) {
        setLoading(false)
      }

    }

  }


 // ==========================================================
  // INITIAL LOAD
  // ==========================================================

  
  useEffect(() => {
    let active = true

    const loadSoundPreference = async () => {
      const token = localStorage.getItem('dm_token')

      if (!token) return

      try {
        const response = await fetch(
          `${API_BASE_URL}/settings/me`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        )

        if (!response.ok) return

        const settings = await response.json()
        const enabled = settings.sound === true

        if (active) {
          soundEnabledRef.current = enabled
        }
      } catch (error) {
        console.error('Could not load sound preference:', error)
      }
    }

    loadNotifications(true)
    loadSoundPreference()

    const intervalId = window.setInterval(() => {
      loadNotifications(false, true)
    }, 5000)

    // Browsers may require a user interaction before playing audio.
    const enableAudio = async () => {
      try {
        const AudioContextClass =
          window.AudioContext || window.webkitAudioContext

        if (!AudioContextClass) return

        if (!audioContextRef.current) {
          audioContextRef.current = new AudioContextClass()
        }

        if (audioContextRef.current.state === 'suspended') {
          await audioContextRef.current.resume()
        }
      } catch (error) {
        console.error('Could not enable notification audio:', error)
      }
    }

    window.addEventListener('pointerdown', enableAudio)
    window.addEventListener('keydown', enableAudio)

    return () => {
      active = false
      window.clearInterval(intervalId)
      window.removeEventListener('pointerdown', enableAudio)
      window.removeEventListener('keydown', enableAudio)
    }
  }, [])
  

  



  // ==========================================================
  // COUNT
  // ==========================================================

  const cnt = type => {

    return items.filter(
      item =>
        item.unread &&
        (
          type === 'all' ||
          item.type === type
        )
    ).length

  }


  // ==========================================================
  // MARK ONE AS READ
  // ==========================================================

  const markRead = async id => {

    try {

      const token =
        localStorage.getItem('dm_token')

      if (!token) {
        return
      }


      const response =
        await fetch(
          `${API_BASE_URL}/notifications/${id}/read`,
          {
            method: 'PUT',

            headers: {
              Authorization:
                `Bearer ${token}`
            }
          }
        )


      if (!response.ok) {

        throw new Error(
          'Failed to mark notification as read'
        )
      }


      setItems(prev =>
        prev.map(item =>
          item.id === id
            ? {
                ...item,
                unread: false
              }
            : item
        )
      )


      window.dispatchEvent(
        new Event(
          'notificationsUpdated'
        )
      )


    } catch (error) {

      console.error(
        'Mark read error:',
        error
      )

    }

  }


  // ==========================================================
  // MARK ALL AS READ
  // ==========================================================

  const markAllRead = async () => {

    try {

      const token =
        localStorage.getItem('dm_token')

      if (!token) {
        return
      }


      const response =
        await fetch(
          `${API_BASE_URL}/notifications/read-all`,
          {
            method: 'PUT',

            headers: {
              Authorization:
                `Bearer ${token}`
            }
          }
        )


      if (!response.ok) {

        throw new Error(
          'Failed to mark all notifications as read'
        )
      }


      setItems(prev =>
        prev.map(item => ({
          ...item,
          unread: false
        }))
      )


      window.dispatchEvent(
        new Event(
          'notificationsUpdated'
        )
      )


    } catch (error) {

      console.error(
        'Mark all read error:',
        error
      )

    }

  }


  // ==========================================================
  // OPEN NOTIFICATION
  // ==========================================================

  const openNotification =
    async item => {

      await markRead(
        item.id
      )


      // ======================================================
      // MESSAGE
      // ======================================================

      if (
        item.type === 'msg' &&
        item.userId
      ) {

        nav(
          `/messages/${item.userId}`
        )

        return
      }


      // ======================================================
      // OTHER NOTIFICATION
      // ======================================================

      if (item.userId) {

        nav(
          `/user/${item.userId}`
        )

      }

    }


  // ==========================================================
  // FILTER
  // ==========================================================

  const list =
    items.filter(
      item =>
        tab === 'all' ||
        item.type === tab
    )


  // ==========================================================
  // LOADING
  // ==========================================================

  if (loading) {

    return (

      <div className="notif-grid">

        <section className="card pad">

          <div className="notif-head">

            <span className="ic-xl">

              <Bell
                size={32}
                fill="#6d28d9"
                color="#6d28d9"
              />

            </span>


            <div>

              <h1>
                Notifications
              </h1>

              <p className="sub">
                Loading your notifications...
              </p>

            </div>

          </div>

        </section>

      </div>

    )

  }


  // ==========================================================
  // MAIN PAGE
  // ==========================================================

  return (

    <div className="notif-grid">


      <section className="card pad">


        {/* ==================================================
            HEADER
        ================================================== */}

        <div className="notif-head">

          <span className="ic-xl">

            <Bell
              size={32}
              fill="#6d28d9"
              color="#6d28d9"
            />

          </span>


          <div>

            <h1>
              Notifications
            </h1>

            <p className="sub">

              Stay updated with your connections,
              messages and activity.

            </p>

          </div>


          <button
            className="btn btn-outline"
            onClick={markAllRead}
          >

            <Check size={16} />

            Mark all as read

          </button>

        </div>


        {/* ==================================================
            TABS
        ================================================== */}

        <div className="tabs4">

          {TABS.map(
            ([key, label]) => (

              <button
                key={key}

                className={
                  tab === key
                    ? 'on'
                    : ''
                }

                onClick={() =>
                  setTab(key)
                }
              >

                {label}


                {cnt(key) > 0 && (

                  <em className="badge">

                    {cnt(key)}

                  </em>

                )}

              </button>

            )
          )}

        </div>


        {/* ==================================================
            NOTIFICATIONS
        ================================================== */}

        <div className="nlist">

          {list.map(item => {

            const [
              Icon,
              bg,
              fg
            ] =
              IC[item.icon] ||
              IC.bell


            return (

              <div
                key={item.id}

                className={
                  'nitem' +
                  (
                    item.unread
                      ? ' unread'
                      : ''
                  )
                }
              >


                {/* ==========================================
                    MAIN NOTIFICATION
                ========================================== */}

                <button
                  className="nmain"

                  onClick={() =>
                    openNotification(
                      item
                    )
                  }
                >

                  <span
                    className="nic"

                    style={{
                      background: bg,
                      color: fg
                    }}
                  >

                    <Icon size={22} />

                  </span>


                  <div>
                    <b>
                      {item.title}
                    </b>

                    <small>
                      {item.text}
                    </small>

                    {item.time && (
                      <small className="notification-time">
                        {item.time}
                      </small>
                    )}
                  </div>


                  <span className="ntime">

                    {item.time}

                    {item.unread && (

                      <i className="udot" />

                    )}

                  </span>


                  <ChevronRight
                    size={17}
                    color="#6b76a8"
                  />

                </button>

              </div>

            )

          })}


          {/* ==================================================
              EMPTY
          ================================================== */}

          {!list.length && (

            <p className="muted center-t">

              You're all caught up.

            </p>

          )}

        </div>

      </section>


      {/* ====================================================
          RIGHT SIDE
      ==================================================== */}

      <aside className="notif-side">

        <div className="bell-art">

          <Bell
            size={72}
            fill="#b9a5ff"
            color="#7c5cff"
          />

          <em>
            {cnt('all')}
          </em>

        </div>


        <span className="script">

          Stay
          <br />
          Connected

        </span>


        <p>

          New people, new conversations,
          new possibilities.

        </p>

      </aside>

    </div>

  )

}