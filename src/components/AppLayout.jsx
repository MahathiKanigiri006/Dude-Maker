import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import Sidebar, { MobileTabBar } from './Sidebar'
import TopNavbar from './TopNavbar'

/* Where the shared search bar is NOT shown: My Profile (exact), and these sections. */
const NO_SEARCH_EXACT = ['/profile']
const NO_SEARCH_PREFIX = ['/messages', '/distance', '/user', '/settings', '/blocked']
const showSearchFor = p => !NO_SEARCH_EXACT.includes(p) && !NO_SEARCH_PREFIX.some(x => p === x || p.startsWith(x + '/'))

/* App shell: fixed Sidebar + fixed TopNavbar; only <main className="page"> scrolls. */
export default function AppLayout({ children }) {
  const { pathname } = useLocation()
  const scroller = useRef(null)
  useEffect(() => { scroller.current?.scrollTo(0, 0) }, [pathname])
  return (
    <div className="shell">
      <Sidebar/>
      <div className="main">
        <TopNavbar showSearch={showSearchFor(pathname)}/>
        <main className="page" ref={scroller}><div className="page-inner">{children}</div></main>
      </div>
      <MobileTabBar/>
    </div>
  )
}
