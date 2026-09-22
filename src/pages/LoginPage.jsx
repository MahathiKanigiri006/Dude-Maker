import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Mail, Lock, Eye, EyeOff, ArrowRight, MapPin, MessageSquare, ShieldCheck } from 'lucide-react'
import { useLS, DEFAULT_ME } from '../data'
import { Waves, Google } from '../components/Bits'

export default function LoginPage() {
  const nav = useNavigate()
  const [, setAuth] = useLS('dm_auth', null)
  const [, setMe] = useLS('dm_me', DEFAULT_ME)
  const [f, setF] = useState({ email:'', pw:'', remember:false }), [show, setShow] = useState(false), [err, setErr] = useState('')
  const enter = email => {
    if (!localStorage.getItem('dm_me')) setMe({ ...DEFAULT_ME, name: email.split('@')[0].replace(/^./, c => c.toUpperCase()) || 'You' })
    setAuth({ email }); nav('/home')
  }
  const submit = e => {
    e.preventDefault()
    if (!/^\S+@\S+\.\S+$/.test(f.email)) return setErr('Enter a valid email address.')
    if (!f.pw) return setErr('Enter your password.')
    const acc = JSON.parse(localStorage.getItem('dm_account') || 'null')
    if (acc && acc.email === f.email && acc.pw !== f.pw) return setErr('Email or password is incorrect.')
    enter(f.email)
  }
  return (
    <div className="auth">
      <Waves/>
      <div className="auth-left">
        <Link to="/"><img className="lp-logo" src="/reference/logo.jpg" alt="DudeMaker"/></Link>
        <h1>Real People<br/><span className="grad">Real Connections</span></h1>
        <p className="lead">Meet new people, make friends, share moments and be yourself.</p>
        {[[MapPin,'Discover People Nearby','Find people within your selected radius.','#efe7ff','#6d28d9'],[MessageSquare,'Chat Anytime','Have one-to-one conversations.','#ffe4f6','#e11fb4'],[ShieldCheck,'Your Privacy Matters','Your exact location is never shared.','#e2f0ff','#1673ff']].map(([I,t,d,bg,fg]) => (
          <div className="bullet" key={t}><span style={{ background: bg, color: fg }}><I size={24}/></span><div><b>{t}</b><small>{d}</small></div></div>
        ))}
      </div>
      <form className="auth-card card" onSubmit={submit} noValidate>
        <h2>Welcome <span className="grad">Back!</span></h2>
        <p className="sub">Connect with your people and continue your journey.</p>
        <label>Email Address</label>
        <div className="field"><Mail size={20}/><input type="email" placeholder="Enter your email address" value={f.email} onChange={e => setF({ ...f, email:e.target.value })}/></div>
        <label>Password</label>
        <div className="field"><Lock size={20}/><input type={show ? 'text' : 'password'} placeholder="Enter your password" value={f.pw} onChange={e => setF({ ...f, pw:e.target.value })}/>
          <button type="button" onClick={() => setShow(!show)} aria-label="Toggle password">{show ? <EyeOff size={20}/> : <Eye size={20}/>}</button></div>
        <div className="row-between"><label className="check"><input type="checkbox" checked={f.remember} onChange={e => setF({ ...f, remember:e.target.checked })}/> Remember me</label><a className="link" href="#" onClick={e => { e.preventDefault(); setErr('Password reset is not available in the demo.') }}>Forgot Password?</a></div>
        {err && <p className="err">{err}</p>}
        <button className="btn btn-primary btn-block btn-lg" type="submit">Login <ArrowRight size={19}/></button>
        <div className="or"><span>OR</span></div>
        <button type="button" className="btn btn-outline btn-block btn-lg gbtn" onClick={() => enter('guest@dudemaker.app')}><Google/> Continue with Google</button>
        <p className="switch">Don't have an account? <Link to="/register" className="link">Sign Up</Link></p>
      </form>
    </div>
  )
}
