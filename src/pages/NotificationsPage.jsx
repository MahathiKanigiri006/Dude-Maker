import { useEffect, useState } from 'react'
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


  // ==========================================================
  // LOAD NOTIFICATIONS
  // ==========================================================

  const loadNotifications = async (
    showLoading = false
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
                  : 'act',

              title:
                n.title ||
                'Notification',

              text:
                n.type === 'MESSAGE'
                  ? 'You got a new message'
                  : (
                      n.message || ''
                    ),

              time:
                n.createdAt
                  ? new Date(
                      n.createdAt
                    ).toLocaleString(
                      [],
                      {
                        dateStyle:
                          'short',

                        timeStyle:
                          'short'
                      }
                    )
                  : '',

              unread:
                !n.read,

              userId:
                n.actorUser?.id ||
                null,

              icon:
                n.type === 'MESSAGE'
                  ? 'msg'
                  : 'bell'

            }))

          : []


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

  const initializeNotifications = async () => {

    // Load and display all notifications
    await loadNotifications(true)

    // Opening the Notifications page marks
    // all notifications as read
    await markAllRead()

  }

  initializeNotifications()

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