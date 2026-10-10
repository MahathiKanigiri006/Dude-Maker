
import { useState, useEffect, useCallback } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Settings,
  User,
  Lock,
  Calendar,
  ShieldCheck,
  Bell,
  Eye,
  MapPin,
  Navigation,
  CircleUser,
  MessageCircle,
  Users,
  Volume2,
  LogOut,
  ChevronRight,
  KeyRound
} from 'lucide-react'

import API_BASE_URL from '../api/api'
import { useLS, initSettings } from '../data'
import { Toggle } from '../components/Bits'

const DEFAULT_SETTINGS = {
  visibility: true,
  location: true,
  discovery: true,
  online: true,
  msgs: true,
  conns: true,
  nearby: true,
  sound: false
}

const SETTINGS_KEYS = Object.keys(DEFAULT_SETTINGS)

const Row = ({ icon: I, title, sub, right }) => (
  <div className="srow">
    <span className="sic">
      <I size={19} />
    </span>

    <div>
      <b>{title}</b>
      <small>{sub}</small>
    </div>

    {right}
  </div>
)

export default function SettingsPage() {
  const nav = useNavigate()

  const [s, setS] = useLS('dm_settings', initSettings)
  const [, setAuth] = useLS('dm_auth', null)

  const [loadingSettings, setLoadingSettings] = useState(true)
  const [savingKey, setSavingKey] = useState('')
  const [settingsError, setSettingsError] = useState('')
  const [settingsMessage, setSettingsMessage] = useState('')

  const [showPasswordInfo, setShowPasswordInfo] = useState(false)
  const [showActivity, setShowActivity] = useState(false)
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false)

  // Load the authenticated user's settings from Spring Boot.
  useEffect(() => {
    let active = true

    const loadSettings = async () => {
      const token = localStorage.getItem('dm_token')

      if (!token) {
        if (active) {
          setSettingsError('Please log in again to load your settings.')
          setLoadingSettings(false)
        }
        return
      }

      try {
        const response = await fetch(`${API_BASE_URL}/settings/me`, {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`
          }
        })

        if (!response.ok) {
          if (response.status === 401 || response.status === 403) {
            throw new Error(
              'Authentication failed. Please log in again.'
            )
          }

          throw new Error(
            `Could not load settings. Server returned ${response.status}.`
          )
        }

        const data = await response.json()

        const savedSettings = {}

        SETTINGS_KEYS.forEach(key => {
          savedSettings[key] =
            typeof data[key] === 'boolean'
              ? data[key]
              : DEFAULT_SETTINGS[key]
        })

        if (active) {
          setS(previous => ({
            ...previous,
            ...savedSettings
          }))
          setSettingsError('')
        }
      } catch (error) {
        if (active) {
          setSettingsError(
            error.message || 'Could not load your settings.'
          )
        }
      } finally {
        if (active) {
          setLoadingSettings(false)
        }
      }
    }

    loadSettings()

    return () => {
      active = false
    }
  }, [setS])

  // Close the logout popup using Escape.
  useEffect(() => {
    const handleEscape = event => {
      if (event.key === 'Escape') {
        setShowLogoutConfirm(false)
      }
    }

    window.addEventListener('keydown', handleEscape)

    return () => {
      window.removeEventListener('keydown', handleEscape)
    }
  }, [])

  // Save all preferences through the authenticated backend API.
  const updateSetting = useCallback(async (key, value) => {
    const token = localStorage.getItem('dm_token')

    if (!token) {
      setSettingsError('Please log in again.')
      return
    }

    if (!SETTINGS_KEYS.includes(key)) {
      return
    }

    const previous = { ...s }
    const updated = {
      ...DEFAULT_SETTINGS,
      ...s,
      [key]: value
    }

    // Update the UI immediately.
    setS(current => ({
      ...current,
      [key]: value
    }))

    setSavingKey(key)
    setSettingsError('')
    setSettingsMessage('')

    try {
      const response = await fetch(`${API_BASE_URL}/settings/me`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          visibility: Boolean(updated.visibility),
          location: Boolean(updated.location),
          discovery: Boolean(updated.discovery),
          online: Boolean(updated.online),
          msgs: Boolean(updated.msgs),
          conns: Boolean(updated.conns),
          nearby: Boolean(updated.nearby),
          sound: Boolean(updated.sound)
        })
      })

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          throw new Error(
            'Authentication failed. Please log in again.'
          )
        }

        throw new Error(
          `Could not save your setting. Server returned ${response.status}.`
        )
      }

      const data = await response.json()

      const savedSettings = {}

      SETTINGS_KEYS.forEach(settingKey => {
        savedSettings[settingKey] =
          typeof data[settingKey] === 'boolean'
            ? data[settingKey]
            : updated[settingKey]
      })

      setS(current => ({
        ...current,
        ...savedSettings
      }))

      setSettingsMessage('Settings saved successfully.')
    } catch (error) {
      setS(current => ({
        ...current,
        [key]: previous[key] ?? DEFAULT_SETTINGS[key]
      }))

      setSettingsError(
        error.message || 'Could not save your setting.'
      )
    } finally {
      setSavingKey('')
    }
  }, [s, setS])

  // Render one reusable toggle.
  const T = key => (
    <Toggle
      on={Boolean(s?.[key])}
      onChange={value => updateSetting(key, value)}
    />
  )

  // Password changes will be implemented using a secure backend API.
  const handlePasswordClick = () => {
    setShowPasswordInfo(previous => !previous)
  }

  // Logout only after the user confirms.
  const handleLogout = () => {
    setShowLogoutConfirm(false)

    localStorage.removeItem('dm_token')
    localStorage.removeItem('dm_user_id')
    localStorage.removeItem('dm_auth')

    setAuth(null)
    nav('/login', { replace: true })
  }

  return (
    <>
      {/* PAGE HEADER */}
      <div className="s-head">
        <span className="ic-lg">
          <Settings size={26} color="#1673ff" />
        </span>

        <div>
          <h1>Settings</h1>
          <p className="sub">
            Manage your account, privacy, notifications and preferences.
          </p>
        </div>
      </div>

      {/* SETTINGS STATUS */}
      {loadingSettings && (
        <p className="sub" role="status">
          Loading your saved settings...
        </p>
      )}

      {settingsError && (
        <p className="err" role="alert">
          {settingsError}
        </p>
      )}

      {settingsMessage && (
        <p className="ok-msg" role="status">
          {settingsMessage}
        </p>
      )}

      {savingKey && (
        <p className="sub" role="status">
          Saving your changes...
        </p>
      )}

      {/* ACCOUNT SETTINGS */}
      <section className="card pad">
        <h3 className="ic-h big">
          <span className="ic-lg">
            <User size={22} />
          </span>

          <span>
            Account Settings
            <small className="block">
              Manage your personal account information.
            </small>
          </span>
        </h3>

        <Row
          icon={User}
          title="Profile Information"
          sub="Update your name, email and profile details."
          right={
            <Link to="/profile/edit" className="sl">
              Edit <ChevronRight size={16} />
            </Link>
          }
        />

        <Row
          icon={Lock}
          title="Change Password"
          sub="Update your password securely."
          right={
            <button
              type="button"
              className="sl"
              onClick={handlePasswordClick}
              aria-expanded={showPasswordInfo}
            >
              {showPasswordInfo ? 'Close' : 'Change'}
              <ChevronRight size={16} />
            </button>
          }
        />

        {showPasswordInfo && (
          <div className="activity" role="status">
            <p>
              Password changes are not connected to the backend yet.
            </p>
            <small>
              Your account password has not been changed.
            </small>
          </div>
        )}

        <Row
          icon={Calendar}
          title="Date of Birth"
          sub="Show: •• / •• / ••••"
          right={
            <Link to="/profile/edit" className="sl">
              Edit <ChevronRight size={16} />
            </Link>
          }
        />
      </section>

      {/* PRIVACY AND NOTIFICATIONS */}
      <div className="two">
        {/* PRIVACY */}
        <section className="card pad">
          <h3 className="ic-h big">
            <span className="ic-lg">
              <ShieldCheck size={22} />
            </span>

            <span>
              Privacy
              <small className="block">
                Control how your information is shared.
              </small>
            </span>
          </h3>

          <Row
            icon={Eye}
            title="Profile Visibility"
            sub="Control who can see your profile."
            right={T('visibility')}
          />

          <Row
            icon={MapPin}
            title="Location Privacy"
            sub="Your exact location is never shared."
            right={T('location')}
          />

          <Row
            icon={Navigation}
            title="Nearby Discovery"
            sub="Allow people nearby to discover your profile."
            right={T('discovery')}
          />

          <Row
            icon={CircleUser}
            title="Online Status"
            sub="Show when you are online."
            right={T('online')}
          />
        </section>

        {/* NOTIFICATIONS */}
        <section className="card pad">
          <h3 className="ic-h big">
            <span className="ic-lg">
              <Bell size={22} />
            </span>

            <span>
              Notifications
              <small className="block">
                Choose which notifications you want to receive.
              </small>
            </span>
          </h3>

          <Row
            icon={MessageCircle}
            title="New Messages"
            sub="Get notified when someone sends you a message."
            right={T('msgs')}
          />

          <Row
            icon={Users}
            title="Profile Interactions"
            sub="Notifications for supported profile interactions."
            right={T('conns')}
          />

          <Row
            icon={MapPin}
            title="Nearby People"
            sub="Get notified about people nearby."
            right={T('nearby')}
          />

          <Row
            icon={Volume2}
            title="Sound Notifications"
            sub="Play a sound for new notifications."
            right={T('sound')}
          />
        </section>
      </div>

      {/* SECURITY */}
      <section className="card pad">
        <h3 className="ic-h big">
          <span className="ic-lg">
            <ShieldCheck size={22} />
          </span>

          <span>Security</span>
        </h3>

        <Row
          icon={KeyRound}
          title="Login Activity"
          sub="Review your recent account activity."
          right={
            <button
              type="button"
              className="sl"
              onClick={() => setShowActivity(previous => !previous)}
              aria-expanded={showActivity}
            >
              <ChevronRight
                size={18}
                style={{
                  transform: showActivity ? 'rotate(90deg)' : 'none',
                  transition: 'transform 0.2s'
                }}
              />
            </button>
          }
        />

        {showActivity && (
          <div className="activity" role="status">
            <p>Login activity is not available yet.</p>
            <small>
              Recent login details will appear here after backend
              integration.
            </small>
          </div>
        )}

        <Row
          icon={CircleUser}
          title="Blocked Users"
          sub="Manage people you have blocked."
          right={
            <Link to="/blocked" className="sl">
              <ChevronRight size={18} />
            </Link>
          }
        />
      </section>

      {/* LOGOUT */}
      <section className="card pad logout-card">
        <span className="ic-lg pink">
          <LogOut size={22} />
        </span>

        <div>
          <b>Logout</b>
          <small>
            Sign out of your DudeMaker account on this device.
          </small>
        </div>

        <button
          type="button"
          className="btn btn-pink"
          onClick={() => setShowLogoutConfirm(true)}
        >
          <LogOut size={16} /> Logout
        </button>
      </section>

      <p className="foot">
        <b>DudeMaker</b> • Meet • Connect • Be Real.
      </p>

      {/* LOGOUT CONFIRMATION */}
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
            aria-labelledby="settings-logout-title"
            style={{
              background: '#ffffff',
              borderRadius: 16,
              padding: 24,
              width: '100%',
              maxWidth: 380,
              boxShadow: '0 15px 40px rgba(0, 0, 0, 0.25)'
            }}
          >
            <h2
              id="settings-logout-title"
              style={{
                margin: '0 0 10px',
                color: '#172554',
                fontSize: 20
              }}
            >
              Confirm Logout
            </h2>

            <p
              style={{
                color: '#64748b',
                margin: '0 0 24px'
              }}
            >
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
                  background: '#ffffff',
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
                  color: '#ffffff',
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
    </>
  )
}
