import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  MapPin,
  MessageSquare,
  ShieldCheck
} from 'lucide-react'

import { useLS, DEFAULT_ME } from '../data'
import { Waves, Google } from '../components/Bits'
import API_BASE_URL from '../api/api'

export default function LoginPage() {

  const nav = useNavigate()

  const [, setAuth] = useLS('dm_auth', null)
  const [, setMe] = useLS('dm_me', DEFAULT_ME)

  const [f, setF] = useState({
    email: '',
    pw: '',
    remember: false
  })

  const [show, setShow] = useState(false)
  const [err, setErr] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async e => {

    e.preventDefault()

    setErr('')

    if (!/^\S+@\S+\.\S+$/.test(f.email)) {
      return setErr('Enter a valid email address.')
    }

    if (!f.pw) {
      return setErr('Enter your password.')
    }

    setLoading(true)

    try {

      // =========================
      // LOGIN
      // =========================

      const response = await fetch(
        `${API_BASE_URL}/auth/login`,
        {
          method: 'POST',

          headers: {
            'Content-Type': 'application/json'
          },

          body: JSON.stringify({
            email: f.email.trim(),
            password: f.pw
          })
        }
      )

      const responseText = await response.text()

      let data = {}

      if (responseText) {

        try {
          data = JSON.parse(responseText)
        } catch {
          throw new Error('Invalid response from server.')
        }

      }

      if (!response.ok) {

        throw new Error(
          data.message ||
          'Email or password is incorrect.'
        )

      }

      console.log('LOGIN RESPONSE:', data)


      // =========================
      // SAVE AUTH DATA
      // =========================

      localStorage.setItem(
        'dm_token',
        data.token
      )

      localStorage.setItem(
        'dm_user_id',
        String(data.userId)
      )

      localStorage.setItem(
        'dm_email',
        data.email
      )

      setAuth({
        email: data.email,
        userId: data.userId,
        token: data.token
      })


      // =========================
      // REMOVE OLD USER DATA
      // =========================

      localStorage.removeItem('dm_me')


      // =========================
      // CHECK CURRENT USER PROFILE
      // =========================

      try {
        console.log('PROFILE CHECK TOKEN:', data.token)
console.log('PROFILE CHECK USER ID:', data.userId)

        const profileResponse = await fetch(
          `${API_BASE_URL}/profiles/${data.userId}`,
          {
            method: 'GET',

            headers: {
              'Authorization': `Bearer ${data.token}`
            }
          }
        )

        const profileText =
          await profileResponse.text()

        let profileData = {}

        if (profileText) {

          try {
            profileData = JSON.parse(profileText)
          } catch {
            profileData = {}
          }

        }


        // ==========================================
        // PROFILE EXISTS
        // ==========================================

        if (profileResponse.ok) {

          let interests = []

          if (profileData.interests) {

            try {

              interests =
                JSON.parse(profileData.interests)

              if (!Array.isArray(interests)) {
                interests = []
              }

            } catch {

              interests = []

            }

          }


          // =========================
          // SAVE PROFILE LOCALLY
          // =========================

          setMe({

            ...DEFAULT_ME,

            id: data.userId,

            userId: data.userId,

            email: data.email,

            name:
              profileData.displayName ||
              data.email.split('@')[0],

            age:
              profileData.age || '',

            gender:
              profileData.gender || '',

            college:
              profileData.college ||
              'College Student',

            location:
              profileData.locationText || '',

            about:
              profileData.aboutMe || '',

            interests: interests,

            photo:
              profileData.profileImageUrl || ''

          })


          // =========================
          // PROFILE EXISTS
          // → HOME
          // =========================

          nav('/home')

          return
        }


        // ==========================================
        // PROFILE DOES NOT EXIST
        // ==========================================

        if (profileResponse.status === 404) {

          console.log(
            'No profile found. Redirecting to profile setup.'
          )


          setMe({

            ...DEFAULT_ME,

            id: data.userId,

            userId: data.userId,

            email: data.email,

            name:
              data.email
                .split('@')[0]
                .replace(
                  /^./,
                  c => c.toUpperCase()
                )

          })


          // =========================
          // NO PROFILE
          // → PROFILE SETUP
          // =========================

          nav('/profile-setup')

          return
        }


        // ==========================================
        // OTHER PROFILE SERVER ERROR
        // ==========================================

        throw new Error(
          profileData.message ||
          `Unable to check profile (${profileResponse.status})`
        )

      } catch (profileError) {

        console.error(
          'Profile loading error:',
          profileError
        )

        setErr(
          profileError.message ||
          'Unable to check your profile.'
        )

        return
      }

    } catch (error) {

      // =========================
      // LOGIN ERROR
      // =========================

      console.error(
        'Login error:',
        error
      )

      setErr(
        error.message ||
        'Unable to login. Please try again.'
      )

    } finally {

      // =========================
      // STOP LOADING
      // =========================

      setLoading(false)

    }

  }


  return (

    <div className="auth">

      <Waves />

      <div className="auth-left">

        <Link to="/">

          <img
            className="lp-logo"
            src="/reference/logo.jpg"
            alt="DudeMaker"
          />

        </Link>


        <h1>
          Real People<br />

          <span className="grad">
            Real Connections
          </span>
        </h1>


        <p className="lead">
          Meet new people, make friends,
          share moments and be yourself.
        </p>


        {[
          [
            MapPin,
            'Discover People Nearby',
            'Find people within your selected radius.',
            '#efe7ff',
            '#6d28d9'
          ],

          [
            MessageSquare,
            'Chat Anytime',
            'Have one-to-one conversations.',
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

        ].map(([I, t, d, bg, fg]) => (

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

              <I size={24} />

            </span>


            <div>

              <b>{t}</b>

              <small>{d}</small>

            </div>

          </div>

        ))}

      </div>


      <form
        className="auth-card card"
        onSubmit={submit}
        noValidate
      >

        <h2>

          Welcome{' '}

          <span className="grad">
            Back!
          </span>

        </h2>


        <p className="sub">
          Connect with your people and continue your journey.
        </p>


        <label>
          Email Address
        </label>


        <div className="field">

          <Mail size={20} />

          <input
            type="email"
            placeholder="Enter your email address"
            value={f.email}
            onChange={e =>
              setF({
                ...f,
                email: e.target.value
              })
            }
          />

        </div>


        <label>
          Password
        </label>


        <div className="field">

          <Lock size={20} />

          <input
            type={show ? 'text' : 'password'}
            placeholder="Enter your password"
            value={f.pw}
            onChange={e =>
              setF({
                ...f,
                pw: e.target.value
              })
            }
          />


          <button
            type="button"
            onClick={() =>
              setShow(!show)
            }
            aria-label="Toggle password"
          >

            {show
              ? <EyeOff size={20} />
              : <Eye size={20} />
            }

          </button>

        </div>


        <div className="row-between">

          <label className="check">

            <input
              type="checkbox"
              checked={f.remember}
              onChange={e =>
                setF({
                  ...f,
                  remember: e.target.checked
                })
              }
            />

            Remember me

          </label>


          <a
            className="link"
            href="#"
            onClick={e => {

              e.preventDefault()

              setErr(
                'Password reset is not available in the demo.'
              )

            }}
          >

            Forgot Password?

          </a>

        </div>


        {err && (

          <p className="err">
            {err}
          </p>

        )}


        <button
          className="btn btn-primary btn-block btn-lg"
          type="submit"
          disabled={loading}
        >

          {loading
            ? 'Logging in...'
            : 'Login'
          }

          {!loading && (
            <ArrowRight size={19} />
          )}

        </button>


        <div className="or">
          <span>OR</span>
        </div>


        <button
          type="button"
          className="btn btn-outline btn-block btn-lg gbtn"
          onClick={() => {

            setErr(
              'Google login is not connected to the backend yet.'
            )

          }}
        >

          <Google />

          Continue with Google

        </button>


        <p className="switch">

          Don't have an account?{' '}

          <Link
            to="/register"
            className="link"
          >
            Sign Up
          </Link>

        </p>

      </form>

    </div>

  )

}