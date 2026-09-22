import { Link } from 'react-router-dom'
import { Bell } from 'lucide-react'
import { useLS, DEFAULT_ME, initNotifs } from '../data'
import Avatar from './Avatar'
import TopSearchBar from './TopSearchBar'

/* The one shared top navbar. It never scrolls (AppLayout only scrolls the content below it).
   showSearch controls whether the shared search bar is rendered inside it. */
export default function TopNavbar({ showSearch = true }) {
  const [me] = useLS('dm_me', DEFAULT_ME)
  const [notifs] = useLS('dm_notifs', initNotifs)
  const unread = notifs.filter(n => n.unread).length
  return (
    <header className="top">
      <Link to="/home" className="top-logo"><img src="/reference/logo.jpg" alt="DudeMaker"/></Link>
      {showSearch && <TopSearchBar/>}
      <Link to="/notifications" className="bell" aria-label="Notifications"><Bell size={21}/>{unread > 0 && <em className="badge">{unread}</em>}</Link>
      <Link to="/profile" aria-label="My profile"><Avatar u={me} size={38}/></Link>
    </header>
  )
}
