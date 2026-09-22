import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { User, Camera, Calendar, GraduationCap, MapPin, FileText, Heart, Plus, Eye, Check, Lightbulb, BadgeCheck, Mars, Venus } from 'lucide-react'
import { useLS, DEFAULT_ME, INTERESTS } from '../data'
import Avatar from '../components/Avatar'
import { Pill } from '../components/Bits'

export default function EditProfilePage() {
  const nav = useNavigate(), file = useRef()
  const [me, setMe] = useLS('dm_me', DEFAULT_ME)
  const [f, setF] = useState({ ...me, college: me.college || '' })
  const set = k => e => setF({ ...f, [k]: e.target.value })
  const photo = e => { const x = e.target.files[0]; if (!x) return; const r = new FileReader(); r.onload = () => setF(p => ({ ...p, photo: r.result })); r.readAsDataURL(x) }
  const save = () => { if (!f.name.trim()) return; setMe({ ...f, name: f.name.trim(), age: Math.min(99, Math.max(18, +f.age || 18)) }); nav('/profile') }
  const G = f.gender === 'Female' ? Venus : Mars
  const avail = INTERESTS.filter(i => !f.interests.includes(i))
  return (
    <div className="edit-grid">
      <section className="card pad">
        <div className="edit-head"><div className="ic-h"><User size={30} fill="#1673ff" color="#1673ff"/><div><h1>Edit <span className="grad">Profile</span></h1><small className="muted">Update your information to keep your profile fresh and attractive!</small></div></div>
          <div className="btns"><button className="btn btn-plain" onClick={() => nav('/profile')}>Cancel</button><button className="btn btn-primary" onClick={save}>Save Changes</button></div></div>
        <div className="edit-photos">
          <div><label>Profile Photo</label><div className="ep" onClick={() => file.current.click()}><Avatar u={f} size={120}/><span className="cam"><Camera size={16}/></span></div><input ref={file} type="file" accept="image/*" hidden onChange={photo}/><small className="muted center-t">Click to change your profile photo</small></div>
          <div><label>Cover Photo</label><div className="cover-edit"><span className="btn-cover"><Camera size={14}/> Change Cover</span></div><small className="muted center-t">Click to change your cover photo</small></div>
        </div>
        <div className="form3">
          <div><label>Full Name</label><div className="field"><User size={17}/><input value={f.name} onChange={set('name')}/></div></div>
          <div><label>Age</label><div className="field"><Calendar size={17}/><input type="number" min="18" max="99" value={f.age} onChange={set('age')}/></div></div>
          <div><label>Gender</label><div className="field"><G size={17}/><select value={f.gender} onChange={set('gender')}>{['Male', 'Female', 'Other', 'Prefer not to say'].map(g => <option key={g}>{g}</option>)}</select></div></div>
        </div>
        <div className="form2">
          <div><label>College / Education</label><div className="field"><GraduationCap size={17}/><input value={f.college} onChange={set('college')}/></div></div>
          <div><label>Location</label><div className="field"><MapPin size={17}/><input value={f.location} onChange={set('location')}/></div></div>
        </div>
        <label>About Me</label>
        <div className="field area sm"><FileText size={17}/><textarea maxLength={300} value={f.about} onChange={set('about')}/></div><small className="count">{f.about.length}/300</small>
        <label className="ic-h"><Heart size={16} fill="#1673ff" color="#1673ff"/> Interests</label>
        <div className="pills">{f.interests.map((i, k) => <Pill key={i} name={i} i={k} onRemove={() => setF({ ...f, interests: f.interests.filter(x => x !== i) })}/>)}
          {avail.length > 0 && <label className="add-int"><Plus size={16}/><select value="" onChange={e => e.target.value && setF({ ...f, interests: [...f.interests, e.target.value] })}><option value="">Add Interest</option>{avail.map(i => <option key={i}>{i}</option>)}</select></label>}</div>
      </section>
      <aside className="pcol">
        <section className="card pad prev"><h3 className="ic-h"><Eye size={18} color="#1673ff"/> Profile Preview</h3>
          <div className="cover mini"/><div className="prev-body"><div className="prev-av"><Avatar u={f} size={84} online/><b>{f.name} <BadgeCheck size={17} fill="#1673ff" color="#fff"/>, {f.age}</b></div>
            <div className="meta col"><span><G size={14}/> {f.gender}</span><span><GraduationCap size={14}/> {f.college || '—'}</span><span><MapPin size={14}/> {f.location || '—'}</span></div>
            <p className="body">{f.about}</p><div className="pills">{f.interests.map((i, k) => <Pill key={i} name={i} i={k}/>)}</div></div></section>
        <section className="card pad"><h3 className="ic-h"><Lightbulb size={18} fill="#1673ff" color="#1673ff"/> Quick Tips</h3>
          <ul className="tips">{['Use a clear and real photo', 'Add your interests to match better', 'Write a short and genuine about section', 'Keep your information up to date'].map(t => <li key={t}><Check size={13}/> {t}</li>)}</ul></section>
      </aside>
    </div>
  )
}
