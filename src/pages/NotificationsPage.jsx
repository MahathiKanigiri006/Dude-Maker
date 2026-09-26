import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Bell,
  Check,
  ChevronRight,
  Users,
  MessageSquare,
  Heart,
  MapPin,
  Star,
  UserPlus,
  Eye
} from 'lucide-react'

import Avatar from '../components/Avatar'
import API_BASE_URL from '../api/api'

const IC = {
  users: [Users, '#dcf7ee', '#0fa37f'],
  msg: [MessageSquare, '#ece7ff', '#6d28d9'],
  heart: [Heart, '#ffe4f6', '#e11fb4'],
  users2: [Users, '#e2f0ff', '#1673ff'],
  pin: [MapPin, '#efe7ff', '#6d28d9'],
  star: [Star, '#fff4cc', '#f5a300'],
  bell: [Bell, '#ece7ff', '#6d28d9']
}

const TABS = [
  ['all', 'All'],
  ['msg', 'Messages'],
  ['req', 'Friend Requests'],
  ['act', 'Activity']
]

export default function NotificationsPage() {

  const nav = useNavigate()

  const [items, setItems] = useState([])
  const [tab, setTab] = useState('all')
  const [loading, setLoading] = useState(true)

  // Load notifications from backend
  const loadNotifications = async () => {

    try {

      const token =
        localStorage.getItem('dm_token')

      if (!token) {
        setLoading(false)
        return
      }

      const response = await fetch(
        `${API_BASE_URL}/notifications`,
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
          'Failed to load notifications'
        )
      }

      setItems(
        Array.isArray(data)
          ? data.map(n => ({
              id: n.id,
              type:
                n.type === 'MESSAGE'
                  ? 'msg'
                  : n.type === 'FRIEND_REQUEST'
                    ? 'req'
                    : 'act',

              title: n.title || 'Notification',

              text:
                n.message || '',

              time:
                n.createdAt
                  ? new Date(
                      n.createdAt
                    ).toLocaleString([], {
                      dateStyle: 'short',
                      timeStyle: 'short'
                    })
                  : '',

              unread: !n.read,

              pending: n.pending,

              u: n.actorUser?.id || null,

              icon:
                n.type === 'MESSAGE'
                  ? 'msg'
                  : 'bell'
            }))
          : []
      )

    } catch (error) {

      console.error(
        'Notification error:',
        error
      )

      setItems([])

    } finally {

      setLoading(false)

    }
  }


  useEffect(() => {
    loadNotifications()
  }, [])


  const cnt = t =>
    items.filter(
      n =>
        n.unread &&
        (t === 'all' || n.type === t)
    ).length


  // Mark notification as read locally
  const markRead = id => {

    setItems(prev =>
      prev.map(n =>
        n.id === id
          ? { ...n, unread: false }
          : n
      )
    )

  }


  // Open notification
  const open = n => {

    markRead(n.id)

    if (n.type === 'msg' && n.u) {
      nav('/messages/' + n.u)
    }

    else if (n.u) {
      nav('/user/' + n.u)
    }

  }


  const list = items.filter(
    n =>
      tab === 'all' ||
      n.type === tab
  )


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
              <h1>Notifications</h1>
              <p className="sub">
                Loading your notifications...
              </p>
            </div>

          </div>

        </section>

      </div>
    )
  }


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

            <h1>Notifications</h1>

            <p className="sub">
              Stay updated with your connections,
              messages and activity.
            </p>

          </div>


          <button
            className="btn btn-outline"
            onClick={() =>
              setItems(prev =>
                prev.map(n => ({
                  ...n,
                  unread: false
                }))
              )
            }
          >

            <Check size={16} />

            Mark all as read

          </button>

        </div>


        {/* Tabs */}

        <div className="tabs4">

          {TABS.map(([k, label]) => (

            <button
              key={k}
              className={
                tab === k
                  ? 'on'
                  : ''
              }
              onClick={() =>
                setTab(k)
              }
            >

              {label}

              {cnt(k) > 0 && (

                <em className="badge">
                  {cnt(k)}
                </em>

              )}

            </button>

          ))}

        </div>


        {/* Notification list */}

        <div className="nlist">

          {list.map(n => {

            const [I, bg, fg] =
              IC[n.icon] || IC.bell

            const B =
              n.type === 'req'
                ? UserPlus
                : n.type === 'msg'
                  ? MessageSquare
                  : Eye


            return (

              <div
                key={n.id}
                className={
                  'nitem' +
                  (n.unread
                    ? ' unread'
                    : '')
                }
              >

                <button
                  className="nmain"
                  onClick={() =>
                    open(n)
                  }
                >

                  <span
                    className="nic"
                    style={{
                      background: bg,
                      color: fg
                    }}
                  >

                    <I size={22} />

                  </span>


                  <div>

                    <b>{n.title}</b>

                    <small>
                      {n.text}
                    </small>

                  </div>


                  <span className="ntime">

                    {n.time}

                    {n.unread && (
                      <i className="udot" />
                    )}

                  </span>


                  <ChevronRight
                    size={17}
                    color="#6b76a8"
                  />

                </button>


                {n.pending && (

                  <div className="nactions">

                    <button
                      className="btn btn-primary sm"
                      onClick={() =>
                        setItems(prev =>
                          prev.map(x =>
                            x.id === n.id
                              ? {
                                  ...x,
                                  pending: false,
                                  unread: false,
                                  text:
                                    'is now your friend'
                                }
                              : x
                          )
                        )
                      }
                    >
                      Accept
                    </button>


                    <button
                      className="btn btn-outline sm"
                      onClick={() =>
                        setItems(prev =>
                          prev.map(x =>
                            x.id === n.id
                              ? {
                                  ...x,
                                  pending: false,
                                  unread: false,
                                  text:
                                    'request declined'
                                }
                              : x
                          )
                        )
                      }
                    >
                      Decline
                    </button>

                  </div>

                )}

              </div>

            )

          })}


          {!list.length && (

            <p className="muted center-t">
              You're all caught up.
            </p>

          )}

        </div>

      </section>


      {/* Right side */}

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
          Stay<br />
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