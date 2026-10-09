import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  MapPin,
  Heart,
  MessageCircle,
  Search,
  Users,
  Lock,
  Loader2
} from 'lucide-react'

import Avatar from '../components/Avatar'
import API_BASE_URL from '../api/api'
import { popup } from '../components/Popup'
import usePresence from '../components/usePresence'

export default function HomePage() {

  const [radius, setRadius] = useState(5)
  const [applied, setApplied] = useState(5)

  const [users, setUsers] = useState([])
  const onlineMap = usePresence(users.map(u => u.userId))
  const [liked, setLiked] = useState([])

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')


  // ==========================================================
  // LOAD REAL USERS FROM BACKEND
  // ==========================================================

  const loadUsers = async (selectedRadius) => {

    try {

      setLoading(true)
      setError('')

      const token =
        localStorage.getItem('dm_token')

      if (!token) {
        setError('Please login again.')
        setUsers([])
        return
      }

      const response = await fetch(
        `${API_BASE_URL}/nearby?radius=${selectedRadius}`,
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

      setUsers(
        Array.isArray(data)
          ? data
          : []
      )

    } catch (err) {

      console.error(
        'Home users error:',
        err
      )

      setError(
        err.message ||
        'Failed to load nearby users.'
      )

      setUsers([])

    } finally {

      setLoading(false)

    }

  }


  // ==========================================================
  // INITIAL LOAD
  // ==========================================================

  useEffect(() => {
    loadUsers(applied)
  }, [applied])


  // ==========================================================
  // APPLY RADIUS
  // ==========================================================

  const apply = () => {
    setApplied(radius)
  }


  // ==========================================================
  // LIKE
  // ==========================================================

  const toggleLike = (userId, name = 'this person') => {

    popup.toast(
      liked.includes(userId)
        ? `Removed your like for ${name}.`
        : `You liked ${name}.`,
      liked.includes(userId) ? 'info' : 'success'
    )


    setLiked(prev =>
      prev.includes(userId)
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    )

  }


  // ==========================================================
  // USER BIO
  // ==========================================================

  const getBio = (user) => {

    if (user.aboutMe) {
      return user.aboutMe
    }

    if (user.about) {
      return user.about
    }

    return 'Looking forward to making new connections.'

  }


  return (
    <>
      {/* =====================================================
          HERO
          ===================================================== */}

      <section className="hero-bar card">

        <span className="ic-xl">
          <MapPin
            size={34}
            fill="#6d28d9"
            color="#6d28d9"
          />
        </span>

        <div>

          <h1>
            Discover People
            <span className="grad">
              Nearby
            </span>
          </h1>

          <p>
            Find new people around you and make meaningful connections.
          </p>

        </div>

      </section>


      {/* =====================================================
          SEARCH WITHIN
          ===================================================== */}

      <section className="card search-within">

        <span className="ic-lg">
          <MapPin
            size={22}
            color="#6d28d9"
          />
        </span>

        <div className="sw-text">

          <b>
            Search Within
          </b>

          <small>
            Choose how far you'd like to discover people.
          </small>

        </div>


        <div className="sw-select">

          <small>
            Search within
          </small>

          <div className="field">

            <MapPin size={16} />

            <select
              value={radius}
              onChange={e =>
                setRadius(
                  Number(e.target.value)
                )
              }
            >

              {[2,5,10,15,20,50,100,150,200,250,300,400,500,700,800,900,1000].map(km => (

                <option
                  key={km}
                  value={km}
                >
                  {km} km
                </option>

              ))}

            </select>

          </div>

        </div>


        <button
          className="btn btn-primary btn-lg"
          onClick={apply}
          disabled={loading}
        >

          {loading ? (
            <Loader2
              size={18}
              className="spin"
            />
          ) : (
            <Search size={18} />
          )}

          {loading
            ? 'Loading...'
            : 'Apply'}

        </button>

      </section>


      {/* =====================================================
          PEOPLE HEADER
          ===================================================== */}

      <div className="section-head">

        <span>

          <Users
            size={22}
            color="#6d28d9"
          />

          <div>

            <b>
              People Near You
            </b>

            <small>
              {users.length} people found within {applied} km.
            </small>

          </div>

        </span>


        <span className="status">

          <i className="dot" />

          {loading
            ? 'Finding nearby people'
            : 'Discovering nearby people'}

        </span>

      </div>


      {/* =====================================================
          ERROR
          ===================================================== */}

      {!loading && error && (

        <div className="card state">

          <b>
            Unable to load people
          </b>

          <small>
            {error}
          </small>

        </div>

      )}


      {/* =====================================================
          LOADING
          ===================================================== */}

      {loading && !error && (

        <div className="card state">

          <Loader2
            className="spin"
            size={28}
            color="#1673ff"
          />

          <b>
            Finding people nearby...
          </b>

          <small>
            Please wait.
          </small>

        </div>

      )}


      {/* =====================================================
          HOME PERSON CARDS
          ===================================================== */}

      {!loading &&
        !error &&
        users.length > 0 && (

          <div className="cards4">

            {users.map(user => {

              const userId =
                user.userId

              const name =
                user.displayName ||
                'User'

              const age =
                user.age || ''

              const gender =
                user.gender || ''

              return (

                <article
                  className="card person"
                  key={userId}
                >

                  {/* Online indicator (only when really online) */}

                  {onlineMap[userId] && <i className="dot on-corner" />}


                  {/* Profile */}

                  <Link
                    to={`/user/${userId}`}
                    className="person-top"
                  >

                    <Avatar
                      u={{
                        id: userId,
                        name: name,
                        photo:
                          user.profileImageUrl || ''
                      }}
                      size={64}
                      online={!!onlineMap[userId]}
                    />

                    <div>

                      <b>
                        {name}
                      </b>

                      <small>
                        {age}
                        {age && gender
                          ? ' • '
                          : ''}
                        {gender}
                      </small>

                      <small className="loc-s">

                        <MapPin
                          size={12}
                          fill="#6d28d9"
                          color="#6d28d9"
                        />

                        Near you

                      </small>

                    </div>

                  </Link>


                  {/* Short About Me */}

                  <p>
                    {getBio(user)}
                  </p>


                  {/* Actions */}

                  <div className="person-actions">

                    <Link
                      to={`/messages/${userId}`}
                      aria-label={`Message ${name}`}
                      className="round blue"
                    >

                      <MessageCircle
                        size={18}
                      />

                    </Link>


                    <button
                      onClick={() =>
                        toggleLike(userId, name)
                      }
                      aria-label={`Like ${name}`}
                      className="round pink"
                    >

                      <Heart
                        size={18}
                        fill={
                          liked.includes(userId)
                            ? '#e11fb4'
                            : 'none'
                        }
                      />

                    </button>

                  </div>

                </article>

              )

            })}

          </div>

        )}


      {/* =====================================================
          NO USERS
          ===================================================== */}

      {!loading &&
        !error &&
        users.length === 0 && (

          <div className="card state">

            <Users
              size={30}
              color="#6d28d9"
            />

            <b>
              No people found nearby
            </b>

            <small>
              Try increasing your search radius.
            </small>

          </div>

        )}


      {/* =====================================================
          BOTTOM THREE HOME CARDS
          ===================================================== */}

      <div className="trio3">

        {/* Status */}

        <div className="card state">

          {loading ? (

            <>

              <Loader2
                className="spin"
                size={28}
                color="#1673ff"
              />

              <b>
                Loading nearby people...
              </b>

              <small>
                This won't take long!
              </small>

            </>

          ) : (

            <>

              <div className="skel">

                <i />
                <i />
                <i />
                <i />

              </div>

              <b>
                Nearby people are up to date
              </b>

              <small>
                Change the radius and apply to refresh.
              </small>

            </>

          )}

        </div>


        {/* Increase Radius */}

        <div className="card state">

          <span className="ic-lg">

            <Users
              size={24}
              color="#1673ff"
            />

          </span>

          <b>
            {users.length
              ? 'Want to see more people?'
              : 'No people found nearby'}
          </b>

          <small>
            Try increasing your search radius.
          </small>

          <button
            className="btn btn-outline"
            onClick={() => {

              const next =
                Math.min(
                  20,
                  applied + 5
                )

              if (next === applied) {
                popup.toast(
                  'Quick increase stops at 20 km. Use the distance dropdown to search farther.',
                  'info'
                )
                return
              }

              setRadius(next)
              setApplied(next)

              popup.toast(
                `Searching within ${next} km.`,
                'info'
              )

            }}
          >

            <Search size={15} />

            Increase Radius

          </button>

        </div>


        {/* Privacy */}

        <div className="card state privacy">

          <span className="ic-lg">

            <Lock
              size={24}
              color="#6d28d9"
            />

          </span>

          <b>
            Your privacy matters
          </b>

          <small>
            Exact locations are never shared.
            Only approximate distance and travel time are shown.
          </small>

        </div>

      </div>

    </>
  )
}