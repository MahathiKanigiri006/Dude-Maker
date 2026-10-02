import { Link } from 'react-router-dom'
import { Bell } from 'lucide-react'
import { useEffect, useState } from 'react'

import { useLS, DEFAULT_ME } from '../data'
import Avatar from './Avatar'
import TopSearchBar from './TopSearchBar'
import API_BASE_URL from '../api/api'

/* The one shared top navbar. */
export default function TopNavbar({ showSearch = true }) {

  const [me] = useLS('dm_me', DEFAULT_ME)
  const [unread, setUnread] = useState(0)

  // Unread notification count (one COUNT query on the backend)
  const loadUnreadNotifications = async () => {

    try {

      const token = localStorage.getItem('dm_token')

      if (!token) {
        setUnread(0)
        return
      }

      const response = await fetch(
        `${API_BASE_URL}/notifications/unread/count`,
        { headers: { Authorization: `Bearer ${token}` } }
      )

      if (!response.ok) return

      const count = await response.json()
      setUnread(Number(count) || 0)

    } catch (error) {
      console.error('Failed to load notification count:', error)
    }
  }

  useEffect(() => {

    loadUnreadNotifications()

    // Refresh every 30 seconds
    const interval = setInterval(loadUnreadNotifications, 30000)

    // Refresh immediately when NotificationsPage marks something as read
    const handleNotificationUpdate = () => loadUnreadNotifications()

    window.addEventListener('notificationsUpdated', handleNotificationUpdate)

    return () => {
      clearInterval(interval)
      window.removeEventListener('notificationsUpdated', handleNotificationUpdate)
    }

  }, [])

  return (

    <header className="top">

      <Link to="/home" className="top-logo">
        <img src="/reference/logo.jpg" alt="DudeMaker" />
      </Link>

      {showSearch && <TopSearchBar />}

      {/* Notification Bell */}
      <Link
        to="/notifications"
        className="bell"
        aria-label="Notifications"
      >
        <Bell size={21} />

        {unread > 0 && (
          <em className="badge">{unread}</em>
        )}
      </Link>

      {/* Profile */}
      <Link to="/profile" aria-label="My profile">
        <Avatar u={me} size={38} />
      </Link>

    </header>
  )
}