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

const EXACT = ['/profile', '/messages']

/* The single, shared left sidebar (desktop). */
export default function Sidebar() {

  const nav = useNavigate()

  const [, setAuth] =
    useLS('dm_auth', null)

  const [me] =
    useLS('dm_me', DEFAULT_ME)

  // Number of unread messages from backend
  const [unreadMessages, setUnreadMessages] =
    useState(0)


  /*
   * Get ONLY the unread message count from Spring Boot.
   *
   * OLD:
   * GET /messages/unread/all
   *
   * NEW:
   * GET /messages/unread/count
   *
   * This is faster because we receive only a number
   * instead of downloading all unread messages.
   */
  useEffect(() => {

    const loadUnreadMessages = async () => {

      try {

        const token =
          localStorage.getItem('dm_token')

        if (!token) {
          setUnreadMessages(0)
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


        if (!response.ok) {
          return
        }


        const data =
          await response.json()


        // Backend returns the unread count
        setUnreadMessages(
          Number(data) || 0
        )


      } catch (error) {

        console.error(
          'Failed to load unread message count:',
          error
        )

      }
    }


    // Load immediately
    loadUnreadMessages()


    // Check every 30 seconds
    const interval =
      setInterval(
        loadUnreadMessages,
        30000
      )


    return () =>
      clearInterval(interval)

  }, [])


  const logout = () => {

    nav('/')

    setAuth(null)

  }


  return (

    <aside className="side">

      {/* Logo */}
      <Link
        to="/home"
        className="side-logo"
      >

        <img
          src="/reference/logo.jpg"
          alt="DudeMaker"
        />

      </Link>


      {/* Navigation */}
      <nav aria-label="Main">

        {NAV.map(
          ([to, label, Icon]) => (

            <NavLink
              key={to}
              to={to}
              end={EXACT.includes(to)}
              className={({ isActive }) =>
                'nav-item' +
                (isActive
                  ? ' active'
                  : '')
              }
            >

              <Icon size={19} />


              <span>
                {label}
              </span>


              {/* ONLY Messages gets the unread badge */}
              {to === '/messages' &&
                unreadMessages > 0 && (

                  <em
                    style={{
                      marginLeft: 'auto',
                      minWidth: '20px',
                      height: '20px',
                      padding: '0 6px',
                      borderRadius: '10px',
                      backgroundColor: '#ff4d6d',
                      color: '#ffffff',
                      fontSize: '11px',
                      fontWeight: '700',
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

          )
        )}

      </nav>


      {/* Current User */}
      <div className="side-user">

        <Avatar
          u={me}
          size={38}
        />


        <div>

          <b>
            {me.name}
          </b>

          <small>

            <i className="dot" />

            Online

          </small>

        </div>


        <button
          onClick={logout}
          title="Logout"
          aria-label="Logout"
        >

          <LogOut size={18} />

        </button>

      </div>

    </aside>

  )
}


/* Mobile/tablet navigation */
export function MobileTabBar() {

  return (

    <nav
      className="tabbar"
      aria-label="Main"
    >

      {NAV.map(
        ([to, label, Icon]) => (

          <NavLink
            key={to}
            to={to}
            aria-label={label}
            end={EXACT.includes(to)}
            className={({ isActive }) =>
              isActive
                ? 'active'
                : ''
            }
          >

            <Icon size={21} />

          </NavLink>

        )
      )}

    </nav>

  )
}