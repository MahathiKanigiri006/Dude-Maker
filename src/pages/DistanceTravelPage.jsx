import { Link, useParams } from 'react-router-dom'
import { MapPin, Car, Footprints, Bike, Lock, Lightbulb, ArrowLeft } from 'lucide-react'
import { userById } from '../data'

export default function DistanceTravelPage() {
  const { id } = useParams(), u = userById(id) || userById('rahul')
  const rows = [
    ['dist', MapPin, `${u.km} km away`], ['car', Car, `~${u.drive} min`], ['walk', Footprints, `~${u.walk} min`], ['bike', Bike, `~${u.bike} min`],
  ]
  const details = [[MapPin,'Distance Icon','Shows approximate distance.','#efe7ff','#6d28d9'],[Car,'Driving Time Icon','Shows estimated driving time.','#e2f0ff','#1673ff'],[Footprints,'Walking Time Icon','Shows estimated walking time.','#dcf7ee','#0b8f6f'],[Bike,'Bike Time Icon','Shows estimated bike time.','#efe7ff','#6d28d9'],[Lock,'Privacy Indicator','Clearly indicates approximate location only.','#e2e8ff','#3b3fc0']]
  return (
    <>
      <Link to={'/user/' + u.id} className="back"><ArrowLeft size={18}/> Back to {u.name}'s profile</Link>
      <div className="dist-head"><div><h1>Distance And <span className="grad">Travel Time</span></h1><p className="sub">Show approximate distance and estimated travel time between you and {u.name}.</p><small className="muted">Simple • Clean • Privacy Focused</small></div><span className="script small">Good<br/>Vibes<br/>Only</span></div>
      <div className="dist-grid">
        <section className="card pad"><h3>Component Design</h3>
          {rows.map(([k, I, t]) => <div key={k} className={'dist-pill ' + k}><span><I size={26}/></span><b>{t}</b></div>)}
          <div className="dist-pill priv"><span><Lock size={20}/></span><em>Approximate location only</em></div>
        </section>
        <div className="dist-side">
          <section className="card pad"><h3>Component Details</h3>{details.map(([I, t, d, bg, fg]) => <div className="bullet" key={t}><span style={{ background: bg, color: fg }}><I size={22}/></span><div><b>{t}</b><small>{d}</small></div></div>)}</section>
          <section className="card pad notes"><h3><Lightbulb size={18} color="#6d28d9"/> Notes</h3><ul>
            <li>Always show approximate distance (never exact location).</li><li>Do not display exact address, street name, house number or coordinates.</li>
            <li>Use the same icons and colors from the Dude Maker design system.</li><li>Keep the component compact so it fits well inside user cards and profile pages.</li><li>Ensure it works well on desktop, tablet and mobile.</li></ul></section>
        </div>
      </div>
    </>
  )
}
