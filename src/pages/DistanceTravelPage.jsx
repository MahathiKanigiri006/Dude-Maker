import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  MapPin,
  Car,
  Footprints,
  Bike,
  Lock,
  Lightbulb,
  ArrowLeft
} from 'lucide-react'

import API_BASE_URL from '../api/api'

export default function DistanceTravelPage() {

  const { id } = useParams()

  const [blocked, setBlocked] = useState(false)
  const [checking, setChecking] = useState(true)

  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const token =
    localStorage.getItem('dm_token')

  const currentUserId =
    localStorage.getItem('dm_user_id')


  // ==========================================================
  // CHECK BLOCK + LOAD DISTANCE
  // ==========================================================

  useEffect(() => {

    let cancelled = false

    const loadDistance = async () => {

      if (!id || !token || !currentUserId) {

        setChecking(false)
        setLoading(false)

        return
      }

      try {

        // ====================================================
        // 1. CHECK BLOCK STATUS
        // ====================================================

        const blockResponse =
          await fetch(
            `${API_BASE_URL}/blocks/${id}`,
            {
              method: 'GET',
              headers: {
                Authorization:
                  `Bearer ${token}`
              }
            }
          )


        let isBlocked = false

        if (blockResponse.ok) {
          const blockData = await blockResponse.json()

          isBlocked =
            blockData === true ||
            blockData?.blocked === true ||
            blockData?.isBlocked === true
        }


        // ====================================================
        // USER IS BLOCKED
        // ====================================================

        if (isBlocked) {

          if (!cancelled) {

            setBlocked(true)
            setChecking(false)
            setLoading(false)

          }

          return
        }


        // Block check is complete
        if (!cancelled) {
          setChecking(false)
        }


        // ====================================================
        // 2. GET DISTANCE
        //
        // Only called when the user is NOT blocked.
        // ====================================================

        const distanceResponse =
          await fetch(
            `${API_BASE_URL}/distance/${id}`,
            {
              method: 'GET',

              headers: {
                Authorization:
                  `Bearer ${token}`
              }
            }
          )


        const responseText =
          await distanceResponse.text()


        let responseData = {}

        if (responseText) {

          try {

            responseData =
              JSON.parse(responseText)

          } catch {

            responseData = {}

          }
        }


        if (!distanceResponse.ok) {

          throw new Error(
            responseData.message ||
            responseText ||
            'Unable to calculate distance.'
          )

        }


        if (!cancelled) {

          setData(responseData)
          setError('')

        }


      } catch (error) {

        console.error(
          'Distance error:',
          error
        )


        if (!cancelled) {

          setError(
            error.message ||
            'Unable to load distance information.'
          )

        }

      } finally {

        if (!cancelled) {

          setChecking(false)
          setLoading(false)

        }

      }

    }


    loadDistance()


    return () => {

      cancelled = true

    }

  }, [id, token, currentUserId])


  // ==========================================================
  // CHECKING PRIVACY
  // ==========================================================

  if (checking) {

    return (
      <div className="card state">

        <b>
          Checking privacy...
        </b>

      </div>
    )

  }


  // ==========================================================
  // BLOCKED
  // ==========================================================

  if (blocked) {

    return (
      <div className="card state">

        <Lock
          size={42}
          color="#6d28d9"
        />

        <h2>
          Location information unavailable
        </h2>

        <p>
          Distance and travel time are not
          available because this user is blocked.
        </p>

        <Link
          to="/nearby"
          className="btn btn-outline"
        >

          <ArrowLeft size={18} />

          Back to Nearby Users

        </Link>

      </div>
    )

  }


  // ==========================================================
  // LOADING
  // ==========================================================

  if (loading) {

    return (
      <div className="card state">

        <b>
          Calculating distance...
        </b>

      </div>
    )

  }


  // ==========================================================
  // ERROR
  // ==========================================================

  if (error || !data) {

    return (
      <div className="card state">

        <MapPin
          size={42}
          color="#6d28d9"
        />

        <h2>
          Distance unavailable
        </h2>

        <p>
          {error ||
            'Distance information could not be loaded.'}
        </p>

        <Link
          to="/nearby"
          className="btn btn-outline"
        >

          <ArrowLeft size={18} />

          Back to Nearby Users

        </Link>

      </div>
    )

  }


  // ==========================================================
  // REAL BACKEND DATA
  // ==========================================================

  const userName =
    data.displayName ||
    'User'


  const rows = [

    [
      'dist',
      MapPin,
      `${data.distanceKm} km away`
    ],

    [
      'car',
      Car,
      `~${data.drivingMinutes} min`
    ],

    [
      'walk',
      Footprints,
      `~${data.walkingMinutes} min`
    ],

    [
      'bike',
      Bike,
      `~${data.bikingMinutes} min`
    ]

  ]


  const details = [

    [
      MapPin,
      'Distance',
      'Shows approximate distance.',
      '#efe7ff',
      '#6d28d9'
    ],

    [
      Car,
      'Driving Time',
      'Estimated using an average driving speed.',
      '#e2f0ff',
      '#1673ff'
    ],

    [
      Footprints,
      'Walking Time',
      'Estimated using an average walking speed.',
      '#dcf7ee',
      '#0b8f6f'
    ],

    [
      Bike,
      'Bike Time',
      'Estimated using an average cycling speed.',
      '#efe7ff',
      '#6d28d9'
    ],

    [
      Lock,
      'Privacy Indicator',
      'Only approximate distance is displayed.',
      '#e2e8ff',
      '#3b3fc0'
    ]

  ]


  // ==========================================================
  // UI
  // ==========================================================

  return (
    <>

      <Link
        to={'/user/' + id}
        className="back"
      >

        <ArrowLeft size={18} />

        Back to {userName}'s profile

      </Link>


      <div className="dist-head">

        <div>

          <h1>

            Distance And{' '}

            <span className="grad">
              Travel Time
            </span>

          </h1>

          <p className="sub">

            Show approximate distance and estimated
            travel time between you and {userName}.

          </p>

          <small className="muted">

            Simple • Clean • Privacy Focused

          </small>

        </div>


        <span className="script small">

          Good
          <br />
          Vibes
          <br />
          Only

        </span>

      </div>


      <div className="dist-grid">

        <section className="card pad">

          <h3>
            Distance & Travel
          </h3>


          {rows.map(
            ([k, I, t]) => (

              <div
                key={k}
                className={'dist-pill ' + k}
              >

                <span>

                  <I size={26} />

                </span>

                <b>
                  {t}
                </b>

              </div>

            )
          )}


          <div className="dist-pill priv">

            <span>

              <Lock size={20} />

            </span>

            <em>
              Approximate location only
            </em>

          </div>

        </section>


        <div className="dist-side">

          <section className="card pad">

            <h3>
              Component Details
            </h3>


            {details.map(
              ([I, t, d, bg, fg]) => (

                <div
                  className="bullet"
                  key={t}
                >

                  <span
                    style={{
                      background: bg,
                      color: fg
                    }}
                  >

                    <I size={22} />

                  </span>


                  <div>

                    <b>
                      {t}
                    </b>

                    <small>
                      {d}
                    </small>

                  </div>

                </div>

              )
            )}

          </section>


          <section className="card pad notes">

            <h3>

              <Lightbulb
                size={18}
                color="#6d28d9"
              />

              Notes

            </h3>


            <ul>

              <li>
                Distance is approximate.
              </li>

              <li>
                Exact location, address and
                coordinates are never displayed.
              </li>

              <li>
                Travel times are estimates based
                on average speeds.
              </li>

              <li>
                Blocked users cannot view
                distance information.
              </li>

            </ul>

          </section>

        </div>

      </div>

    </>
  )
}