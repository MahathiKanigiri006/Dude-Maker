import { Link } from 'react-router-dom'
import { ArrowRight, ShieldCheck, MapPin, MessageSquare, Bell, Users, Car } from 'lucide-react'
import { Waves } from '../components/Bits'

const FEATS = [
  [MapPin,'Nearby Discovery','Find people around you within your selected radius.','#efe7ff','#6d28d9'],
  [ShieldCheck,'Location Privacy','Your exact location is never shared. Only distance & travel time.','#e2f0ff','#1673ff'],
  [MessageSquare,'Direct Messaging','Chat one-to-one with people you like. No requests, no limits.','#ffe4f6','#e11fb4'],
  [Bell,'Stay Updated','Get notified when someone views your profile or messages you.','#dcf7ee','#0fa37f'],
  [Users,'Block & Unblock','Keep your space safe and in control.','#fff0dd','#f59a1b'],
]
export default function LandingPage() {
  return (
    <div className="landing">
      <Waves/>
      <header className="lp-head">
        <img className="lp-logo" src="/reference/logo.jpg" alt="DudeMaker"/>
        <div className="lp-actions">
          <Link to="/login" className="btn btn-outline">Login</Link>
          <Link to="/register" className="btn btn-primary">Sign Up</Link>
        </div>
      </header>
      <section className="hero">
        <div className="hero-copy">
          <h1>Meet People Nearby.<br/>Make <span className="grad">Real Connections.</span></h1>
          <p>Discover amazing people around you, connect naturally, and be yourself. Dude Maker is your space to find friends, share moments and build real connections.</p>
          <div className="hero-cta">
            <Link to="/register" className="btn btn-primary btn-lg">Get Started <ArrowRight size={19}/></Link>
            <Link to="/register" className="btn btn-outline btn-lg">Create an Account</Link>
          </div>
          <div className="hero-note"><ShieldCheck size={22} color="#1673ff"/> Your exact location is private. We only show approximate distance.</div>
        </div>
        <div className="hero-art">
          <img src="/reference/landing.jpg" alt="A boy and a girl smiling at each other with phones in hand"/>
          <div className="chip friends"><span className="chip-ic"><Users size={16}/></span><div><b>New Friends</b><small>Just around the corner!</small></div></div>
          <div className="chip dist"><div><MapPin size={16} color="#6d28d9"/> <b>3.2 km away</b></div><small><Car size={13}/> ~ 8 min (drive)</small><small><MapPin size={13}/> ~ 25 min (walk)</small></div>
          <span className="script">Good<br/>Vibes<br/>Only</span>
        </div>
      </section>
      <section className="features">
        {FEATS.map(([Icon, t, d, bg, fg]) => (
          <div key={t} className="feat"><span style={{ background: bg, color: fg }}><Icon size={26} fill={fg} fillOpacity={.15}/></span><h3>{t}</h3><p>{d}</p></div>
        ))}
      </section>
    </div>
  )
}
