
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  Users,
  Heart,
  MapPin,
  ShieldCheck,
  BadgeCheck,
  MoreVertical,
  GraduationCap,
  Pencil,
  Zap,
  MessageCircle,
  Ban,
  ChevronRight,
  Lock,
  Navigation,
  Mars,
  Venus,
  LogOut,
  Settings
} from 'lucide-react'

import usePresence from '../components/usePresence'
import { useLS, DEFAULT_ME, SEED_BLOCKED, ensureConvo } from '../data'
import Avatar from '../components/Avatar'
import { Pill } from '../components/Bits'
import API_BASE_URL from '../api/api'
import { popup } from '../components/Popup'

const menuItemStyle = {
  width: '100%',
  display: 'flex',
  alignItems: 'center',
  gap: 10,
  padding: '11px 12px',
  border: 'none',
  borderRadius: 8,
  background: 'transparent',
  color: '#172554',
  fontSize: 14,
  textAlign: 'left',
  cursor: 'pointer'
}

export default function UserProfilePage({ own }) {
  const nav = useNavigate()
  const { id } = useParams()

  const currentUserId = localStorage.getItem('dm_user_id')
const targetUserId = own
  ? currentUserId
  : id
  const onlineMap = usePresence(
    targetUserId ? [targetUserId] : []
  )

  const isOnline = onlineMap[String(targetUserId)]===true
  const [me, setMe] = useLS('dm_me', DEFAULT_ME)
  const [, setBlocked] = useLS('dm_blocked', SEED_BLOCKED)

  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [isBlocked, setIsBlocked] = useState(false)
  const [blockLoading, setBlockLoading] = useState(false)
  const [blockedByMe, setBlockedByMe] = useState(false)

  const [menuOpen, setMenuOpen] = useState(false)
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false)
  const menuRef = useRef(null)

  const userId = localStorage.getItem('dm_user_id')
  const token = localStorage.getItem('dm_token')

  // Close dropdown when clicking outside or pressing Escape.
  useEffect(() => {
    const handleClickOutside = event => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false)
      }
    }

    const handleEscape = event => {
      if (event.key === 'Escape') {
        setMenuOpen(false)
        setShowLogoutConfirm(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleEscape)

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [])

  // Load profile.
  useEffect(() => {
    let cancelled = false

    const loadProfile = async () => {
      setLoading(true)
      setError('')
      setProfile(null)

      const targetId = own ? userId : id

      if (!targetId || !token) {
        if (!cancelled) {
          setError('Please login again.')
          setLoading(false)
        }
        return
      }

      try {
        const response = await fetch(
          `${API_BASE_URL}/profiles/${targetId}`,
          {
            method: 'GET',
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        )

        let data = {}

        // Parse JSON safely without displaying raw server responses.
        try {
          data = await response.json()
        } catch {
          data = {}
        }

        if (!response.ok) {
          if (response.status === 401) {
            throw new Error('Session expired. Please login again.')
          }

          if (response.status === 403 || response.status === 404) {
            throw new Error(
              "This user's profile is private or unavailable."
            )
          }

          throw new Error(
            'Unable to load this profile. Please try again.'
          )
        }

        let interests = []

        if (Array.isArray(data.interests)) {
          interests = data.interests
        } else if (data.interests) {
          try {
            const parsed = JSON.parse(data.interests)
            if (Array.isArray(parsed)) interests = parsed
          } catch {
            interests = []
          }
        }

        
    const backendProfile = {
      id: data.id,
      userId: data.userId,
      name: data.displayName,
      age: data.age,
      gender: data.gender,
      college: data.college || 'College Student',
      area: data.locationText,
      bio: data.aboutMe,
      interests,
      photo: data.profileImageUrl || '',
      coverImageUrl: data.coverImageUrl || ''
    }


        if (cancelled) return

        setProfile(backendProfile)
        // Refresh the viewer's navbar after a successful profile load.
        if (!own && Number(targetId) !== Number(userId)) {
          window.dispatchEvent(
            new Event('notificationsUpdated')
          )
        }

        
        if (own) {
          setMe(previous => ({
            ...previous,
            name: backendProfile.name,
            age: backendProfile.age,
            gender: backendProfile.gender,
            college: backendProfile.college,
            location: backendProfile.area,
            about: backendProfile.bio,
            interests: backendProfile.interests,
            photo: backendProfile.photo,
            coverImageUrl: backendProfile.coverImageUrl
          }))
        }

      } catch (err) {
        console.error('Profile loading error:', err)

        if (!cancelled) {
          setError(err.message || 'Unable to load profile.')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    loadProfile()

    return () => {
      cancelled = true
    }
  }, [own, id, userId, token])

  // Check block status.
  useEffect(() => {
    let cancelled = false

    const checkBlockStatus = async () => {
      if (own || !id || !token) {
        setIsBlocked(false)
        return
      }

      try {
        const response = await fetch(`${API_BASE_URL}/blocks/${id}`, {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`
          }
        })

        if (!response.ok) {
          console.error('Unable to check block status')
          return
        }

        const data = await response.json()

        if (!cancelled) {
          setIsBlocked(Boolean(data.blockedEitherWay))
          setBlockedByMe(Boolean(data.blockedByMe))
        }
      } catch (err) {
        console.error('Block status error:', err)
      }
    }

    checkBlockStatus()

    return () => {
      cancelled = true
    }
  }, [own, id, token])

  // Block or unblock user.
  const handleBlockToggle = async () => {
  if (!id || !token || blockLoading) return

  // A blocked person cannot unblock someone else's block.
  if (isBlocked && !blockedByMe) return

  const currentlyBlocked = blockedByMe

  // Keep the rest of your existing confirmation and API logic.

    const confirmed = await popup.confirm({
      title: currentlyBlocked ? 'Unblock this user?' : 'Block this user?',
      message: currentlyBlocked
        ? `Are you sure you want to unblock ${profile?.name || 'this user'}?`
        : `Are you sure you want to block ${profile?.name || 'this user'}? They will no longer be able to interact with you as permitted by your blocking settings.`,
      confirmText: currentlyBlocked ? 'Unblock User' : 'Block User',
      cancelText: 'Cancel',
      type: 'danger'
    })

    if (!confirmed) return

    setBlockLoading(true)

    try {
      const response = await fetch(`${API_BASE_URL}/blocks/${id}`, {
        method: currentlyBlocked ? 'DELETE' : 'POST',
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      if (!response.ok) {
        throw new Error(
          `Failed to ${currentlyBlocked ? 'unblock' : 'block'} user.`
        )
      }

      const newBlockedState = !currentlyBlocked
      setIsBlocked(newBlockedState)

      if (newBlockedState) {
        setBlocked(previous => [
          {
            id: String(id),
            name: profile?.name || 'User',
            area: profile?.area || '',
            age: profile?.age || '',
            when: 'Blocked just now',
            reason: 'Blocked by you'
          },
          ...previous.filter(item => String(item.id) !== String(id))
        ])
      } else {
        setBlocked(previous =>
          previous.filter(item => String(item.id) !== String(id))
        )
      }

      popup.toast(
        newBlockedState
          ? 'User blocked successfully.'
          : 'User unblocked successfully.',
        'success'
      )
    } catch (err) {
      console.error('Block/unblock error:', err)
      popup.toast(err.message || 'Unable to complete the action.', 'error')
    } finally {
      setBlockLoading(false)
    }
  }

  // Logout after confirmation.
  const handleLogout = () => {
    setShowLogoutConfirm(false)
    setMenuOpen(false)

    localStorage.removeItem('dm_token')
    localStorage.removeItem('dm_user_id')
    localStorage.removeItem('dm_auth')

    nav('/login', { replace: true })
    window.location.reload()
  }

  if (loading) {
    return (
      <div className="card state">
        <b>Loading profile...</b>
      </div>
    )
  }

  // Friendly error screen instead of displaying backend JSON.
  if (error || !profile) {
    const privateProfile =
      error.includes('private or unavailable') ||
      error.includes('Profile not found')

    return (
      <div
        className="card state"
        style={{
          maxWidth: 650,
          margin: '40px auto',
          padding: 32,
          textAlign: 'center'
        }}
      >
        <div
          style={{
            width: 64,
            height: 64,
            margin: '0 auto 16px',
            borderRadius: '50%',
            background: '#eef2ff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#4f46e5'
          }}
        >
          <Lock size={30} />
        </div>

        <h2 style={{ color: '#172554', marginBottom: 10 }}>
          {privateProfile ? 'Profile Unavailable' : 'Unable to Load Profile'}
        </h2>

        <p style={{ color: '#64748b', marginBottom: 24 }}>
          {error || "This user's profile is private or unavailable."}
        </p>

        <button
          type="button"
          className="btn btn-outline"
          onClick={() => nav('/nearby', { replace: true })}
        >
          Back to Nearby Users
        </button>

        {error.includes('Session expired') && (
          <button
            type="button"
            className="btn btn-primary"
            style={{ marginLeft: 10 }}
            onClick={() => nav('/login', { replace: true })}
          >
            Login Again
          </button>
        )}
      </div>
    )
  }

  const p = profile

  const message = () => {
    if (isBlocked) {
      popup.toast(
        'You cannot message this user because they are blocked.',
        'warning'
      )
      return
    }

    ensureConvo(id)
    nav('/messages/' + id)
  }

  const G = p.gender === 'Female' ? Venus : Mars

  return (
    <div className="profile-grid">
      <div className="pcol">
        {/* Profile header */}
        <section className="card pcover">
          
        <div
          className="cover"
          style={{
            backgroundImage: p.coverImageUrl
              ? `url("${p.coverImageUrl}")`
              : 'linear-gradient(110deg, #4f9cff, #9146ff)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
            minHeight: '160px'
          }}
        >

            <div
              ref={menuRef}
              style={{
                position: 'absolute',
                top: 14,
                right: 14,
                zIndex: 100
              }}
            >
              <button
                type="button"
                className="cover-dots"
                aria-label="Profile menu"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen(previous => !previous)}
                style={{
                  border: 'none',
                  background: 'transparent',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <MoreVertical size={18} />
              </button>

              {menuOpen && (
                <div
                  style={{
                    position: 'absolute',
                    top: 32,
                    right: 0,
                    width: 200,
                    background: '#fff',
                    borderRadius: 12,
                    padding: 6,
                    boxShadow: '0 8px 24px rgba(0,0,0,0.16)',
                    border: '1px solid #e5e7eb',
                    zIndex: 101
                  }}
                >
                  {own ? (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false)
                          nav('/profile/edit')
                        }}
                        style={menuItemStyle}
                      >
                        <Pencil size={16} />
                        Edit Profile
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false)
                          nav('/settings')
                        }}
                        style={menuItemStyle}
                      >
                        <ShieldCheck size={16} />
                        Privacy Settings
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false)
                          nav('/settings')
                        }}
                        style={menuItemStyle}
                      >
                        <Settings size={16} />
                        Account Settings
                      </button>

                      <div
                        style={{
                          height: 1,
                          background: '#e5e7eb',
                          margin: '5px 0'
                        }}
                      />

                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false)
                          setShowLogoutConfirm(true)
                        }}
                        style={{ ...menuItemStyle, color: '#dc2626' }}
                      >
                        <LogOut size={16} />
                        Logout
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false)
                          message()
                        }}
                        style={{
                          ...menuItemStyle,
                          opacity: isBlocked ? 0.55 : 1
                        }}
                      >
                        <MessageCircle size={16} />
                        Message
                      </button>

                      <div
                        style={{
                          height: 1,
                          background: '#e5e7eb',
                          margin: '5px 0'
                        }}
                      />

                      <button
                        type="button"
                        onClick={() => {
                          if (isBlocked && !blockedByMe) return
                          setMenuOpen(false)
                          handleBlockToggle()
                        }}
                        disabled={blockLoading || (isBlocked && !blockedByMe)}
                        style={{
                          ...menuItemStyle,
                          color: '#dc2626',
                          opacity:
                            blockLoading || (isBlocked && !blockedByMe)
                              ? 0.6
                              : 1
                        }}
                      >
                        <Ban size={16} />
                        {blockLoading
                          ? 'Please wait...'
                          : blockedByMe
                            ? 'Unblock User'
                            : isBlocked
                              ? 'You Are Blocked'
                              : 'Block User'}

                        {(!isBlocked || blockedByMe) && (
                          <ChevronRight size={16} />
                        )}
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="pinfo">
            <div className="pavatar">
              <Avatar u={p} size={124} online={isOnline} />

              {!isBlocked && (
                <span className="onl">
                  <i
                    className="dot"
                    style={{
                      backgroundColor: isOnline ? '#16a34a' : '#9ca3af'
                    }}
                  />
                  {isOnline ? 'Online' : 'Offline'}
                </span>
              )}
            </div>

            <div className="ptext">
              <h1>
                {p.name}
                <BadgeCheck size={22} fill="#1673ff" color="#fff" />
                , {p.age}
              </h1>

              <div className="meta">
                <span>
                  <G size={15} />
                  {p.gender}
                </span>

                <span>
                  <GraduationCap size={15} />
                  {p.college}
                </span>

                <span>
                  <MapPin size={15} />
                  {p.area || 'India'}
                </span>
              </div>

              <p>{p.bio || 'No bio yet.'}</p>
            </div>
          </div>
        </section>

        {/* Stats */}
        <section className="card stats">
          {[
            [Heart, String(p.interests.length), 'Interests', '#ffe4f6', '#e11fb4'],
            [MapPin, 'Nearby', 'People', '#e2f0ff', '#1673ff'],
            [ShieldCheck, 'Verified', 'User', '#e2f0ff', '#1673ff']
          ].map(([Icon, value, label, bg, fg]) => (
            <div key={label}>
              <span style={{ background: bg, color: fg }}>
                <Icon size={20} />
              </span>
              <div>
                <b>{value}</b>
                <small>{label}</small>
              </div>
            </div>
          ))}
        </section>

        {/* About me */}
        <section className="card pad">
          <div className="row-between">
            <h3 className="ic-h">
              <Users size={18} fill="#1673ff" color="#1673ff" />
              About Me
            </h3>

            {own && (
              <Link to="/profile/edit" className="btn btn-outline sm">
                <Pencil size={14} />
                Edit
              </Link>
            )}
          </div>

          <p className="body">
            {p.bio || 'Tell people a little about yourself.'}
          </p>
        </section>

        {/* Interests */}
        <section className="card pad">
          <div className="row-between">
            <h3 className="ic-h">
              <Heart size={18} fill="#1673ff" color="#1673ff" />
              Interests
            </h3>

            {own && (
              <Link to="/profile/edit" className="link small">
                See All ›
              </Link>
            )}
          </div>

          <div className="pills">
            {p.interests.length ? (
              p.interests.map((interest, index) => (
                <Pill key={`${interest}-${index}`} name={interest} i={index} />
              ))
            ) : (
              <small className="muted">No interests added.</small>
            )}
          </div>
        </section>

        {/* Nearby information */}
        {!own && !isBlocked && (
          <section className="card pad row-between wrapper">
            <div className="ic-h">
              <Navigation size={20} color="#1673ff" />
              <div>
                <b>Nearby Information</b>
                <small className="block">
                  Click on "View Location & Travel Time" to see nearby details.
                </small>
              </div>
            </div>

            <Link
              to={'/distance/' + id}
              className="btn btn-primary sm"
            >
              <MapPin size={14} />
              View Location & Travel Time
              <ChevronRight size={14} />
            </Link>
          </section>
        )}
      </div>

      {/* Right side */}
      <aside className="pcol">
        {/* Quick actions */}
        <section className="card pad qa-card">
          <h3 className="ic-h">
            <Zap size={20} fill="#1673ff" color="#1673ff" />
            Quick Actions
          </h3>

          {own ? (
            <>
              <Link to="/profile/edit" className="qa blue">
                <Pencil size={20} />
                Edit Profile
                <ChevronRight size={18} />
              </Link>

              <Link to="/settings" className="qa soft">
                <ShieldCheck size={20} />
                Privacy Settings
                <ChevronRight size={18} />
              </Link>
            </>
          ) : (
            <>
              {isBlocked && (
  <button
    className="qa soft"
    disabled
    style={{
      display: 'flex',
      flexDirection: 'row',
      justifyContent: 'flex-start',
      alignItems: 'center',
      gap: '12px',
      paddingLeft: '20px',
      textAlign: 'left',
      cursor: 'not-allowed'
    }}
  >
    <Ban size={20} />
    <span>You Are Blocked</span>
  </button>
)}

<button
  className="qa blue"
  onClick={message}
  disabled={isBlocked}
  title={
    isBlocked
      ? 'Messaging is disabled because this user is blocked'
      : 'Send message'
  }
  style={{
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'center',
    gap: '12px',
    paddingLeft: '20px',
    textAlign: 'left',
    cursor: isBlocked ? 'not-allowed' : 'pointer'
  }}
>
  <MessageCircle size={20} />
  <span>{isBlocked ? 'Messaging Blocked' : 'Send Message'}</span>
</button>

              {!isBlocked || blockedByMe ? (
                <button
                  className="qa red"
                  onClick={handleBlockToggle}
                  disabled={blockLoading}
                >
                  <Ban size={20} />
                  {blockLoading
                    ? 'Please wait...'
                    : blockedByMe
                      ? 'Unblock User'
                      : 'Block User'}
                  <ChevronRight size={18} />
                </button>
              ) : null}
            </>
          )}
        </section>

        {/* Privacy */}
        <section className="card pad priv-card">
          <h3 className="ic-h">
            <ShieldCheck size={20} fill="#1673ff" color="#1673ff" />
            Privacy & Safety
          </h3>

          <div className="privbox">
            <Lock size={22} fill="#1673ff" color="#1673ff" />
            <div>
              <b>Your privacy matters</b>
              <small>
                {isBlocked
                  ? 'This user is blocked. Online status, distance and travel information are hidden.'
                  : 'Exact location is never shared. Only approximate distance and travel time are shown.'}
              </small>
            </div>
          </div>
        </section>
      </aside>

      {/* Logout confirmation */}
      {showLogoutConfirm && (
        <div
          onClick={event => {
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
            aria-labelledby="logout-title"
            style={{
              background: '#fff',
              borderRadius: 16,
              padding: 24,
              width: '100%',
              maxWidth: 380,
              boxShadow: '0 15px 40px rgba(0, 0, 0, 0.25)'
            }}
          >
            <h2
              id="logout-title"
              style={{ margin: '0 0 10px', color: '#172554', fontSize: 20 }}
            >
              Confirm Logout
            </h2>

            <p style={{ color: '#64748b', margin: '0 0 24px' }}>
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
                  background: '#fff',
                  color: '#334155',
                  cursor: 'pointer',
                  fontWeight: 600
                }}
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleLogout}
                style={{
                  padding: '10px 18px',
                  border: 'none',
                  borderRadius: 8,
                  background: '#dc2626',
                  color: '#fff',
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
    </div>
  )
}
