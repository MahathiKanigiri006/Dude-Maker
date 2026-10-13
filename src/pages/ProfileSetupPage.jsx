import { useRef, useState } from 'react'
import { popup } from '../components/Popup';
import { Link, useNavigate } from 'react-router-dom'
import {
  User,
  Camera,
  Upload,
  Pencil,
  Trash2,
  MapPin,
  Info,
  ShieldCheck,
  X,
  FileText,
  UserPlus,
  ArrowRight,
  Users,
  MessageSquare,
  Home,
  Mars,
  Venus,
  Transgender,
  Ban
} from 'lucide-react'

import { useLS, DEFAULT_ME, INTERESTS } from '../data'
import { Pill, Waves } from '../components/Bits'
import API_BASE_URL from '../api/api'

export default function ProfileSetupPage() {
  const nav = useNavigate()
  const file = useRef()

  const [me, setMe] = useLS('dm_me', DEFAULT_ME)
  const [auth, setAuth] = useLS('dm_auth', null)

  const [f, setF] = useState({
    photo: '',
    name: me.name || '',
    gender: me.gender || '',
    location: '',
    about: '',
    interests: []
  })

  const [q, setQ] = useState('')
  const [tried, setTried] = useState(false)
  const [photoErr, setPhotoErr] = useState('')

  // ==========================================================
  // GET CURRENT DEVICE LOCATION
  // ==========================================================

  const getCurrentLocation = () => {
    return new Promise((resolve, reject) => {

      if (!navigator.geolocation) {
        reject(
          new Error(
            'Geolocation is not supported by your browser.'
          )
        )
        return
      }

      navigator.geolocation.getCurrentPosition(
        position => {

          const latitude = position.coords.latitude
          const longitude = position.coords.longitude

          console.log('Latitude:', latitude)
          console.log('Longitude:', longitude)

          resolve({
            latitude,
            longitude
          })
        },

        error => {

          console.error(
            'Location permission/error:',
            error
          )

          if (error.code === 1) {
            reject(
              new Error(
                'Location permission was denied. Please allow location access and try again.'
              )
            )
          } else if (error.code === 2) {
            reject(
              new Error(
                'Unable to determine your location. Please try again.'
              )
            )
          } else if (error.code === 3) {
            reject(
              new Error(
                'Location request timed out. Please try again.'
              )
            )
          } else {
            reject(
              new Error(
                'Unable to get your current location.'
              )
            )
          }
        },

        {
          enableHighAccuracy: true,
          timeout: 15000,
          maximumAge: 0
        }
      )
    })
  }
  // ==========================================================
// GET COORDINATES FROM SELECTED LOCATION
// ==========================================================

const getCoordinates = async (location) => {

  const searchLocation =
    `${location.trim()}, India`

  const url =
    `https://nominatim.openstreetmap.org/search` +
    `?format=jsonv2` +
    `&limit=1` +
    `&countrycodes=in` +
    `&addressdetails=1` +
    `&q=${encodeURIComponent(searchLocation)}`

  const response = await fetch(url, {
    method: 'GET',
    cache: 'no-store',
    headers: {
      'Accept': 'application/json'
    }
  })

  if (!response.ok) {
    throw new Error(
      'Unable to find location.'
    )
  }

  const results = await response.json()

  if (!results.length) {
    throw new Error(
      `Location "${location}" not found. Please enter a valid Indian city or location.`
    )
  }

  const latitude =
    Number(results[0].lat)

  const longitude =
    Number(results[0].lon)

  if (
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude)
  ) {
    throw new Error(
      `Invalid coordinates received for "${location}".`
    )
  }

  console.log('Location:', location)
  console.log('Latitude:', latitude)
  console.log('Longitude:', longitude)
  console.log(
    'Matched place:',
    results[0].display_name
  )

  return {
    latitude,
    longitude
  }
}
  // ==========================================================
  // IMAGE PICKER
  // ==========================================================

  const pick = e => {

    const x = e.target.files[0]

    if (!x) return

    if (
      !/^image\/(jpeg|png)$/.test(x.type) ||
      x.size > 5 * 1024 * 1024
    ) {
      setPhotoErr(
        'Use a JPG or PNG under 5MB.'
      )

      return
    }

    setPhotoErr('')

    const r = new FileReader()

    r.onload = () =>
      setF(p => ({
        ...p,
        photo: r.result
      }))

    r.readAsDataURL(x)
  }

  // ==========================================================
  // VALIDATION
  // ==========================================================

  const E = {
    photo: !f.photo && 'Add a profile picture',
    name: !f.name.trim() && 'This field is required',
    gender: !f.gender && 'Select a gender',
    location:
  !f.location.trim() &&
  'Choose your location'
  }

  // ==========================================================
  // CALCULATE AGE FROM DOB
  // ==========================================================

  const calculateAge = dob => {

    if (!dob) return null

    const birthDate = new Date(dob)
    const today = new Date()

    let age =
      today.getFullYear() -
      birthDate.getFullYear()

    const monthDifference =
      today.getMonth() -
      birthDate.getMonth()

    if (
      monthDifference < 0 ||
      (
        monthDifference === 0 &&
        today.getDate() < birthDate.getDate()
      )
    ) {
      age--
    }

    return age
  }

  // ==========================================================
  // CREATE PROFILE
  // ==========================================================

  const submit = async e => {

    e.preventDefault()

    setTried(true)

    if (Object.values(E).some(Boolean)) {
      return
    }

    const userId =
      localStorage.getItem('dm_user_id')

    const token =
      localStorage.getItem('dm_token')

    // DOB saved during registration
    const account = JSON.parse(
      localStorage.getItem('dm_account') || '{}'
    )

    const age = calculateAge(account.dob)

    if (!userId || !token) {

      popup.toast('Please login again.', 'error');

      nav('/login')

      return
    }

    if (!age) {

      popup.toast('Date of birth not found. Please register again.', 'error');

      nav('/register')

      return
    }

    try {

      // ======================================================
      // GET REAL DEVICE LOCATION
      // ======================================================

      const location =
        f.location?.trim()

      if (!location) {
        throw new Error(
          'Location is required.'
        )
      }

const coordinates =
  await getCoordinates(location)

      console.log(
        'User coordinates:',
        coordinates
      )

      // ======================================================
      // CREATE PROFILE
      // ======================================================

      const response = await fetch(
        `${API_BASE_URL}/profiles/${userId}`,
        {
          method: 'POST',

          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },

          body: JSON.stringify({

            displayName:
              f.name.trim(),

            age: age,

            gender:
              f.gender,

            college:
              me.college || '',

            locationText:
              f.location,

            // IMPORTANT:
            // REAL GPS COORDINATES
            latitude:
              coordinates.latitude,

            longitude:
              coordinates.longitude,

            aboutMe:
              f.about,

            interests:
              JSON.stringify(
                f.interests
              ),

            profileImageUrl:
              '',

            coverImageUrl:
              ''
          })
        }
      )

      // ======================================================
      // READ BACKEND RESPONSE
      // ======================================================

      const responseText =
        await response.text()

      let data = {}

      if (responseText) {

        try {

          data =
            JSON.parse(responseText)

        } catch {

          console.error(
            'Backend returned non-JSON response:',
            responseText
          )
        }
      }

      if (!response.ok) {

        throw new Error(
          data.message ||
          responseText ||
          `Profile creation failed (${response.status})`
        )
      }

      console.log(
        'Profile created:',
        data
      )

      // ======================================================
      // UPLOAD PROFILE IMAGE
      // ======================================================

      if (f.photo) {

        try {

          // Convert Base64 image back to File
          const imageResponse =
            await fetch(f.photo)

          const blob =
            await imageResponse.blob()

          const extension =
            blob.type === 'image/png'
              ? 'png'
              : 'jpg'

          const imageFile =
            new File(
              [blob],
              `profile.${extension}`,
              {
                type: blob.type
              }
            )

          const formData =
            new FormData()

          formData.append(
            'image',
            imageFile
          )

          const imageUploadResponse =
            await fetch(
              `${API_BASE_URL}/profiles/${userId}/image`,
              {
                method: 'POST',

                headers: {
                  'Authorization':
                    `Bearer ${token}`
                },

                body: formData
              }
            )

          const imageText =
            await imageUploadResponse.text()

          if (!imageUploadResponse.ok) {

            throw new Error(
              imageText ||
              'Profile image upload failed.'
            )
          }

          console.log(
            'Profile image uploaded:',
            imageText
          )

          // Use backend image URL instead of Base64
          data.profileImageUrl =
            imageText

        } catch (imageError) {

          console.error(
            'Profile image upload error:',
            imageError
          )

          // Profile is already created,
          // so don't fail the entire profile creation.
          popup.toast('Profile created, but profile image upload failed.', 'error');
        }
      }

      // ======================================================
      // SAVE PROFILE LOCALLY
      // ======================================================

      setMe({

        ...me,

        id:
          userId,

        userId:
          userId,

        name:
          f.name.trim(),

        gender:
          f.gender,

        age:
          age,

        location:
          f.location,

        about:
          f.about,

        interests:
          f.interests,

        photo:
          data.profileImageUrl ||
          f.photo,

        // Save coordinates locally too
        latitude:
          coordinates.latitude,

        longitude:
          coordinates.longitude
      })

      // ======================================================
      // SAVE AUTH DATA
      // ======================================================

      if (!auth) {

        setAuth({

          email:
            localStorage.getItem(
              'dm_email'
            ),

          userId:
            userId,

          token:
            token
        })
      }

      // ======================================================
      // SUCCESS
      // ======================================================

      popup.toast('Profile created successfully!', 'success');

      nav('/home')

    } catch (error) {

      console.error(
        'Profile creation error:',
        error
      )

      popup.toast(
  error.message || 'Something went wrong while creating your profile.',
  'error'
);
    }
  }

  // ==========================================================
  // INTEREST TOGGLE
  // ==========================================================

  const tog = i => {

    setF({

      ...f,

      interests:
        f.interests.includes(i)

          ? f.interests.filter(
              x => x !== i
            )

          : [
              ...f.interests,
              i
            ]
    })
  }

  // ==========================================================
  // GENDER OPTIONS
  // ==========================================================

  const G = [

    ['Male', Mars],

    ['Female', Venus],

    ['Other', Transgender],

    ['Prefer not to say', Ban]

  ]

  // ==========================================================
  // ERROR COMPONENT
  // ==========================================================

  const Err = ({ k }) =>

    tried && E[k]

      ? (
        <p className="err">
          {E[k]}
        </p>
      )

      : null

  // ==========================================================
  // UI
  // ==========================================================

  return (

    <div className="setup">

      <Waves />

      <header className="setup-head">

        <Link to="/">

          <img
            className="lp-logo"
            src="/reference/logo.jpg"
            alt="DudeMaker"
          />

        </Link>

        <div className="steps">

          <span className="on">

            <i>
              <User size={15} />
            </i>

            Profile Setup

          </span>

          <hr />

          <span>

            <i>
              <Home size={15} />
            </i>

            Home

          </span>

        </div>

      </header>

      <div className="setup-grid">

        <form
          className="card setup-card"
          onSubmit={submit}
          noValidate
        >

          <div className="reg-head">

            <span className="ic-lg">

              <User size={26} />

            </span>

            <div>

              <h2>

                Create Your{' '}

                <span className="grad">
                  Profile
                </span>

              </h2>

              <p className="sub">

                Complete your profile to start
                discovering people around you.

              </p>

            </div>

          </div>

          {/* ==================================================
              PROFILE PICTURE
          ================================================== */}

          <label>

            Profile Picture{' '}

            <b className="req">
              *
            </b>

          </label>

          <div className="photo-row">

            <div
              className="photo-circle"
              onClick={() =>
                file.current.click()
              }
            >

              {f.photo ? (

                <img
                  src={f.photo}
                  alt="Your profile"
                />

              ) : (

                <User
                  size={64}
                  fill="#8b8fe0"
                  color="#8b8fe0"
                />

              )}

              <span className="cam">

                <Camera size={16} />

              </span>

            </div>

            <div className="photo-btns">

              <input
                ref={file}
                type="file"
                accept="image/png,image/jpeg"
                hidden
                onChange={pick}
              />

              <button
                type="button"
                className="btn btn-primary"
                onClick={() =>
                  file.current.click()
                }
              >

                <Upload size={17} />

                Upload Photo

              </button>

              <button
                type="button"
                className="btn btn-outline"
                onClick={() =>
                  file.current.click()
                }
              >

                <Pencil size={16} />

                Change Photo

              </button>

              <button
                type="button"
                className="btn btn-outline"
                onClick={() =>
                  setF({
                    ...f,
                    photo: ''
                  })
                }
              >

                <Trash2 size={16} />

                Remove Photo

              </button>

              <small>
                JPG, PNG (Max 5MB)
              </small>

            </div>

          </div>

          {photoErr && (

            <p className="err">
              {photoErr}
            </p>

          )}

          <Err k="photo" />

          {/* ==================================================
              DISPLAY NAME
          ================================================== */}

          <label>

            Display Name{' '}

            <b className="req">
              *
            </b>

          </label>

          <div className="field">

            <User size={20} />

            <input
              placeholder="Enter your display name"
              value={f.name}
              onChange={e =>
                setF({
                  ...f,
                  name: e.target.value
                })
              }
            />

          </div>

          <Err k="name" />

          {/* ==================================================
              GENDER
          ================================================== */}

          <label>

            Gender{' '}

            <b className="req">
              *
            </b>

          </label>

          <div className="seg four">

            {G.map(
              ([g, I]) => (

                <button
                  type="button"
                  key={g}
                  className={
                    f.gender === g
                      ? 'on'
                      : ''
                  }
                  onClick={() =>
                    setF({
                      ...f,
                      gender: g
                    })
                  }
                >

                  <I size={17} />

                  {g}

                </button>

              )
            )}

          </div>

          <Err k="gender" />

          {/* ==================================================
              LOCATION
          ================================================== */}

          <label>

            Location{' '}

            <b className="req">
              *
            </b>

          </label>

          <div className="field">

            <MapPin size={20} />

            <input
              placeholder="Search for your location (e.g., city, area, or landmark)"
              value={q}
              onChange={e => {

                const value = e.target.value

                setQ(value)

                setF(prev => ({
                  ...prev,
                  location: value
                }))

              }}
            />

          </div>

          {f.location && (

            <div className="loc-row">

              <span className="loc">

                <MapPin
                  size={17}
                  fill="#6d28d9"
                  color="#6d28d9"
                />

                {f.location}

                <button
                  type="button"
                  onClick={() =>
                    setF({
                      ...f,
                      location: ''
                    })
                  }
                  aria-label="Clear location"
                >

                  <X size={15} />

                </button>

              </span>

              <span className="approx">

                <ShieldCheck size={15} />

                Location is approximate

              </span>

            </div>

          )}

          <Err k="location" />

          <div className="info">

            <Info size={16} />

            Your exact location will never be
            shown to other users. It is used only
            for nearby-user discovery and distance
            calculations.

          </div>

          {/* ==================================================
              ABOUT ME
          ================================================== */}

          <label>
            About Me
          </label>

          <div className="field area">

            <FileText size={19} />

            <textarea
              maxLength={200}
              placeholder="Tell others a little about yourself..."
              value={f.about}
              onChange={e =>
                setF({
                  ...f,
                  about: e.target.value
                })
              }
            />

          </div>

          <small className="count">

            {f.about.length}/200

          </small>

          {/* ==================================================
              INTERESTS
          ================================================== */}

          <label>

            Interests{' '}

            <small>
              Select a few interests (optional)
            </small>

          </label>

          <div className="chips">

            {INTERESTS
              .slice(0, 8)
              .map(
                (i, k) => (

                  <button
                    type="button"
                    key={i}
                    className={
                      'chip-btn' +
                      (
                        f.interests.includes(i)
                          ? ' on'
                          : ''
                      )
                    }
                    onClick={() =>
                      tog(i)
                    }
                  >

                    <Pill
                      name={i}
                      i={k}
                    />

                  </button>

                )
              )}

          </div>

          {/* ==================================================
              SUBMIT
          ================================================== */}

          <button
            className="btn btn-primary btn-block btn-lg"
            type="submit"
          >

            <UserPlus size={19} />

            Create Profile

            <ArrowRight size={19} />

          </button>

        </form>

        {/* ====================================================
            RIGHT SIDE
        ==================================================== */}

        <aside className="setup-side">

          <div className="setup-art">

            <img
              src="/reference/landing.jpg"
              alt="Two friends smiling"
            />

            <span className="script">

              Good
              <br />
              Vibes
              <br />
              Only

            </span>

          </div>

          {[

            [
              Users,
              'Real People',
              'Meet genuine people, not just profiles.',
              '#efe7ff',
              '#6d28d9'
            ],

            [
              MessageSquare,
              'Meaningful Connections',
              'Make friends, share moments and build real connections.',
              '#ffe4f6',
              '#e11fb4'
            ],

            [
              ShieldCheck,
              'Your Privacy Matters',
              'Your exact location is never shared.',
              '#e2f0ff',
              '#1673ff'
            ]

          ].map(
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

        </aside>

      </div>

    </div>
  )
}