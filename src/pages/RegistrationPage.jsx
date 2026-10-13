
import { useState } from 'react'
import { popup } from '../components/Popup'
import { Link, useNavigate } from 'react-router-dom'
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Calendar,
  ArrowRight,
  UserPlus,
  ShieldCheck,
  Users,
  MessageSquare,
  Mars,
  Venus,
  Transgender
} from 'lucide-react'

import { useLS, DEFAULT_ME } from '../data'
import { Waves } from '../components/Bits'
import API_BASE_URL from "../api/api"

export default function RegistrationPage() {

  const nav = useNavigate()

  const [, setAuth] = useLS('dm_auth', null)
  const [, setMe] = useLS('dm_me', DEFAULT_ME)

  const [f, setF] = useState({
    name: '',
    email: '',
    gender: '',
    pw: '',
    pw2: '',
    dob: '',
    agree: false
  })

  const [tried, setTried] = useState(false)
  const [s1, setS1] = useState(false)
  const [s2, setS2] = useState(false)

  const [serverError, setServerError] = useState('')
  const [loading, setLoading] = useState(false)

  const set = k => e => {
    setF({
      ...f,
      [k]: e.target.type === 'checkbox'
        ? e.target.checked
        : e.target.value
    })
  }

  const E = {
    name: !f.name.trim() && 'Full name is required',

    email:
      !f.email
        ? 'Email is required'
        : !/^\S+@\S+\.\S+$/.test(f.email)
          ? 'Enter a valid email address'
          : false,

    gender:
      !f.gender && 'Please select your gender',

    pw:
      !f.pw
        ? 'Password is required'
        : (
            f.pw.length < 8 ||
            !/[a-z]/.test(f.pw) ||
            !/[A-Z]/.test(f.pw) ||
            !/\d/.test(f.pw)
          )
          ? 'Password does not meet the requirements'
          : false,

    pw2:
      f.pw2 !== f.pw && 'Passwords do not match',

    dob:
      !f.dob && 'Date of birth is required',

    agree:
      !f.agree && 'You must agree to the terms and conditions',
  }

  const submit = async e => {

    e.preventDefault()

    setTried(true)
    setServerError('')

    // Stop if frontend validation fails
    if (Object.values(E).some(Boolean)) {
      return
    }

    setLoading(true)

    try {

      /*
       * Send registration data to Spring Boot
       *
       * POST:
       * http://localhost:8080/api/auth/register
       */

      const response = await fetch(
        `${API_BASE_URL}/auth/register`,
        {
          method: 'POST',

          headers: {
            'Content-Type': 'application/json'
          },

          body: JSON.stringify({
            email: f.email.trim(),
            password: f.pw,
            dob: f.dob,
            termsAccepted: f.agree
          })
        }
      )

      const data = await response.json()

      // Backend returned an error
      if (!response.ok) {
        throw new Error(
          data.message ||
          data.detail ||
          (response.status === 409
            ? 'Email already registered'
            : 'Registration failed')
        )
      }

      console.log('Registration successful:', data)
      popup.toast('Account created successfully!', 'success')

      /*
       * Save JWT authentication information
       */

      localStorage.setItem(
        'dm_token',
        data.token
      )

      localStorage.setItem(
        'dm_user_id',
        data.userId
      )

      localStorage.setItem(
        'dm_email',
        data.email
      )

      /*
       * Keep the user's profile information locally
       * because name and gender are collected here
       * and will be sent to the Profile API later.
       */

      const age = Math.max(
        18,
        Math.floor(
          (Date.now() - new Date(f.dob)) / 31557600000
        )
      )

      setMe({
        ...DEFAULT_ME,
        name: f.name.trim(),
        gender: f.gender,
        age,
        about: '',
        interests: [],
        location: '',
        college: ''
      })

      /*
       * Keep only non-sensitive account information.
       * DO NOT store the password.
       */

      localStorage.setItem(
        'dm_account',
        JSON.stringify({
          email: f.email.trim(),
          dob: f.dob
        })
      )

      /*
       * Update existing frontend auth state
       */

      setAuth({
        email: data.email,
        userId: data.userId,
        token: data.token
      })

      /*
       * Continue to profile setup
       */

      nav('/profile-setup')

    } catch (error) {
      console.error('Registration error:', error);

      const message =
        error.message || 'Unable to connect to the server';

      setServerError('');

      if (
        message.toLowerCase().includes('already exists') ||
        message.toLowerCase().includes('already registered') ||
        message.toLowerCase().includes('email already')
      ) {
        popup.toast(
          'An account with this email already exists.',
          'error'
        );
      } else {
        popup.toast(message, 'error');
      }
    } finally {
      setLoading(false);
    }
  }

  const Err = ({ k }) =>
    tried && E[k]
      ? <p className="err">{E[k]}</p>
      : null

  const G = [
    ['Male', Mars],
    ['Female', Venus],
    ['Other', Transgender]
  ]

  return (
    <div className="auth solo">

      <Waves />

      <form
        className="reg card"
        onSubmit={submit}
        noValidate
      >

        <Link to="/" className="center">
          <img
            className="lp-logo"
            src="/reference/logo.jpg"
            alt="DudeMaker"
          />
        </Link>

        <div className="reg-head">

          <span className="ic-lg">
            <User size={26} />
          </span>

          <div>
            <h2>
              Create Your <span className="grad">Account</span>
            </h2>

            <p className="sub">
              Sign up to start connecting with people around you.
            </p>
          </div>

        </div>

        <label>
          Full Name <b className="req">*</b>
        </label>

        <div className="field">
          <User size={20} />

          <input
            placeholder="Enter your full name"
            value={f.name}
            onChange={set('name')}
          />
        </div>

        <Err k="name" />


        <label>
          Email Address <b className="req">*</b>
        </label>

        <div className="field">
          <Mail size={20} />

          <input
            type="email"
            placeholder="Enter your email address"
            value={f.email}
            onChange={set('email')}
          />
        </div>

        <Err k="email" />


        <label>
          Gender <b className="req">*</b>
        </label>

        <div className="seg">

          {G.map(([g, I]) => (

            <button
              type="button"
              key={g}
              className={f.gender === g ? 'on' : ''}
              onClick={() =>
                setF({
                  ...f,
                  gender: g
                })
              }
            >
              <I size={18} />
              {g}
            </button>

          ))}

        </div>

        <Err k="gender" />


        <label>
          Password <b className="req">*</b>
        </label>

        <div className="field">

          <Lock size={20} />

          <input
            type={s1 ? 'text' : 'password'}
            placeholder="Enter your password"
            value={f.pw}
            onChange={set('pw')}
          />

          <button
            type="button"
            onClick={() => setS1(!s1)}
            aria-label="Toggle password"
          >
            {s1
              ? <EyeOff size={20} />
              : <Eye size={20} />
            }
          </button>

        </div>

        <div className="rules">

          <ShieldCheck size={16} />

          <div>

            <b>Password must contain:</b>

            <ul>

              <li className={f.pw.length >= 8 ? 'ok' : ''}>
                At least 8 characters
              </li>

              <li className={/[a-z]/.test(f.pw) ? 'ok' : ''}>
                1 lowercase letter
              </li>

              <li className={/[A-Z]/.test(f.pw) ? 'ok' : ''}>
                1 uppercase letter
              </li>

              <li className={/\d/.test(f.pw) ? 'ok' : ''}>
                1 number
              </li>

            </ul>

          </div>

        </div>

        <Err k="pw" />


        <label>
          Confirm Password <b className="req">*</b>
        </label>

        <div className="field">

          <Lock size={20} />

          <input
            type={s2 ? 'text' : 'password'}
            placeholder="Re-enter your password"
            value={f.pw2}
            onChange={set('pw2')}
          />

          <button
            type="button"
            onClick={() => setS2(!s2)}
            aria-label="Toggle password"
          >
            {s2
              ? <EyeOff size={20} />
              : <Eye size={20} />
            }
          </button>

        </div>

        <Err k="pw2" />


        <label>
          Date of Birth <b className="req">*</b>
        </label>

        <div className="field">

          <Calendar size={20} />

          <input
            type="date"
            max={new Date().toISOString().slice(0, 10)}
            value={f.dob}
            onChange={set('dob')}
          />

        </div>

        <Err k="dob" />


        <label className="check terms">

          <input
            type="checkbox"
            checked={f.agree}
            onChange={set('agree')}
          />

          <span>
            I agree to the{' '}
            <a className="link">
              Terms & Conditions
            </a>{' '}
            and{' '}
            <a className="link">
              Privacy Policy
            </a>.
          </span>

        </label>

        <Err k="agree" />


        {/* Backend error */}

        {serverError && (
          <p
            className="err"
            style={{
              marginTop: '10px',
              marginBottom: '10px'
            }}
          >
            {serverError}
          </p>
        )}


        <button
          className="btn btn-primary btn-block btn-lg"
          type="submit"
          disabled={loading}
        >

          <UserPlus size={19} />

          {loading
            ? 'Creating Account...'
            : 'Create Account'
          }

          {!loading && <ArrowRight size={19} />}

        </button>


        <div className="or">
          <span>OR</span>
        </div>


        <p className="switch">

          Already have an account?{' '}

          <Link
            to="/login"
            className="link"
          >
            Log In
          </Link>

        </p>


        <div className="trio">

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
          ].map(([I, t, d, bg, fg]) => (

            <div key={t}>

              <span
                style={{
                  background: bg,
                  color: fg
                }}
              >
                <I size={20} />
              </span>

              <b>{t}</b>

              <small>{d}</small>

            </div>

          ))}

        </div>

      </form>

    </div>
  )
}