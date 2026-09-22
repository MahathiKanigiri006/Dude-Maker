import { Link, useNavigate, useParams } from 'react-router-dom'
import { Users, Heart, MapPin, ShieldCheck, BadgeCheck, MoreVertical, GraduationCap, Pencil, Zap, MessageCircle, Ban, ChevronRight, Lock, Navigation, Mars, Venus } from 'lucide-react'
import { useLS, DEFAULT_ME, USERS, SEED_BLOCKED, userById, ensureConvo } from '../data'
import Avatar from '../components/Avatar'
import { Pill } from '../components/Bits'

export default function UserProfilePage({ own }) {
  const nav = useNavigate(), { id } = useParams()
  const [me] = useLS('dm_me', DEFAULT_ME)
  const [blocked, setBlocked] = useLS('dm_blocked', SEED_BLOCKED)
  const other = userById(id)
  if (!own && !other) return <div className="card state"><b>User not found</b><Link className="btn btn-outline" to="/nearby">Back to Nearby Users</Link></div>
  const p = own ? { ...me, college: me.college || 'College Student', area: me.location, bio: me.about } : { ...other, college: 'College Student', area: other.area + ', India', bio: other.bio }
  const isBlocked = !own && blocked.some(b => b.id === id)
  const message = () => { ensureConvo(id); nav('/messages/' + id) }
  const block = () => {
    if (isBlocked) return setBlocked(b => b.filter(x => x.id !== id))
    setBlocked(b => [{ id, name: other.name, area: other.area, age: other.age, when: 'Blocked just now', reason: 'Blocked by you' }, ...b])
  }
  const G = p.gender === 'Female' ? Venus : Mars
  return (
    <div className="profile-grid">
      <div className="pcol">
        <section className="card pcover">
          <div className="cover"><MoreVertical className="cover-dots" size={18}/></div>
          <div className="pinfo">
            <div className="pavatar"><Avatar u={p} size={124}/><span className="onl"><i className="dot"/> Online</span></div>
            <div className="ptext">
              <h1>{p.name} <BadgeCheck size={22} fill="#1673ff" color="#fff"/>, {p.age}</h1>
              <div className="meta"><span><G size={15}/> {p.gender}</span><span><GraduationCap size={15}/> {p.college}</span><span><MapPin size={15}/> {p.area || 'India'}</span></div>
              <p>{p.bio || 'No bio yet.'}</p>
            </div>
          </div>
        </section>
        <section className="card stats">
          {[[Users,'0','Friends','#e2f0ff','#1673ff'],[Heart,String(p.interests.length),'Interests','#ffe4f6','#e11fb4'],[MapPin,'Nearby','People','#e2f0ff','#1673ff'],[ShieldCheck,'Verified','User','#e2f0ff','#1673ff']].map(([I, a, b, bg, fg]) => (
            <div key={b}><span style={{ background: bg, color: fg }}><I size={20}/></span><div><b>{a}</b><small>{b}</small></div></div>))}
        </section>
        <section className="card pad"><div className="row-between"><h3 className="ic-h"><Users size={18} fill="#1673ff" color="#1673ff"/> About Me</h3>{own && <Link to="/profile/edit" className="btn btn-outline sm"><Pencil size={14}/> Edit</Link>}</div><p className="body">{p.bio || 'Tell people a little about yourself.'}</p></section>
        <section className="card pad"><div className="row-between"><h3 className="ic-h"><Heart size={18} fill="#1673ff" color="#1673ff"/> Interests</h3>{own && <Link to="/profile/edit" className="link small">See All ›</Link>}</div>
          <div className="pills">{p.interests.length ? p.interests.map((i, k) => <Pill key={i} name={i} i={k}/>) : <small className="muted">No interests added.</small>}</div></section>
        {!own && <section className="card pad row-between wrapper"><div className="ic-h"><Navigation size={20} color="#1673ff"/><div><b>Nearby Information</b><small className="block">Click on "View Location & Travel Time" to see the nearby details.</small></div></div>
          <Link to={'/distance/' + id} className="btn btn-primary sm"><MapPin size={14}/> View Location & Travel Time <ChevronRight size={14}/></Link></section>}
      </div>
      <aside className="pcol">
        <section className="card pad qa-card"><h3 className="ic-h"><Zap size={20} fill="#1673ff" color="#1673ff"/> Quick Actions</h3>
          {own ? <><Link to="/profile/edit" className="qa blue"><Pencil size={20}/> Edit Profile <ChevronRight size={18}/></Link><Link to="/settings" className="qa soft"><ShieldCheck size={20}/> Privacy Settings <ChevronRight size={18}/></Link></>
            : <><button className="qa blue" onClick={message} disabled={isBlocked}><MessageCircle size={20}/> Send Message <ChevronRight size={18}/></button>
              <button className="qa red" onClick={block}><Ban size={20}/> {isBlocked ? 'Unblock User' : 'Block User'} <ChevronRight size={18}/></button></>}
        </section>
        <section className="card pad priv-card"><h3 className="ic-h"><ShieldCheck size={20} fill="#1673ff" color="#1673ff"/> Privacy & Safety</h3>
          <div className="privbox"><Lock size={22} fill="#1673ff" color="#1673ff"/><div><b>Your privacy matters</b><small>Exact location is never shared. Only approximate distance and travel time are shown.</small></div></div></section>
      </aside>
    </div>
  )
}
