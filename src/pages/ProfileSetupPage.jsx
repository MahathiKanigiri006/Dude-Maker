import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { User, Camera, Upload, Pencil, Trash2, MapPin, Info, ShieldCheck, X, FileText, UserPlus, ArrowRight, Users, MessageSquare, Home, Mars, Venus, Transgender, Ban } from 'lucide-react'
import { useLS, DEFAULT_ME, INTERESTS } from '../data'
import { Pill, Waves } from '../components/Bits'

export default function ProfileSetupPage() {
  const nav = useNavigate(), file = useRef()
  const [me, setMe] = useLS('dm_me', DEFAULT_ME)
  const [auth, setAuth] = useLS('dm_auth', null)
  const [f, setF] = useState({ photo:'', name: me.name || '', gender: me.gender || '', location:'Madhapur, Hyderabad', about:'', interests:[] })
  const [q, setQ] = useState(''), [tried, setTried] = useState(false), [photoErr, setPhotoErr] = useState('')
  const pick = e => {
    const x = e.target.files[0]; if (!x) return
    if (!/^image\/(jpeg|png)$/.test(x.type) || x.size > 5 * 1024 * 1024) return setPhotoErr('Use a JPG or PNG under 5MB.')
    setPhotoErr(''); const r = new FileReader(); r.onload = () => setF(p => ({ ...p, photo: r.result })); r.readAsDataURL(x)
  }
  const E = { photo: !f.photo && 'Add a profile picture', name: !f.name.trim() && 'This field is required', gender: !f.gender && 'Select a gender', location: !f.location && 'Choose your location' }
  const submit = e => {
    e.preventDefault(); setTried(true); if (Object.values(E).some(Boolean)) return
    setMe({ ...me, name:f.name.trim(), gender:f.gender, location:f.location, about:f.about, interests:f.interests, photo:f.photo }); if (!auth) setAuth({ email:'guest@dudemaker.app' }); nav('/home')
  }
  const tog = i => setF({ ...f, interests: f.interests.includes(i) ? f.interests.filter(x => x !== i) : [...f.interests, i] })
  const G = [['Male',Mars],['Female',Venus],['Other',Transgender],['Prefer not to say',Ban]]
  const Err = ({ k }) => tried && E[k] ? <p className="err">{E[k]}</p> : null
  return (
    <div className="setup">
      <Waves/>
      <header className="setup-head">
        <Link to="/"><img className="lp-logo" src="/reference/logo.jpg" alt="DudeMaker"/></Link>
        <div className="steps"><span className="on"><i><User size={15}/></i> Profile Setup</span><hr/><span><i><Home size={15}/></i> Home</span></div>
      </header>
      <div className="setup-grid">
        <form className="card setup-card" onSubmit={submit} noValidate>
          <div className="reg-head"><span className="ic-lg"><User size={26}/></span><div><h2>Create Your <span className="grad">Profile</span></h2><p className="sub">Complete your profile to start discovering people around you.</p></div></div>
          <label>Profile Picture <b className="req">*</b></label>
          <div className="photo-row">
            <div className="photo-circle" onClick={() => file.current.click()}>{f.photo ? <img src={f.photo} alt="Your profile"/> : <User size={64} fill="#8b8fe0" color="#8b8fe0"/>}<span className="cam"><Camera size={16}/></span></div>
            <div className="photo-btns">
              <input ref={file} type="file" accept="image/png,image/jpeg" hidden onChange={pick}/>
              <button type="button" className="btn btn-primary" onClick={() => file.current.click()}><Upload size={17}/> Upload Photo</button>
              <button type="button" className="btn btn-outline" onClick={() => file.current.click()}><Pencil size={16}/> Change Photo</button>
              <button type="button" className="btn btn-outline" onClick={() => setF({ ...f, photo:'' })}><Trash2 size={16}/> Remove Photo</button>
              <small>JPG, PNG (Max 5MB)</small>
            </div>
          </div>
          {photoErr && <p className="err">{photoErr}</p>}<Err k="photo"/>
          <label>Display Name <b className="req">*</b></label>
          <div className="field"><User size={20}/><input placeholder="Enter your display name" value={f.name} onChange={e => setF({ ...f, name:e.target.value })}/></div><Err k="name"/>
          <label>Gender <b className="req">*</b></label>
          <div className="seg four">{G.map(([g, I]) => <button type="button" key={g} className={f.gender === g ? 'on' : ''} onClick={() => setF({ ...f, gender:g })}><I size={17}/>{g}</button>)}</div><Err k="gender"/>
          <label>Location <b className="req">*</b></label>
          <div className="field"><MapPin size={20}/><input placeholder="Search for your location (e.g., city, area, or landmark)" value={q} onChange={e => setQ(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && q.trim()) { e.preventDefault(); setF({ ...f, location:q.trim() }); setQ('') } }}/></div>
          {f.location && <div className="loc-row"><span className="loc"><MapPin size={17} fill="#6d28d9" color="#6d28d9"/>{f.location}<button type="button" onClick={() => setF({ ...f, location:'' })} aria-label="Clear location"><X size={15}/></button></span><span className="approx"><ShieldCheck size={15}/> Location is approximate</span></div>}
          <Err k="location"/>
          <div className="info"><Info size={16}/> Your exact location will never be shown to other users. It is used only for nearby-user discovery and distance calculations.</div>
          <label>About Me</label>
          <div className="field area"><FileText size={19}/><textarea maxLength={200} placeholder="Tell others a little about yourself..." value={f.about} onChange={e => setF({ ...f, about:e.target.value })}/></div><small className="count">{f.about.length}/200</small>
          <label>Interests <small>Select a few interests (optional)</small></label>
          <div className="chips">{INTERESTS.slice(0, 8).map((i, k) => <button type="button" key={i} className={'chip-btn' + (f.interests.includes(i) ? ' on' : '')} onClick={() => tog(i)}><Pill name={i} i={k}/></button>)}</div>
          <button className="btn btn-primary btn-block btn-lg" type="submit"><UserPlus size={19}/> Create Profile <ArrowRight size={19}/></button>
        </form>
        <aside className="setup-side">
          <div className="setup-art"><img src="/reference/landing.jpg" alt="Two friends smiling"/><span className="script">Good<br/>Vibes<br/>Only</span></div>
          {[[Users,'Real People','Meet genuine people, not just profiles.','#efe7ff','#6d28d9'],[MessageSquare,'Meaningful Connections','Make friends, share moments and build real connections.','#ffe4f6','#e11fb4'],[ShieldCheck,'Your Privacy Matters','Your exact location is never shared.','#e2f0ff','#1673ff']].map(([I,t,d,bg,fg]) => (
            <div className="bullet" key={t}><span style={{ background: bg, color: fg }}><I size={22}/></span><div><b>{t}</b><small>{d}</small></div></div>))}
        </aside>
      </div>
    </div>
  )
}
