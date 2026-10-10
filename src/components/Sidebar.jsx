import { NavLink, Link, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'

import {
  Home,
  MapPin,
  MessageSquare,
  Bell,
  User,
  Settings,
  Ban,
  LogOut
} from 'lucide-react'

import { useLS, DEFAULT_ME } from '../data'
import Avatar from './Avatar'
import API_BASE_URL from '../api/api'

export const NAV = [
  ['/home', 'Home', Home],
  ['/nearby', 'Nearby Users', MapPin],
  ['/messages', 'Messages', MessageSquare],
  ['/notifications', 'Notifications', Bell],
  ['/profile', 'My Profile', User],
  ['/settings', 'Settings', Settings],
  ['/blocked', 'Blocked Users', Ban],
]

const EXACT = [
  '/profile',
  '/messages'
]

export default function Sidebar() {
  const nav = useNavigate()

  const [, setAuth] = useLS('dm_auth', null)
  const [me] = useLS('dm_me', DEFAULT_ME)

  const [unreadMessages, setUnreadMessages] = useState(0)
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false)

  useEffect(() => {
    let cancelled = false
    let interval = null

    const loadUnreadMessages = async () => {
      try {
        const token = localStorage.getItem('dm_token')

        if (!token) {
          if (!cancelled) {
            setUnreadMessages(0)
          }
          return
        }

        const response = await fetch(
          `${API_BASE_URL}/messages/unread/count`,
          {
            method: 'GET',
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        )

        if (!response.ok) return

        const data = await response.json()

        if (!cancelled) {
          setUnreadMessages(Number(data) || 0)
        }
      } catch (error) {
        if (!cancelled) {
          console.error(
            'Failed to load unread message count:',
            error
          )
        }
      }
    }

    loadUnreadMessages()

    interval = setInterval(loadUnreadMessages, 30000)

    const handleMessagesUpdated = () => {
      loadUnreadMessages()
    }

    window.addEventListener(
      'messagesUpdated',
      handleMessagesUpdated
    )

    return () => {
      cancelled = true

      if (interval) {
        clearInterval(interval)
      }

      window.removeEventListener(
        'messagesUpdated',
        handleMessagesUpdated
      )
    }
  }, [])

  // Confirmed logout
  const logout = () => {
    setShowLogoutConfirm(false)

    localStorage.removeItem('dm_token')
    localStorage.removeItem('dm_user_id')
    localStorage.removeItem('dm_auth')

    setAuth(null)
    nav('/login', { replace: true })
  }

  // Close confirmation with Escape
  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setShowLogoutConfirm(false)
      }
    }

    window.addEventListener('keydown', handleEscape)

    return () => {
      window.removeEventListener('keydown', handleEscape)
    }
  }, [])

  return (
    <aside className="side">
      {/* Logo */}
      <Link to="/home" className="side-logo">
        <img
          src="/reference/logo.jpg"
          alt="DudeMaker"
        />
      </Link>

      {/* Navigation */}
      <nav aria-label="Main">
        {NAV.map(([to, label, Icon]) => (
          <NavLink
            key={to}
            to={to}
            end={EXACT.includes(to)}
            className={({ isActive }) =>
              'nav-item' + (isActive ? ' active' : '')
            }
          >
            <Icon size={19} />

            <span>{label}</span>

            {to === '/messages' && unreadMessages > 0 && (
              <em
                style={{
                  marginLeft: 'auto',
                  minWidth: 20,
                  height: 20,
                  padding: '0 6px',
                  borderRadius: 10,
                  backgroundColor: '#ff4d6d',
                  color: '#ffffff',
                  fontSize: 11,
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  lineHeight: '20px',
                  fontStyle: 'normal'
                }}
              >
                {unreadMessages}
              </em>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Current User */}
      <div className="side-user">
        <Avatar u={me} size={38} />

        <div>
          <b>{me.name}</b>

          <small>
            <i className="dot" />
            Online
          </small>
        </div>

        <button
          type="button"
          onClick={() => setShowLogoutConfirm(true)}
          title="Logout"
          aria-label="Logout"
        >
          <LogOut size={18} />
        </button>
      </div>

      {/* Logout confirmation popup */}
      {showLogoutConfirm && (
        <div
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setShowLogoutConfirm(false)
            }
          }}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.55)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 10000,
            padding: 20
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="sidebar-logout-title"
            style={{
              background: '#ffffff',
              borderRadius: 16,
              padding: 24,
              width: '100%',
              maxWidth: 380,
              boxShadow: '0 15px 40px rgba(0, 0, 0, 0.25)'
            }}
          >
            <h2
              id="sidebar-logout-title"
              style={{
                margin: '0 0 10px',
                color: '#172554',
                fontSize: 20
              }}
            >
              Confirm Logout
            </h2>

            <p
              style={{
                color: '#64748b',
                margin: '0 0 24px'
              }}
            >
              Are you sure you want to log out of DudeMaker?
            </p>

            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                gap: 12
              }}
            >
              <button
                type="button"
                onClick={() => setShowLogoutConfirm(false)}
                style={{
                  padding: '10px 18px',
                  border: '1px solid #cbd5e1',
                  borderRadius: 8,
                  background: '#ffffff',
                  color: '#334155',
                  cursor: 'pointer',
                  fontWeight: 600
                }}
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={logout}
                style={{
                  padding: '10px 18px',
                  border: 'none',
                  borderRadius: 8,
                  background: '#dc2626',
                  color: '#ffffff',
                  cursor: 'pointer',
                  fontWeight: 600
                }}
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </aside>
  )
}

/* Mobile/tablet navigation */
export function MobileTabBar() {
  return (
    <nav className="tabbar" aria-label="Main">
      {NAV.map(([to, label, Icon]) => (
        <NavLink
          key={to}
          to={to}
          aria-label={label}
          end={EXACT.includes(to)}
          className={({ isActive }) =>
            isActive ? 'active' : ''
          }
        >
          <Icon size={21} />
        </NavLink>
      ))}
    </nav>
  )
}