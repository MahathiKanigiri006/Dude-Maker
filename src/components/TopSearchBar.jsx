import { useEffect, useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { Search } from 'lucide-react'

/* The one shared search bar. On /nearby it filters the list live (?q=); elsewhere Enter opens Nearby Users with the query. */
export default function TopSearchBar() {
  const nav = useNavigate()
  const { pathname } = useLocation()
  const [sp, setSp] = useSearchParams()
  const onNearby = pathname === '/nearby'
  const urlQ = sp.get('q') || ''
  const [q, setQ] = useState(onNearby ? urlQ : '')
  useEffect(() => { if (onNearby) setQ(urlQ) }, [onNearby, urlQ])
  const change = e => {
    const v = e.target.value; setQ(v)
    if (onNearby) setSp(v ? { q: v } : {}, { replace: true })
  }
  const submit = e => { e.preventDefault(); if (!onNearby) nav('/nearby?q=' + encodeURIComponent(q.trim())) }
  return (
    <form className="search" role="search" onSubmit={submit}>
      <Search size={18}/>
      <input value={q} onChange={change} aria-label="Search people, interests, places" placeholder="Search people, interests, places..."/>
    </form>
  )
}
