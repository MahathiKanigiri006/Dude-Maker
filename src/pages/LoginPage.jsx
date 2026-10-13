import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { GoogleLogin } from '@react-oauth/google'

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
import { Waves } from '../components/Bits'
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
  const [googleCredential, setGoogleCredential] = useState('')
  const [googleDob, setGoogleDob] = useState('')
  const [googleTerms, setGoogleTerms] = useState(false)
  const [showGoogleDetails, setShowGoogleDetails] = useState(false)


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
        const profileResponse = await fetch(
          `${API_BASE_URL}/profiles/${data.userId}`,
          {
            method: 'GET',
            headers: {
              Authorization: `Bearer ${data.token}`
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
              interests = JSON.parse(
                profileData.interests
              )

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


  const authenticateWithGoogle = async (credential, dob = '') => {
    if (!credential) {
      setErr('Google did not provide a credential. Please try again.')
      return
    }

    setErr('')
    setLoading(true)

    try {
      const body = { credential }
      if (dob) {
        body.dob = dob
        body.termsAccepted = true
      }

      const response = await fetch(`${API_BASE_URL}/auth/google`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      })

      const responseText = await response.text()
      let data = {}

      if (responseText) {
        try {
          data = JSON.parse(responseText)
        } catch {
          throw new Error('Invalid response from the server.')
        }
      }

      if (response.status === 428) {
        setGoogleCredential(credential)
        setShowGoogleDetails(true)
        return
      }

      if (!response.ok) {
        throw new Error(
          data.message || data.error ||
          `Google login failed (${response.status}).`
        )
      }

      if (!data.token || !data.userId || !data.email) {
        throw new Error('The server response is missing login information.')
      }

      const profileResponse = await fetch(
        `${API_BASE_URL}/profiles/${data.userId}`,
        {
          headers: { Authorization: `Bearer ${data.token}` }
        }
      )

      const profileText = await profileResponse.text()
      let profile = {}

      if (profileText) {
        try {
          profile = JSON.parse(profileText)
        } catch {
          profile = {}
        }
      }

      if (profileResponse.ok) {
        let interests = []

        if (Array.isArray(profile.interests)) {
          interests = profile.interests
        } else if (profile.interests) {
          try {
            const parsed = JSON.parse(profile.interests)
            if (Array.isArray(parsed)) interests = parsed
          } catch {
            interests = []
          }
        }

        localStorage.setItem('dm_token', data.token)
        localStorage.setItem('dm_user_id', String(data.userId))
        localStorage.setItem('dm_email', data.email)

        setAuth({
          email: data.email,
          userId: data.userId,
          token: data.token
        })

        localStorage.removeItem('dm_me')

        setMe({
          ...DEFAULT_ME,
          id: data.userId,
          userId: data.userId,
          email: data.email,
          name: profile.displayName || data.email.split('@')[0],
          age: profile.age || '',
          gender: profile.gender || '',
          college: profile.college || 'College Student',
          location: profile.locationText || '',
          about: profile.aboutMe || '',
          interests,
          photo: profile.profileImageUrl || ''
        })

        setShowGoogleDetails(false)
        nav('/home')
        return
      }

      if (profileResponse.status === 404) {
        if (!dob) {
          setGoogleCredential(credential)
          setShowGoogleDetails(true)
          return
        }

        localStorage.setItem('dm_token', data.token)
        localStorage.setItem('dm_user_id', String(data.userId))
        localStorage.setItem('dm_email', data.email)
        localStorage.setItem(
          'dm_account',
          JSON.stringify({ email: data.email, dob })
        )

        setAuth({
          email: data.email,
          userId: data.userId,
          token: data.token
        })

        setMe({
          ...DEFAULT_ME,
          id: data.userId,
          userId: data.userId,
          email: data.email,
          name: data.email.split('@')[0].replace(
            /^./, character => character.toUpperCase()
          )
        })

        setShowGoogleDetails(false)
        nav('/profile-setup')
        return
      }

      throw new Error(
        profile.message ||
        `Unable to check your profile (${profileResponse.status}).`
      )
    } catch (error) {
      console.error('Google login error:', error)
      setErr(error.message || 'Google login failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const submitGoogleDetails = async () => {
    if (!googleDob) {
      setErr('Please enter your date of birth.')
      return
    }

    if (googleDob >= new Date().toISOString().slice(0, 10)) {
      setErr('Please enter a date of birth before today.')
      return
    }

    if (!googleTerms) {
      setErr('Please accept the Terms & Conditions and Privacy Policy.')
      return
    }

    await authenticateWithGoogle(googleCredential, googleDob)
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

        <div className="google-login-area">
          <GoogleLogin
            onSuccess={(result) => authenticateWithGoogle(result.credential)}
            onError={() => setErr('Google sign-in failed. Please try again.')}
            useOneTap={false}
          />
        </div>

        {showGoogleDetails && (
          <div
            style={{
              marginTop: '16px',
              padding: '16px',
              border: '1px solid #ddd',
              borderRadius: '12px',
              textAlign: 'left'
            }}
          >
            <h3 style={{ marginTop: 0 }}>Complete your account</h3>
            <p>Please provide your date of birth and accept our terms.</p>

            <label htmlFor="google-dob">Date of birth</label>
            <input
              id="google-dob"
              type="date"
              value={googleDob}
              max={new Date().toISOString().slice(0, 10)}
              onChange={(event) => setGoogleDob(event.target.value)}
              required
              style={{
                display: 'block',
                width: '100%',
                boxSizing: 'border-box',
                margin: '8px 0 14px',
                padding: '10px'
              }}
            />

            <label style={{ display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
              <input
                type="checkbox"
                checked={googleTerms}
                onChange={(event) => setGoogleTerms(event.target.checked)}
              />
              <span>I accept the Terms &amp; Conditions and Privacy Policy.</span>
            </label>

            <button
              type="button"
              className="btn btn-block btn-lg"
              disabled={loading}
              onClick={submitGoogleDetails}
              style={{ marginTop: '14px' }}
            >
              {loading ? 'Please wait...' : 'Continue'}
            </button>
          </div>
        )}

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