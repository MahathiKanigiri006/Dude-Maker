import { useEffect, useState } from 'react'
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
  Venus
} from 'lucide-react'

import { useLS, DEFAULT_ME, SEED_BLOCKED, ensureConvo } from '../data'
import Avatar from '../components/Avatar'
import { Pill } from '../components/Bits'
import API_BASE_URL from '../api/api'

export default function UserProfilePage({ own }) {

  const nav = useNavigate()
  const { id } = useParams()

  const [me, setMe] = useLS('dm_me', DEFAULT_ME)

  // Keep local blocked data only for compatibility with existing app
  const [, setBlocked] = useLS('dm_blocked', SEED_BLOCKED)

  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [isBlocked, setIsBlocked] = useState(false)
  const [blockLoading, setBlockLoading] = useState(false)

  const userId = localStorage.getItem('dm_user_id')
  const token = localStorage.getItem('dm_token')

  // ==========================================
  // LOAD PROFILE
  // ==========================================

  useEffect(() => {

    const loadProfile = async () => {

      const targetId = own ? userId : id

      if (!targetId || !token) {
        setError('Please login again.')
        setLoading(false)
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

        const responseText = await response.text()

        let data = {}

        if (responseText) {
          try {
            data = JSON.parse(responseText)
          } catch {
            console.error(
              'Invalid JSON from backend:',
              responseText
            )
          }
        }

        if (!response.ok) {

          if (response.status === 401) {
            throw new Error('Session expired. Please login again.')
          }

          if (response.status === 403) {
            throw new Error('This user\'s profile is unavailable.')
          }

          throw new Error(
            data.message ||
            responseText ||
            'Profile not found'
          )
        }

        // Convert interests JSON string into array
        let interests = []

        if (data.interests) {

          try {

            interests = JSON.parse(data.interests)

            if (!Array.isArray(interests)) {
              interests = []
            }

          } catch {

            console.log(
              'Interests is not valid JSON:',
              data.interests
            )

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
          interests: interests,
          photo: data.profileImageUrl || ''
        }

        setProfile(backendProfile)

        // Update local user data if own profile
        if (own) {

          setMe({
            ...me,
            name: backendProfile.name,
            age: backendProfile.age,
            gender: backendProfile.gender,
            college: backendProfile.college,
            location: backendProfile.area,
            about: backendProfile.bio,
            interests: backendProfile.interests,
            photo: backendProfile.photo
          })
        }

      } catch (err) {

        console.error(
          'Profile loading error:',
          err
        )

        setError(
          err.message ||
          'Unable to load profile'
        )

      } finally {

        setLoading(false)

      }
    }

    loadProfile()

  }, [own, id, userId, token])

  // ==========================================
  // CHECK BLOCK STATUS
  // ==========================================

  useEffect(() => {

    const checkBlockStatus = async () => {

      if (own || !id || !token) {
        return
      }

      try {

        const response = await fetch(
          `${API_BASE_URL}/blocks/${id}`,
          {
            method: 'GET',
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        )

        if (!response.ok) {
          console.error(
            'Unable to check block status'
          )
          return
        }

        const data = await response.json()

        setIsBlocked(Boolean(data))

      } catch (err) {

        console.error(
          'Block status error:',
          err
        )
      }
    }

    checkBlockStatus()

  }, [own, id, token])

  // ==========================================
  // BLOCK / UNBLOCK USER
  // ==========================================

  const handleBlockToggle = async () => {

    if (!id || !token || blockLoading) {
      return
    }

    setBlockLoading(true)

    try {

      const response = await fetch(
        `${API_BASE_URL}/blocks/${id}`,
        {
          method: isBlocked ? 'DELETE' : 'POST',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const responseText = await response.text()

      if (!response.ok) {

        throw new Error(
          responseText ||
          `Failed to ${
            isBlocked ? 'unblock' : 'block'
          } user`
        )
      }

      // Update UI immediately
      const newBlockedState = !isBlocked

      setIsBlocked(newBlockedState)

      // Keep old local storage in sync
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

          ...previous.filter(
            item =>
              String(item.id) !== String(id)
          )

        ])

      } else {

        setBlocked(previous =>
          previous.filter(
            item =>
              String(item.id) !== String(id)
          )
        )
      }

      alert(
        newBlockedState
          ? 'User blocked successfully'
          : 'User unblocked successfully'
      )

    } catch (err) {

      console.error(
        'Block/unblock error:',
        err
      )

      alert(
        err.message ||
        'Something went wrong'
      )

    } finally {

      setBlockLoading(false)

    }
  }

  // ==========================================
  // LOADING
  // ==========================================

  if (loading) {

    return (
      <div className="card state">
        <b>Loading profile...</b>
      </div>
    )
  }

  // ==========================================
  // ERROR
  // ==========================================

  if (error || !profile) {

    return (
      <div className="card state">

        <b>
          {error || 'User not found'}
        </b>

        <Link
          className="btn btn-outline"
          to="/nearby"
        >
          Back to Nearby Users
        </Link>

      </div>
    )
  }

  const p = profile

  // ==========================================
  // SEND MESSAGE
  // ==========================================

  const message = () => {

    if (isBlocked) {
      alert(
        'Messaging is not allowed because this user is blocked.'
      )
      return
    }

    ensureConvo(id)

    nav('/messages/' + id)
  }

  const G =
    p.gender === 'Female'
      ? Venus
      : Mars

  // ==========================================
  // UI
  // ==========================================

  return (

    <div className="profile-grid">

      <div className="pcol">

        {/* PROFILE HEADER */}

        <section className="card pcover">

          <div className="cover">

            <MoreVertical
              className="cover-dots"
              size={18}
            />

          </div>

          <div className="pinfo">

            <div className="pavatar">

              <Avatar
                u={p}
                size={124}
              />

              <span className="onl">

                <i className="dot" />

                Online

              </span>

            </div>

            <div className="ptext">

              <h1>

                {p.name}

                <BadgeCheck
                  size={22}
                  fill="#1673ff"
                  color="#fff"
                />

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

              <p>

                {p.bio || 'No bio yet.'}

              </p>

            </div>

          </div>

        </section>

        {/* STATS */}

        <section className="card stats">

          {[
            [
              Users,
              '0',
              'Friends',
              '#e2f0ff',
              '#1673ff'
            ],

            [
              Heart,
              String(p.interests.length),
              'Interests',
              '#ffe4f6',
              '#e11fb4'
            ],

            [
              MapPin,
              'Nearby',
              'People',
              '#e2f0ff',
              '#1673ff'
            ],

            [
              ShieldCheck,
              'Verified',
              'User',
              '#e2f0ff',
              '#1673ff'
            ]

          ].map(
            ([I, a, b, bg, fg]) => (

              <div key={b}>

                <span
                  style={{
                    background: bg,
                    color: fg
                  }}
                >

                  <I size={20} />

                </span>

                <div>

                  <b>{a}</b>

                  <small>{b}</small>

                </div>

              </div>

            )
          )}

        </section>

        {/* ABOUT ME */}

        <section className="card pad">

          <div className="row-between">

            <h3 className="ic-h">

              <Users
                size={18}
                fill="#1673ff"
                color="#1673ff"
              />

              About Me

            </h3>

            {own && (

              <Link
                to="/profile/edit"
                className="btn btn-outline sm"
              >

                <Pencil size={14} />

                Edit

              </Link>

            )}

          </div>

          <p className="body">

            {p.bio ||
              'Tell people a little about yourself.'}

          </p>

        </section>

        {/* INTERESTS */}

        <section className="card pad">

          <div className="row-between">

            <h3 className="ic-h">

              <Heart
                size={18}
                fill="#1673ff"
                color="#1673ff"
              />

              Interests

            </h3>

            {own && (

              <Link
                to="/profile/edit"
                className="link small"
              >

                See All ›

              </Link>

            )}

          </div>

          <div className="pills">

            {p.interests.length ? (

              p.interests.map(
                (i, k) => (

                  <Pill
                    key={i}
                    name={i}
                    i={k}
                  />

                )
              )

            ) : (

              <small className="muted">

                No interests added.

              </small>

            )}

          </div>

        </section>

        {/* NEARBY INFORMATION */}

        {!own && !isBlocked && (

          <section className="card pad row-between wrapper">

            <div className="ic-h">

              <Navigation
                size={20}
                color="#1673ff"
              />

              <div>

                <b>
                  Nearby Information
                </b>

                <small className="block">

                  Click on "View Location & Travel Time"
                  to see the nearby details.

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

      {/* RIGHT SIDE */}

      <aside className="pcol">

        {/* QUICK ACTIONS */}

        <section className="card pad qa-card">

          <h3 className="ic-h">

            <Zap
              size={20}
              fill="#1673ff"
              color="#1673ff"
            />

            Quick Actions

          </h3>

          {own ? (

            <>

              <Link
                to="/profile/edit"
                className="qa blue"
              >

                <Pencil size={20} />

                Edit Profile

                <ChevronRight size={18} />

              </Link>

              <Link
                to="/settings"
                className="qa soft"
              >

                <ShieldCheck size={20} />

                Privacy Settings

                <ChevronRight size={18} />

              </Link>

            </>

          ) : (

            <>

              {/* SEND MESSAGE */}

              <button
                className="qa blue"
                onClick={message}
                disabled={isBlocked}
                title={
                  isBlocked
                    ? 'Messaging is disabled because this user is blocked'
                    : 'Send message'
                }
              >

                <MessageCircle size={20} />

                {isBlocked
                  ? 'Messaging Blocked'
                  : 'Send Message'}

                <ChevronRight size={18} />

              </button>

              {/* BLOCK / UNBLOCK */}

              <button
                className="qa red"
                onClick={handleBlockToggle}
                disabled={blockLoading}
              >

                <Ban size={20} />

                {blockLoading
                  ? 'Please wait...'
                  : isBlocked
                    ? 'Unblock User'
                    : 'Block User'}

                <ChevronRight size={18} />

              </button>

            </>

          )}

        </section>

        {/* PRIVACY */}

        <section className="card pad priv-card">

          <h3 className="ic-h">

            <ShieldCheck
              size={20}
              fill="#1673ff"
              color="#1673ff"
            />

            Privacy & Safety

          </h3>

          <div className="privbox">

            <Lock
              size={22}
              fill="#1673ff"
              color="#1673ff"
            />

            <div>

              <b>
                Your privacy matters
              </b>

              <small>

                Exact location is never shared.
                Only approximate distance and
                travel time are shown.

              </small>

            </div>

          </div>

        </section>

      </aside>

    </div>
  )
}