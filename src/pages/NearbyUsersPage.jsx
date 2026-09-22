import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { MapPin, Car, Footprints, ArrowRight, MoreVertical, SlidersHorizontal } from 'lucide-react'
import { useLS, USERS, SEED_BLOCKED } from '../data'
import Avatar from '../components/Avatar'
import { Pill } from '../components/Bits'

export default function NearbyUsersPage() {
  const [sp] = useSearchParams()
  const q = sp.get('q') || ''
  const [g, setG] = useState('All'), [open, setOpen] = useState(false)
  const [blocked] = useLS('dm_blocked', SEED_BLOCKED)
  const t = q.toLowerCase()
  const list = USERS.filter(u => u.id !== 'aarav' && u.km <= 10 && !blocked.some(b => b.id === u.id) && (g === 'All' || u.gender === g) &&
    (!t || [u.name, u.area, ...u.interests].some(s => s.toLowerCase().includes(t))))
  return (
    <>
      <div className="toolbar right">
        <div className="menu-wrap"><button className="btn btn-plain" onClick={() => setOpen(!open)}><SlidersHorizontal size={16}/> Filter</button>
          {open && <div className="menu">{['All', 'Male', 'Female'].map(x => <button key={x} className={g === x ? 'on' : ''} onClick={() => { setG(x); setOpen(false) }}>{x}</button>)}</div>}</div>
      </div>
      <div className="section-head"><h2 className="h-loc"><MapPin size={26} fill="#6d28d9" color="#6d28d9"/> Nearby <span className="grad">Users</span></h2><span className="status"><MapPin size={14} color="#6d28d9"/> Showing users within 10 km</span></div>
      {!list.length && <div className="card state"><b>No one matches your search</b><small>Try a different name, interest or filter.</small></div>}
      <div className="cards3">
        {list.map(u => (
          <article className="card ncard" key={u.id}>
            <Link to={'/user/' + u.id} className="ncard-top"><Avatar u={u} size={104} online/><div><b>{u.name}</b><small>{u.age} • {u.gender}</small></div></Link>
            <Link to={'/user/' + u.id} className="dots" aria-label="Open profile"><MoreVertical size={18}/></Link>
            <div className="pills">{u.interests.slice(0, 3).map((i, k) => <Pill key={i} name={i} i={k}/>)}</div>
            <hr/>
            <Link to={'/distance/' + u.id} className="dist-row"><b><MapPin size={19} fill="#6d28d9" color="#6d28d9"/> {u.km} km away</b>
              <div><span><Car size={17} color="#3b3fc0"/> ~{u.drive} min</span><span><Footprints size={17} color="#3b3fc0"/> ~{u.walk} min</span></div></Link>
            <Link to={'/user/' + u.id} className="btn btn-primary btn-block">View Profile <ArrowRight size={17}/></Link>
          </article>
        ))}
      </div>
    </>
  )
}
