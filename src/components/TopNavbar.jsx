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

  useEffect(() => {

    let cancelled = false
    let interval = null

    const loadUnreadNotifications = async () => {

      try {

        const token = localStorage.getItem('dm_token')

        if (!token) {
          if (!cancelled) {
            setUnread(0)
          }
          return
        }

        const response = await fetch(
          `${API_BASE_URL}/notifications/unread/count`,
          {
            method: 'GET',
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        )

        if (!response.ok) {
          return
        }

        const count = await response.json()

        if (!cancelled) {
          setUnread(Number(count) || 0)
        }

      } catch (error) {

        if (!cancelled) {
          console.error(
            'Failed to load notification count:',
            error
          )
        }

      }
    }


    // Load once when navbar is mounted
    loadUnreadNotifications()


    // Refresh every 30 seconds
    interval = setInterval(
      loadUnreadNotifications,
      3000
    )


    // Refresh immediately when notifications change
    const handleNotificationUpdate = () => {
      loadUnreadNotifications()
    }

    window.addEventListener(
      'notificationsUpdated',
      handleNotificationUpdate
    )


    return () => {

      cancelled = true

      if (interval) {
        clearInterval(interval)
      }

      window.removeEventListener(
        'notificationsUpdated',
        handleNotificationUpdate
      )

    }

  }, [])


  return (

    <header className="top">

      <Link
        to="/home"
        className="top-logo"
      >

        <img
          src="/reference/logo.jpg"
          alt="DudeMaker"
        />

      </Link>


      {showSearch && <TopSearchBar />}


      {/* Notification Bell */}
      <Link
        to="/notifications"
        className="bell"
        aria-label="Notifications"
        onClick={async () => {
          const token = localStorage.getItem('dm_token');

          // Hide the badge immediately
          setUnread(0);

          try {
            const response = await fetch(
              `${API_BASE_URL}/notifications/read-all`,
              {
                method: 'PUT',
                headers: {
                  Authorization: `Bearer ${token}`,
                },
              }
            );

            if (!response.ok) {
              throw new Error('Failed to mark notifications as read');
            }

            // Refresh the navbar count after updating the backend
            window.dispatchEvent(new Event('notificationsUpdated'));
          } catch (error) {
            console.error(
              'Failed to mark notifications as read:',
              error
            );

            // Restore the actual count if the request fails
            const countResponse = await fetch(
              `${API_BASE_URL}/notifications/unread/count`,
              {
                headers: {
                  Authorization: `Bearer ${token}`,
                },
              }
            );

            if (countResponse.ok) {
              const count = await countResponse.json();
              setUnread(Number(count) || 0);
            }
          }
        }}
      >
        <Bell size={21} />

        {unread > 0 && (
          <em className="badge">
            {unread}
          </em>
        )}
      </Link>


      {/* Profile */}
      <Link
        to="/profile"
        aria-label="My profile"
      >

        <Avatar
          u={me}
          size={38}
        />

      </Link>

    </header>

  )
}