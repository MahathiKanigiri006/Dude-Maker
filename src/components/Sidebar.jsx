import { NavLink, Link, useNavigate } from 'react-router-dom'
import { Home, MapPin, MessageSquare, Bell, User, Settings, Ban, LogOut } from 'lucide-react'
import { useLS, DEFAULT_ME, initNotifs, initConvos } from '../data'
import Avatar from './Avatar'

export const NAV = [
  ['/home', 'Home', Home], ['/nearby', 'Nearby Users', MapPin], ['/messages', 'Messages', MessageSquare],
  ['/notifications', 'Notifications', Bell], ['/profile', 'My Profile', User], ['/settings', 'Settings', Settings], ['/blocked', 'Blocked Users', Ban],
]
const EXACT = ['/profile', '/messages']

function useBadges() {
  const [notifs] = useLS('dm_notifs', initNotifs)
  const [convos] = useLS('dm_convos', initConvos)
  return {
    '/notifications': notifs.filter(n => n.unread).length,
    '/messages': Object.values(convos).filter(m => m.length && !m[m.length - 1].me).length,
  }
}

/* The single, shared left sidebar (desktop). Rendered once by AppLayout. */
export default function Sidebar() {
  const nav = useNavigate()
  const [, setAuth] = useLS('dm_auth', null)
  const [me] = useLS('dm_me', DEFAULT_ME)
  const badge = useBadges()
  const logout = () => { nav('/'); setAuth(null) }
  return (
    <aside className="side">
      <Link to="/home" className="side-logo"><img src="/reference/logo.jpg" alt="DudeMaker"/></Link>
      <nav aria-label="Main">
        {NAV.map(([to, label, Icon]) => (
          <NavLink key={to} to={to} end={EXACT.includes(to)} className={({ isActive }) => 'nav-item' + (isActive ? ' active' : '')}>
            <Icon size={19}/><span>{label}</span>{badge[to] > 0 && <em className="badge">{badge[to]}</em>}
          </NavLink>
        ))}
      </nav>
      <div className="side-user">
        <Avatar u={me} size={38}/>
        <div><b>{me.name}</b><small><i className="dot"/> Online</small></div>
        <button onClick={logout} title="Logout" aria-label="Logout"><LogOut size={18}/></button>
      </div>
    </aside>
  )
}

/* Mobile/tablet navigation that replaces the sidebar under 900px (same NAV list). */
export function MobileTabBar() {
  return (
    <nav className="tabbar" aria-label="Main">
      {NAV.map(([to, label, Icon]) => (
        <NavLink key={to} to={to} aria-label={label} end={EXACT.includes(to)} className={({ isActive }) => isActive ? 'active' : ''}><Icon size={21}/></NavLink>
      ))}
    </nav>
  )
}
