import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { MapPin, Heart, MessageCircle, Search, Users, ShieldCheck, Lock, Loader2 } from 'lucide-react'
import { useLS, USERS, SEED_BLOCKED, ensureConvo } from '../data'
import Avatar from '../components/Avatar'

export default function HomePage() {
  const nav = useNavigate()
  const [radius, setRadius] = useState(5), [applied, setApplied] = useState(5), [loading, setLoading] = useState(false)
  const [blocked] = useLS('dm_blocked', SEED_BLOCKED)
  const [liked, setLiked] = useLS('dm_liked', [])
  const list = USERS.filter(u => u.id !== 'aarav' && u.km <= applied && !blocked.some(b => b.id === u.id))
  const apply = () => { setLoading(true); setTimeout(() => { setApplied(radius); setLoading(false) }, 600) }
  const chat = id => { ensureConvo(id); nav('/messages/' + id) }
  return (
    <>
      <section className="hero-bar card">
        <span className="ic-xl"><MapPin size={34} fill="#6d28d9" color="#6d28d9"/></span>
        <div><h1>Discover People <span className="grad">Nearby</span></h1><p>Find new people around you and make meaningful connections.</p></div>
      </section>
      <section className="card search-within">
        <span className="ic-lg"><MapPin size={22} color="#6d28d9"/></span>
        <div className="sw-text"><b>Search Within</b><small>Choose how far you'd like to discover people.</small></div>
        <div className="sw-select"><small>Search within</small><div className="field"><MapPin size={16}/><select value={radius} onChange={e => setRadius(+e.target.value)}>{[2, 5, 10, 15, 20].map(k => <option key={k} value={k}>{k} km</option>)}</select></div></div>
        <button className="btn btn-primary btn-lg" onClick={apply}><Search size={18}/> Apply</button>
      </section>
      <div className="section-head"><span><Users size={22} color="#6d28d9"/><div><b>People Near You</b><small>{list.length} people found within {applied} km.</small></div></span><span className="status"><i className="dot"/> Discovering nearby people</span></div>
      <div className="cards4">
        {list.map(u => (
          <article className="card person" key={u.id}>
            <i className="dot on-corner"/>
            <Link to={'/user/' + u.id} className="person-top"><Avatar u={u} size={64}/><div><b>{u.name}</b><small>{u.age} • {u.gender}</small><small className="loc-s"><MapPin size={12} fill="#6d28d9" color="#6d28d9"/> Near you</small></div></Link>
            <p>{u.bio}</p>
            <div className="person-actions"><button onClick={() => chat(u.id)} aria-label={'Message ' + u.name} className="round blue"><MessageCircle size={18}/></button>
              <button onClick={() => setLiked(l => l.includes(u.id) ? l.filter(x => x !== u.id) : [...l, u.id])} aria-label={'Like ' + u.name} className="round pink"><Heart size={18} fill={liked.includes(u.id) ? '#e11fb4' : 'none'}/></button></div>
          </article>
        ))}
      </div>
      <div className="trio3">
        <div className="card state">{loading ? <><Loader2 className="spin" size={28} color="#1673ff"/><b>Loading nearby people...</b><small>This won't take long!</small></> : <><div className="skel"><i/><i/><i/><i/></div><b>Nearby people are up to date</b><small>Change the radius and apply to refresh.</small></>}</div>
        <div className="card state"><span className="ic-lg"><Users size={24} color="#1673ff"/></span><b>{list.length ? 'Want to see more people?' : 'No people found nearby'}</b><small>Try increasing your search radius.</small>
          <button className="btn btn-outline" onClick={() => { const n = Math.min(20, applied + 5); setRadius(n); setApplied(n) }}><Search size={15}/> Increase Radius</button></div>
        <div className="card state privacy"><span className="ic-lg"><Lock size={24} color="#6d28d9"/></span><b>Your privacy matters</b><small>Exact locations are never shared. Only approximate distance and travel time are shown.</small></div>
      </div>
    </>
  )
}
