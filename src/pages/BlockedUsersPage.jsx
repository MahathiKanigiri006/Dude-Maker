import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Ban, ShieldCheck, Search, SlidersHorizontal, MapPin, MoreVertical, ArrowRight } from 'lucide-react'
import { useLS, SEED_BLOCKED } from '../data'
import Avatar from '../components/Avatar'

export default function BlockedUsersPage() {
  const [blocked, setBlocked] = useLS('dm_blocked', SEED_BLOCKED)
  const [q, setQ] = useState('')
  const list = blocked.filter(b => b.name.toLowerCase().includes(q.toLowerCase()))
  return (
    <>
      <section className="card pad bhead">
        <span className="ic-xl"><Ban size={34} color="#6d28d9"/></span>
        <div><h1>Blocked <span className="grad">Users</span></h1><p className="sub">These users are blocked and cannot view your profile, send you messages or interact with you.</p></div>
        <div className="control"><ShieldCheck size={22} fill="#1673ff" color="#1673ff"/><div><b>You're in control</b><small>Block someone to keep your space safe and comfortable.</small></div></div>
      </section>
      <section className="card pad">
        <div className="tabs"><span className="tab-one">Blocked Users ({blocked.length})</span></div>
        <div className="toolbar"><div className="field pillfield"><Search size={18}/><input placeholder="Search blocked users by name..." value={q} onChange={e => setQ(e.target.value)}/></div><span className="btn btn-plain"><SlidersHorizontal size={15}/> All</span></div>
        <div className="blist">
          {list.map(b => (
            <div className="brow card" key={b.id}>
              <span className="bav"><Avatar u={b} size={62}/><i><Ban size={12}/></i></span>
              <div><b>{b.name}</b><small><MapPin size={12}/> {b.area} • {b.age}</small><small>{b.when} • {b.reason}</small></div>
              <button className="btn btn-outline sm" onClick={() => setBlocked(x => x.filter(y => y.id !== b.id))}>Unblock</button>
              <MoreVertical size={18} color="#6b76a8"/>
            </div>))}
          {!list.length && !q && (
            <div className="card state"><span className="ic-xl"><ShieldCheck size={36} color="#6d28d9"/></span><b>No more blocked users!</b><small>You're all caught up. A safer and healthier community is what makes DudeMaker special.</small><Link to="/nearby" className="btn btn-primary sm">Explore Nearby Users <ArrowRight size={14}/></Link></div>)}
          {!list.length && q && <p className="muted center-t">Nothing to show.</p>}
        </div>
      </section>
    </>
  )
}
