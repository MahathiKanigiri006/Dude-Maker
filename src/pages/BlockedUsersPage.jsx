import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Ban,
  ShieldCheck,
  Search,
  SlidersHorizontal,
  MapPin,
  MoreVertical,
  ArrowRight
} from 'lucide-react'

import { API_BASE_URL } from '../api/api'
import Avatar from '../components/Avatar'
import { popup } from '../components/Popup'

export default function BlockedUsersPage() {
  const [blocked, setBlocked] = useState([])
  const [q, setQ] = useState('')
  const [loading, setLoading] = useState(true)
  const [unblockingId, setUnblockingId] = useState(null)

  useEffect(() => {
    loadBlockedUsers()
  }, [])

  // Load blocked users from the backend
  async function loadBlockedUsers() {
    try {
      const token = localStorage.getItem('dm_token')

      const response = await fetch(`${API_BASE_URL}/blocks`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      if (!response.ok) {
        throw new Error('Failed to load blocked users.')
      }

      const data = await response.json()

      const users = data.map(block => {
        const user = block.blocked
        const profile = user?.profile

        return {
          id: user?.id,
          name: profile?.displayName || user?.email || 'User',
          age: profile?.age || '',
          area: profile?.locationText || 'Location unavailable',
          photo: profile?.profileImageUrl || '',
          when: block.createdAt
            ? `Blocked ${formatDate(block.createdAt)}`
            : 'Blocked',
          reason: 'Blocked by you'
        }
      })

      setBlocked(users)
    } catch (error) {
      console.error('Error loading blocked users:', error)
      popup.toast(
        error.message || 'Unable to load blocked users.',
        'error'
      )
      setBlocked([])
    } finally {
      setLoading(false)
    }
  }

  // Ask for confirmation before unblocking
  async function unblockUser(userId) {
    if (unblockingId !== null) return

    const user = blocked.find(
      item => String(item.id) === String(userId)
    )

    if (!user) return

    const confirmed = await popup.confirm({
      title: 'Unblock this user?',
      message: `Are you sure you want to unblock ${user.name}? They will no longer appear in your blocked users list.`,
      confirmText: 'Unblock User',
      cancelText: 'Cancel',
      type: 'danger'
    })

    // Do nothing if the user selects Cancel
    if (!confirmed) return

    const token = localStorage.getItem('dm_token')

    setUnblockingId(userId)

    try {
      const response = await fetch(
        `${API_BASE_URL}/blocks/${userId}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      if (!response.ok) {
        throw new Error('Failed to unblock user. Please try again.')
      }

      // Remove the user from the list after backend success
      setBlocked(previous =>
        previous.filter(
          item => String(item.id) !== String(userId)
        )
      )

      popup.toast(
        `${user.name} has been unblocked successfully.`,
        'success'
      )
    } catch (error) {
      console.error('Unblock error:', error)

      popup.toast(
        error.message || 'Failed to unblock user. Please try again.',
        'error'
      )
    } finally {
      setUnblockingId(null)
    }
  }

  function formatDate(dateString) {
    const date = new Date(dateString)

    if (Number.isNaN(date.getTime())) {
      return ''
    }

    const now = new Date()
    const diffMs = now - date
    const diffDays = Math.floor(
      diffMs / (1000 * 60 * 60 * 24)
    )

    if (diffDays <= 0) {
      return 'today'
    }

    if (diffDays === 1) {
      return '1 day ago'
    }

    return `${diffDays} days ago`
  }

  const list = blocked.filter(user =>
    user.name.toLowerCase().includes(q.toLowerCase())
  )

  return (
    <>
      <section className="card pad bhead">
        <span className="ic-xl">
          <Ban size={34} color="#6d28d9" />
        </span>

        <div>
          <h1>
            Blocked <span className="grad">Users</span>
          </h1>

          <p className="sub">
            These users are blocked and cannot view your profile,
            send you messages or interact with you.
          </p>
        </div>

        <div className="control">
          <ShieldCheck
            size={22}
            fill="#1673ff"
            color="#1673ff"
          />

          <div>
            <b>You're in control</b>
            <small>
              Block someone to keep your space safe and comfortable.
            </small>
          </div>
        </div>
      </section>

      <section className="card pad">
        <div className="tabs">
          <span className="tab-one">
            Blocked Users ({blocked.length})
          </span>
        </div>

        <div className="toolbar">
          <div className="field pillfield">
            <Search size={18} />

            <input
              placeholder="Search blocked users by name..."
              value={q}
              onChange={e => setQ(e.target.value)}
            />
          </div>

          <span className="btn btn-plain">
            <SlidersHorizontal size={15} />
            All
          </span>
        </div>

        <div className="blist">
          {/* Loading */}
          {loading && (
            <p className="muted center-t">
              Loading blocked users...
            </p>
          )}

          {/* Blocked users */}
          {!loading &&
            list.map(user => (
              <div
                className="brow card"
                key={user.id}
              >
                <span className="bav">
                  <Avatar
                    u={user}
                    size={62}
                  />

                  <i>
                    <Ban size={12} />
                  </i>
                </span>

                <div>
                  <b>{user.name}</b>

                  <small>
                    <MapPin size={12} />
                    {user.area}
                    {user.age ? ` • ${user.age}` : ''}
                  </small>

                  <small>
                    {user.when} • {user.reason}
                  </small>
                </div>

                <button
                  className="btn btn-outline sm"
                  onClick={() => unblockUser(user.id)}
                  disabled={unblockingId !== null}
                >
                  {String(unblockingId) === String(user.id)
                    ? 'Unblocking...'
                    : 'Unblock'}
                </button>

                <MoreVertical
                  size={18}
                  color="#6b76a8"
                />
              </div>
            ))}

          {/* No blocked users */}
          {!loading &&
            !list.length &&
            !q && (
              <div className="card state">
                <span className="ic-xl">
                  <ShieldCheck
                    size={36}
                    color="#6d28d9"
                  />
                </span>

                <b>No more blocked users!</b>

                <small>
                  You're all caught up. A safer and healthier
                  community is what makes DudeMaker special.
                </small>

                <Link
                  to="/nearby"
                  className="btn btn-primary sm"
                >
                  Explore Nearby Users
                  <ArrowRight size={14} />
                </Link>
              </div>
            )}

          {/* Search returned no users */}
          {!loading &&
            !list.length &&
            q && (
              <p className="muted center-t">
                Nothing to show.
              </p>
            )}
        </div>
      </section>
    </>
  )
}