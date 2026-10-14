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

  const [googleErr, setGoogleErr] = useState('')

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

    setGoogleErr('')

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



      if (showGoogleDetails || dob) {

        setGoogleErr(error.message || 'Google login failed. Please try again.')

      } else {

        setErr(error.message || 'Google login failed. Please try again.')

      }

    } finally {

      setLoading(false)

    }

  }

  const submitGoogleDetails = async () => {

    setGoogleErr('')

    if (!googleDob) {

      setGoogleErr('Please enter your date of birth.')

      return

    }

    if (googleDob >= new Date().toISOString().slice(0, 10)) {

      setGoogleErr('Please enter a date of birth before today.')

      return

    }

    if (!googleTerms) {

      setGoogleErr('Please accept the Terms & Conditions and Privacy Policy.')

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

          <section

            className="google-details-card"

            aria-labelledby="google-details-title"

            style={{

              marginTop: '18px',

              padding: '20px',

              border: '1px solid #e2e8f0',

              borderRadius: '18px',

              background: 'linear-gradient(145deg, #ffffff 0%, #f8f9ff 100%)',

              boxShadow: '0 12px 28px rgba(49, 46, 129, 0.08)',

              textAlign: 'left'

            }}

          >

            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', marginBottom: '18px' }}>

              <div

                aria-hidden="true"

                style={{

                  display: 'grid',

                  placeItems: 'center',

                  flexShrink: 0,

                  width: '44px',

                  height: '44px',

                  borderRadius: '14px',

                  color: '#7048ff',

                  background: '#eee9ff'

                }}

              >

                <ShieldCheck size={23} />

              </div>

              <div>

                <h3

                  id="google-details-title"

                  style={{ margin: '1px 0 5px', fontSize: '19px', lineHeight: 1.25, color: '#172554' }}

                >

                  Complete your account

                </h3>

                <p style={{ margin: 0, fontSize: '13px', lineHeight: 1.5, color: '#64748b' }}>

                  One last step before you join the DudeMaker community.

                </p>

              </div>

            </div>



            {googleErr && (

              <p

                className="err"

                role="alert"

                style={{

                  margin: '0 0 14px',

                  padding: '10px 12px',

                  borderRadius: '10px',

                  background: '#fff1f2',

                  color: '#be123c',

                  fontSize: '13px'

                }}

              >

                {googleErr}

              </p>

            )}



            <label

              htmlFor="google-dob"

              style={{ display: 'block', marginBottom: '7px', color: '#172554', fontSize: '13px', fontWeight: 600 }}

            >

              Date of birth

            </label>

            <input

              id="google-dob"

              type="date"

              value={googleDob}

              max={new Date().toISOString().slice(0, 10)}

              onChange={(event) => {

                setGoogleDob(event.target.value)

                setGoogleErr('')

              }}

              required

              style={{

                display: 'block',

                width: '100%',

                minHeight: '46px',

                boxSizing: 'border-box',

                margin: '0 0 16px',

                padding: '10px 12px',

                border: '1px solid #dbe2f0',

                borderRadius: '10px',

                background: '#fff',

                color: '#172554',

                font: 'inherit',

                outlineColor: '#7048ff'

              }}

            />



            <label

              htmlFor="google-terms"

              style={{

                display: 'flex',

                flexDirection: 'row',

                alignItems: 'flex-start',

                justifyContent: 'flex-start',

                gap: '10px',

                width: '100%',

                minWidth: 0,

                boxSizing: 'border-box',

                margin: 0,

                textAlign: 'left',

                padding: '12px',

                border: '1px solid #e7e9f5',

                borderRadius: '12px',

                background: '#fff',

                color: '#475569',

                fontSize: '13px',

                lineHeight: 1.5,

                cursor: 'pointer'

              }}

            >

              <input

                id="google-terms"

                type="checkbox"

                checked={googleTerms}

                onChange={(event) => {

                  setGoogleTerms(event.target.checked)

                  setGoogleErr('')

                }}

                style={{
                  display: 'block',
                  width: '16px',
                  height: '16px',
                  minWidth: '16px',
                  maxWidth: '16px',
                  minHeight: '16px',
                  maxHeight: '16px',
                  flex: '0 0 16px',
                  boxSizing: 'border-box',
                  padding: 0,
                  margin: '3px 0 0',
                  position: 'static',
                  transform: 'none',
                  accentColor: '#7048ff'
                }}

              />

              <span style={{
                display: 'block',
                flex: '1 1 auto',
                minWidth: 0,
                width: 'auto',
                overflowWrap: 'break-word',
                whiteSpace: 'normal'
              }}>
                I agree to the <strong style={{ color: '#172554' }}>Terms &amp; Conditions</strong> and <strong style={{ color: '#172554' }}>Privacy Policy</strong>.
              </span>

            </label>



            <button

              type="button"

              className="btn btn-primary btn-block btn-lg"

              disabled={loading}

              onClick={submitGoogleDetails}

              style={{

                width: '100%',

                marginTop: '16px',

                borderRadius: '12px',

                boxShadow: '0 8px 18px rgba(112, 72, 255, 0.2)'

              }}

            >

              {loading ? 'Please wait...' : 'Continue to DudeMaker'}

              {!loading && <ArrowRight size={18} style={{ marginLeft: '8px', verticalAlign: 'middle' }} />}

            </button>



            <p style={{ margin: '12px 0 0', textAlign: 'center', fontSize: '11px', lineHeight: 1.5, color: '#94a3b8' }}>

              Your information helps us keep the community safe.

            </p>

          </section>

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