import { useEffect, useMemo, useState } from 'react'
import usePresence from '../components/usePresence'
import { Link, useSearchParams } from 'react-router-dom'

import {
  MapPin,
  Car,
  Footprints,
  ArrowRight,
  MoreVertical,
  SlidersHorizontal
} from 'lucide-react'

import Avatar from '../components/Avatar'

import { Pill } from '../components/Bits'

import API_BASE_URL from '../api/api'


export default function NearbyUsersPage() {

  const [sp] = useSearchParams()

  const q = sp.get('q') || ''


  // ==========================================================
  // FILTER STATES
  // ==========================================================

  const [g, setG] = useState('All')

  const [open, setOpen] = useState(false)

  // Actual radius used for backend request
  const [radius, setRadius] = useState(10)

  // Radius currently being typed/selected in filter menu
  const [draftRadius, setDraftRadius] = useState(10)

  const [minAge, setMinAge] = useState('')

  const [maxAge, setMaxAge] = useState('')

  const [sortBy, setSortBy] = useState('distance')


  // ==========================================================
  // DATA STATES
  // ==========================================================

  const [users, setUsers] = useState([])
  const onlineMap = usePresence(
    users.map(u => u.userId).filter(Boolean)
  )

  const [loading, setLoading] = useState(true)

  const [error, setError] = useState('')


  // ==========================================================
  // APPLY FILTERS
  // ==========================================================

  const applyFilters = () => {

    const value = Number(draftRadius)


    // Validate radius

    if (
      !Number.isFinite(value) ||
      value < 1
    ) {

      setError(
        'Radius must be at least 1 km.'
      )

      return

    }


    // Maximum radius = 5000 km

    const finalRadius =
      Math.min(value, 5000)


    // Validate age

    if (minAge && Number(minAge) < 13) {

      setError(
        'Minimum age cannot be less than 13.'
      )

      return

    }


    if (maxAge && Number(maxAge) > 100) {

      setError(
        'Maximum age cannot be greater than 100.'
      )

      return

    }


    if (
      minAge &&
      maxAge &&
      Number(minAge) > Number(maxAge)
    ) {

      setError(
        'Minimum age cannot be greater than maximum age.'
      )

      return

    }


    setError('')

    setDraftRadius(finalRadius)

    setRadius(finalRadius)

    setOpen(false)

  }


  // ==========================================================
  // RESET FILTERS
  // ==========================================================

  const resetFilters = () => {

    setG('All')

    setDraftRadius(10)

    setRadius(10)

    setMinAge('')

    setMaxAge('')

    setSortBy('distance')

    setError('')

    setOpen(false)

  }


  // ==========================================================
  // GET NEARBY USERS FROM SPRING BOOT
  // ==========================================================

  useEffect(() => {

    const fetchNearbyUsers = async () => {

      try {

        setLoading(true)

        setError('')


        const token =
          localStorage.getItem('dm_token')


        if (!token) {

          setError(
            'Please login again.'
          )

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


        const text =
          await response.text()


        let data = null


        try {

          data =
            text
              ? JSON.parse(text)
              : null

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
          'Nearby users error:',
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


    fetchNearbyUsers()

  }, [radius])


  // ==========================================================
  // PARSE INTERESTS ONLY ONCE
  // ==========================================================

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

        parsedInterests:

          Array.isArray(interests)

            ? interests

            : []

      }

    })

  }, [users])


  // ==========================================================
  // SEARCH
  // ==========================================================

  const t =
    q.toLowerCase()


  // ==========================================================
  // FRONTEND FILTERS
  //
  // Radius is handled by backend.
  // Blocked users are handled by backend.
  //
  // Gender, age and search are handled here.
  // ==========================================================

  const list =
    usersWithInterests.filter(u => {

      const interests =
        u.parsedInterests


      // -----------------------------
      // GENDER
      // -----------------------------

      const genderMatch =

        g === 'All' ||

        u.gender === g


      // -----------------------------
      // SEARCH
      // -----------------------------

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

            String(s)

              .toLowerCase()

              .includes(t)

          )


      // -----------------------------
      // AGE
      // -----------------------------

      const age =
        Number(u.age)


      const minAgeMatch =

        !minAge ||

        (

          Number.isFinite(age) &&

          age >= Number(minAge)

        )


      const maxAgeMatch =

        !maxAge ||

        (

          Number.isFinite(age) &&

          age <= Number(maxAge)

        )


      return (

        genderMatch &&

        searchMatch &&

        minAgeMatch &&

        maxAgeMatch

      )

    })


  // ==========================================================
  // SORT USERS
  // ==========================================================

  const sortedList =
    [...list].sort((a, b) => {

      if (sortBy === 'age') {

        return (

          Number(a.age || 0) -

          Number(b.age || 0)

        )

      }


      // Default = distance

      return (

        Number(a.distanceKm || 0) -

        Number(b.distanceKm || 0)

      )

    })


  // ==========================================================
  // APPROXIMATE TRAVEL TIMES
  // ==========================================================

  const getDriveTime = km =>

    Math.max(

      1,

      Math.round(

        Number(km || 0) * 2

      )

    )


  const getWalkTime = km =>

    Math.max(

      1,

      Math.round(

        Number(km || 0) * 12

      )

    )


  // ==========================================================
  // UI
  // ==========================================================

  return (

    <>

      {/* ======================================================
          FILTER TOOLBAR
          ====================================================== */}

      <div className="toolbar right">

        <div className="menu-wrap">

          <button

            className="btn btn-plain"

            onClick={() =>
              setOpen(prev => !prev)
            }

          >

            <SlidersHorizontal
              size={16}
            />

            Filter

          </button>


          {/* ==================================================
              FILTER MENU
              ================================================== */}

          {open && (

            <div className="menu filter-menu">

              {/* ==============================================
                  GENDER
                  ============================================== */}

              <div className="filter-section">

                <label className="filter-label">

                  Gender

                </label>


                <select

                  value={g}

                  onChange={e =>
                    setG(e.target.value)
                  }

                  className="filter-select"

                >

                  <option value="All">
                    All
                  </option>

                  <option value="Male">
                    Male
                  </option>

                  <option value="Female">
                    Female
                  </option>

                </select>

              </div>


              {/* ==============================================
                  RADIUS
                  ============================================== */}

              <div className="filter-section">

                <label className="filter-label">

                  Radius

                </label>


                <div className="radius-input">

                  <input

                    type="number"

                    min="1"

                    max="5000"

                    value={draftRadius}

                    onChange={e =>
                      setDraftRadius(
                        e.target.value
                      )
                    }

                    placeholder="Enter radius"

                  />

                  <span>
                    km
                  </span>

                </div>


                <small className="filter-hint">

                  Enter any value from 1 to 5000 km

                </small>

              </div>


              {/* ==============================================
                  QUICK RADIUS
                  ============================================== */}

              <div className="filter-section">

                <label className="filter-label">

                  Quick Select

                </label>


                <div className="quick-radius">

                  {[5, 10, 25, 50, 100].map(x => (

                    <button

                      key={x}

                      type="button"

                      className={

                        Number(draftRadius) === x

                          ? 'on'

                          : ''

                      }

                      onClick={() =>
                        setDraftRadius(x)
                      }

                    >

                      {x} km

                    </button>

                  ))}

                </div>

              </div>


              {/* ==============================================
                  AGE
                  ============================================== */}

              <div className="filter-section">

                <label className="filter-label">

                  Age

                </label>


                <div className="age-inputs">

                  <input

                    type="number"

                    min="13"

                    max="100"

                    value={minAge}

                    onChange={e =>
                      setMinAge(
                        e.target.value
                      )
                    }

                    placeholder="Min"

                  />


                  <span>
                    –
                  </span>


                  <input

                    type="number"

                    min="13"

                    max="100"

                    value={maxAge}

                    onChange={e =>
                      setMaxAge(
                        e.target.value
                      )
                    }

                    placeholder="Max"

                  />

                </div>


                <small className="filter-hint">

                  Age range: 13–100

                </small>

              </div>


              {/* ==============================================
                  SORT
                  ============================================== */}

              <div className="filter-section">

                <label className="filter-label">

                  Sort by

                </label>


                <select

                  value={sortBy}

                  onChange={e =>
                    setSortBy(
                      e.target.value
                    )
                  }

                  className="filter-select"

                >

                  <option value="distance">

                    Nearest first

                  </option>

                  <option value="age">

                    Age

                  </option>

                </select>

              </div>


              {/* ==============================================
                  ACTION BUTTONS
                  ============================================== */}

              <div className="filter-actions">

                <button

                  type="button"

                  className="filter-reset"

                  onClick={resetFilters}

                >

                  Reset

                </button>


                <button

                  type="button"

                  className="filter-apply"

                  onClick={applyFilters}

                >

                  Apply Filters

                </button>

              </div>

            </div>

          )}

        </div>

      </div>


      {/* ======================================================
          PAGE HEADER
          ====================================================== */}

      <div className="section-head">

        <h2 className="h-loc">

          <MapPin

            size={26}

            fill="#6d28d9"

            color="#6d28d9"

          />

          Nearby

          <span className="grad">
            Users
          </span>

        </h2>


        <span className="status">

          <MapPin

            size={14}

            color="#6d28d9"

          />

          Showing users within {radius} km

        </span>

      </div>


      {/* ======================================================
          LOADING
          ====================================================== */}

      {loading && (

        <div className="card state">

          <b>
            Finding nearby users...
          </b>

          <small>
            Please wait.
          </small>

        </div>

      )}


      {/* ======================================================
          ERROR
          ====================================================== */}

      {!loading && error && (

        <div className="card state">

          <b>
            Unable to load nearby users
          </b>

          <small>
            {error}
          </small>

        </div>

      )}


      {/* ======================================================
          NO USERS
          ====================================================== */}

      {!loading &&

        !error &&

        !sortedList.length && (

          <div className="card state">

            <b>
              No one matches your filters
            </b>

            <small>

              Try increasing the radius,
              changing the age or gender filter,
              or using a different search.

            </small>

          </div>

        )}


      {/* ======================================================
          USERS
          ====================================================== */}

      {!loading &&

        !error &&

        sortedList.length > 0 && (

          <div className="cards3">

            {sortedList.map(u => {

              const interests =
                u.parsedInterests


              return (

                <article

                  className="card ncard"

                  key={u.userId}

                >

                  {/* ==========================================
                      PROFILE
                      ========================================== */}

                  <Link

                    to={
                      '/user/' +
                      u.userId
                    }

                    className="ncard-top"

                  >

                    <Avatar
                    u={{
                      id: u.userId,
                      name: u.displayName,
                      photo: u.profileImageUrl || ''
                    }}
                    size={104}
                    online={Boolean(onlineMap[String(u.userId)])}
                  />


                    <div>

                      <b>
                        {u.displayName}
                      </b>


                      <small>

                        {u.age}

                        {' • '}

                        {u.gender}

                      </small>

                    </div>

                  </Link>


                  {/* ==========================================
                      THREE DOTS
                      ========================================== */}

                  <Link

                    to={
                      '/user/' +
                      u.userId
                    }

                    className="dots"

                    aria-label="Open profile"

                  >

                    <MoreVertical
                      size={18}
                    />

                  </Link>


                  {/* ==========================================
                      INTERESTS
                      ========================================== */}

                  <div className="pills">

                    {interests

                      .slice(0, 3)

                      .map((i, k) => (

                        <Pill

                          key={i}

                          name={i}

                          i={k}

                        />

                      ))

                    }

                  </div>


                  <hr />


                  {/* ==========================================
                      DISTANCE
                      ========================================== */}

                  <Link

                    to={
                      '/distance/' +
                      u.userId
                    }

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

                      {/* DRIVE */}

                      <span>

                        <Car

                          size={17}

                          color="#3b3fc0"

                        />

                        ~

                        {getDriveTime(
                          u.distanceKm
                        )}

                        {' '}min

                      </span>


                      {/* WALK */}

                      <span>

                        <Footprints

                          size={17}

                          color="#3b3fc0"

                        />

                        ~

                        {getWalkTime(
                          u.distanceKm
                        )}

                        {' '}min

                      </span>

                    </div>

                  </Link>


                  {/* ==========================================
                      VIEW PROFILE
                      ========================================== */}

                  <Link

                    to={
                      '/user/' +
                      u.userId
                    }

                    className="btn btn-primary btn-block"

                  >

                    View Profile

                    <ArrowRight
                      size={17}
                    />

                  </Link>

                </article>

              )

            })}

          </div>

        )}

    </>

  )

}