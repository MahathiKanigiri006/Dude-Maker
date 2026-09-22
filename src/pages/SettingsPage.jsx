import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Settings, User, Lock, Calendar, ShieldCheck, Bell, Eye, MapPin, Navigation, CircleUser, MessageCircle, Users, Volume2, LogOut, ChevronRight, KeyRound } from 'lucide-react'
import { useLS, initSettings } from '../data'
import { Toggle } from '../components/Bits'

const Row = ({ icon: I, title, sub, right }) => <div className="srow"><span className="sic"><I size={19}/></span><div><b>{title}</b><small>{sub}</small></div>{right}</div>
export default function SettingsPage() {
  const nav = useNavigate()
  const [s, setS] = useLS('dm_settings', initSettings), [, setAuth] = useLS('dm_auth', null)
  const [pw, setPw] = useState(null), [act, setAct] = useState(false)
  const T = k => <Toggle on={s[k]} onChange={v => setS({ ...s, [k]: v })}/>
  const savePw = e => {
    e.preventDefault(); const a = JSON.parse(localStorage.getItem('dm_account') || 'null') || {}
    if (a.pw && a.pw !== pw.cur) return setPw({ ...pw, msg: 'Current password is incorrect.' })
    if (pw.next.length < 8) return setPw({ ...pw, msg: 'Use at least 8 characters.' })
    localStorage.setItem('dm_account', JSON.stringify({ ...a, pw: pw.next })); setPw({ done: true })
  }
  return (
    <>
      <div className="s-head"><span className="ic-lg"><Settings size={26} color="#1673ff"/></span><div><h1>Settings</h1><p className="sub">Manage your account, privacy, notifications and preferences.</p></div></div>
      <section className="card pad"><h3 className="ic-h big"><span className="ic-lg"><User size={22}/></span><span>Account Settings<small className="block">Manage your personal account information.</small></span></h3>
        <Row icon={User} title="Profile Information" sub="Update your name, email and profile details." right={<Link to="/profile/edit" className="sl">Edit <ChevronRight size={16}/></Link>}/>
        <Row icon={Lock} title="Change Password" sub="Update your password to keep your account secure." right={<button className="sl" onClick={() => setPw(pw ? null : { cur: '', next: '' })}>Change <ChevronRight size={16}/></button>}/>
        {pw && (pw.done ? <p className="ok-msg">Password updated.</p> : <form className="pwform" onSubmit={savePw}><input type="password" placeholder="Current password" value={pw.cur} onChange={e => setPw({ ...pw, cur: e.target.value })}/><input type="password" placeholder="New password" value={pw.next} onChange={e => setPw({ ...pw, next: e.target.value })}/><button className="btn btn-primary sm">Save password</button>{pw.msg && <p className="err">{pw.msg}</p>}</form>)}
        <Row icon={Calendar} title="Date of Birth" sub="Show: •• / •• / ••••" right={<Link to="/profile/edit" className="sl">Edit <ChevronRight size={16}/></Link>}/>
      </section>
      <div className="two">
        <section className="card pad"><h3 className="ic-h big"><span className="ic-lg"><ShieldCheck size={22}/></span><span>Privacy<small className="block">Control how your information is shared.</small></span></h3>
          <Row icon={Eye} title="Profile Visibility" sub="Control who can see your profile." right={T('visibility')}/>
          <Row icon={MapPin} title="Location Privacy" sub="Your exact location is never shared." right={T('location')}/>
          <Row icon={Navigation} title="Nearby Discovery" sub="Allow people nearby to discover your profile." right={T('discovery')}/>
          <Row icon={CircleUser} title="Online Status" sub="Show when you are online." right={T('online')}/></section>
        <section className="card pad"><h3 className="ic-h big"><span className="ic-lg"><Bell size={22}/></span><span>Notifications<small className="block">Choose which notifications you want to receive.</small></span></h3>
          <Row icon={MessageCircle} title="New Messages" sub="Get notified when someone sends you a message." right={T('msgs')}/>
          <Row icon={Users} title="New Connections" sub="Get notified when someone connects with you." right={T('conns')}/>
          <Row icon={MapPin} title="Nearby People" sub="Get notified about people nearby." right={T('nearby')}/>
          <Row icon={Volume2} title="Sound Notifications" sub="Play a sound for new notifications." right={T('sound')}/></section>
      </div>
      <section className="card pad"><h3 className="ic-h big"><span className="ic-lg"><ShieldCheck size={22}/></span><span>Security</span></h3>
        <Row icon={KeyRound} title="Login Activity" sub="Review your recent account activity." right={<button className="sl" onClick={() => setAct(!act)}><ChevronRight size={18}/></button>}/>
        {act && <ul className="activity"><li>This device · Hyderabad, IN · Just now</li><li>Chrome on Windows · Hyderabad, IN · Yesterday</li></ul>}
        <Row icon={CircleUser} title="Blocked Users" sub="Manage people you have blocked." right={<Link to="/blocked" className="sl"><ChevronRight size={18}/></Link>}/></section>
      <section className="card pad logout-card"><span className="ic-lg pink"><LogOut size={22}/></span><div><b>Logout</b><small>Sign out of your DudeMaker account on this device.</small></div>
        <button className="btn btn-pink" onClick={() => { setAuth(null); nav('/') }}><LogOut size={16}/> Logout</button></section>
      <p className="foot"><b>DudeMaker</b> • Meet • Connect • Be Real.</p>
    </>
  )
}
