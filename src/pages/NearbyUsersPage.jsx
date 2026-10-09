import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import {
  MapPin,
  Car,
  Footprints,
    ArrowRight,
  SlidersHorizontal,
  User,
  MessageCircle,
  Ban

} from 'lucide-react'

import { useLS, SEED_BLOCKED } from '../data'
import Avatar from '../components/Avatar'
import { Pill } from '../components/Bits'
import API_BASE_URL from '../api/api'
import { popup, ActionMenu } from '../components/Popup'
import usePresence from '../components/usePresence'

export default function NearbyUsersPage() {
  const [sp] = useSearchParams()
  const q = sp.get('q') || ''

  const [g, setG] = useState('All')
  const [open, setOpen] = useState(false)

  const [radius, setRadius] = useState(10)
  const [users, setUsers] = useState([])
  const onlineMap = usePresence(users.map(u => u.userId))
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [blocked, setBlocked] = useLS('dm_blocked', SEED_BLOCKED)

  const nav = useNavigate()

  // Block a user from the card menu (same existing API used on the profile page)
  const blockFromCard = async u => {
    const confirmed = await popup.confirm({
      title: `Block ${u.displayName}?`,
      message: 'They will no longer appear here and cannot message you. You can unblock them any time from Blocked Users.',
      confirmText: 'Block',
      tone: 'danger'
    })

    if (!confirmed) return

    try {
      const token = localStorage.getItem('dm_token')

      const response = await fetch(
        `${API_BASE_URL}/blocks/${u.userId}`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      if (!response.ok) {
        throw new Error(
          (await response.text()) || 'Failed to block user'
        )
      }

      setBlocked(previous => [
        {
          id: String(u.userId),
          name: u.displayName || 'User',
          area: u.locationText || '',
          age: u.age || '',
          when: 'Blocked just now',
          reason: 'Blocked by you'
        },
        ...previous.filter(
          item => String(item.id) !== String(u.userId)
        )
      ])

      popup.toast(`${u.displayName} has been blocked.`, 'success')
    } catch (err) {
      popup.alert({
        title: 'Could not block user',
        message: err.message || 'Something went wrong',
        tone: 'danger'
      })
    }
  }

  // Get nearby users from Spring Boot
  useEffect(() => {
    const fetchNearbyUsers = async () => {
      try {
        setLoading(true)
        setError('')

        const token = localStorage.getItem('dm_token')

        if (!token) {
          setError('Please login again.')
          setLoading(false)
          return
        }

        const response = await fetch(
          `${API_BASE_URL}/nearby?radius=${radius}`,
          {
            method: 'GET',
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        )

        const text = await response.text()

        let data = null

        try {
          data = text ? JSON.parse(text) : null
        } catch {
          data = null
        }

        if (!response.ok) {
          throw new Error(
            data?.message ||
            data?.error ||
            text ||
            `Request failed with ${response.status}`
          )
        }

        setUsers(Array.isArray(data) ? data : [])
      } catch (err) {
        console.error('Nearby users error:', err)
        setError(err.message || 'Failed to load nearby users.')
        setUsers([])
      } finally {
        setLoading(false)
      }
    }

    fetchNearbyUsers()
  }, [radius])

  /*
   * Parse interests only once when users change.
   * Previously JSON.parse() was called repeatedly
   * during filtering and rendering.
   */
  const usersWithInterests = useMemo(() => {
    return users.map(u => {
      let interests = []

      try {
        interests = u.interests
          ? JSON.parse(u.interests)
          : []
      } catch {
        interests = []
      }

      return {
        ...u,
        parsedInterests: Array.isArray(interests)
          ? interests
          : []
      }
    })
  }, [users])

  const t = q.toLowerCase()

  const list = usersWithInterests.filter(u => {
    const interests = u.parsedInterests

    const genderMatch =
      g === 'All' || u.gender === g

    const searchMatch =
      !t ||
      [
        u.displayName,
        u.locationText,
        u.college,
        ...interests
      ]
        .filter(Boolean)
        .some(s =>
          String(s).toLowerCase().includes(t)
        )

    const isBlocked = blocked.some(
      b => String(b.id) === String(u.userId)
    )

    return genderMatch && searchMatch && !isBlocked
  })

  // Approximate travel times for UI
  const getDriveTime = km =>
    Math.max(1, Math.round(km * 2))

  const getWalkTime = km =>
    Math.max(1, Math.round(km * 12))

  return (
    <>
      <div className="toolbar right">

        <div className="menu-wrap">

          <button
            className="btn btn-plain"
            onClick={() => setOpen(!open)}
          >
            <SlidersHorizontal size={16} />
            Filter
          </button>

          {open && (
            <div className="menu">

              <button
                className={g === 'All' ? 'on' : ''}
                onClick={() => {
                  setG('All')
                  setOpen(false)
                }}
              >
                All
              </button>

              <button
                className={g === 'Male' ? 'on' : ''}
                onClick={() => {
                  setG('Male')
                  setOpen(false)
                }}
              >
                Male
              </button>

              <button
                className={g === 'Female' ? 'on' : ''}
                onClick={() => {
                  setG('Female')
                  setOpen(false)
                }}
              >
                Female
              </button>

              <hr />

              <small
                style={{
                  padding: '8px 12px',
                  display: 'block'
                }}
              >
                Distance
              </small>

              {[5, 10, 25, 50].map(x => (
                <button
                  key={x}
                  className={radius === x ? 'on' : ''}
                  onClick={() => {
                    setRadius(x)
                    setOpen(false)
                  }}
                >
                  Within {x} km
                </button>
              ))}

            </div>
          )}

        </div>

      </div>

      <div className="section-head">

        <h2 className="h-loc">
          <MapPin
            size={26}
            fill="#6d28d9"
            color="#6d28d9"
          />

          Nearby <span className="grad">Users</span>
        </h2>

        <span className="status">
          <MapPin
            size={14}
            color="#6d28d9"
          />
          Showing users within {radius} km
        </span>

      </div>

      {/* Loading */}
      {loading && (
        <div className="card state">
          <b>Finding nearby users...</b>
          <small>Please wait.</small>
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="card state">
          <b>Unable to load nearby users</b>
          <small>{error}</small>
        </div>
      )}

      {/* No users */}
      {!loading && !error && !list.length && (
        <div className="card state">
          <b>No one matches your search</b>
          <small>
            Try a different name, interest, gender or distance.
          </small>
        </div>
      )}

      {/* Users */}
      {!loading && !error && list.length > 0 && (
        <div className="cards3">

          {list.map(u => {

            // Already parsed above — no JSON.parse() here
            const interests = u.parsedInterests

            return (
              <article
                className="card ncard"
                key={u.userId}
              >

                <Link
                  to={'/user/' + u.userId}
                  className="ncard-top"
                >

                  <Avatar
                    u={{
                      name: u.displayName,
                      photo: u.profileImageUrl
                    }}
                    size={104}
                    online={!!onlineMap[u.userId]}
                  />

                  <div>
                    <b>{u.displayName}</b>

                    <small>
                      {u.age} • {u.gender}
                    </small>
                  </div>

                </Link>

                <ActionMenu
                  className="dots"
                  label={`More options for ${u.displayName}`}
                  color="#3b3fc0"
                  items={[
                    { label: 'View Profile', icon: <User size={16} />, onClick: () => nav('/user/' + u.userId) },
                    { label: 'Send Message', icon: <MessageCircle size={16} />, onClick: () => nav('/messages/' + u.userId) },
                    { label: 'View Distance', icon: <MapPin size={16} />, onClick: () => nav('/distance/' + u.userId) },
                    { label: 'Block User', icon: <Ban size={16} />, onClick: () => blockFromCard(u), danger: true }
                  ]}
                />

                <div className="pills">

                  {interests
                    .slice(0, 3)
                    .map((i, k) => (
                      <Pill
                        key={i}
                        name={i}
                        i={k}
                      />
                    ))}

                </div>

                <hr />

                <Link
                  to={'/distance/' + u.userId}
                  className="dist-row"
                >

                  <b>
                    <MapPin
                      size={19}
                      fill="#6d28d9"
                      color="#6d28d9"
                    />

                    {u.distanceKm} km away
                  </b>

                  <div>

                    <span>
                      <Car
                        size={17}
                        color="#3b3fc0"
                      />

                      ~{getDriveTime(u.distanceKm)} min
                    </span>

                    <span>
                      <Footprints
                        size={17}
                        color="#3b3fc0"
                      />

                      ~{getWalkTime(u.distanceKm)} min
                    </span>

                  </div>

                </Link>

                <Link
                  to={'/user/' + u.userId}
                  className="btn btn-primary btn-block"
                >
                  View Profile
                  <ArrowRight size={17} />
                </Link>

              </article>
            )
          })}

        </div>
      )}

    </>
  )
}