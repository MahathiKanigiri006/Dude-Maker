import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bell, Check, ChevronRight, Users, MessageSquare, Heart, MapPin, Star, UserPlus, Eye } from 'lucide-react'
import { useLS, initNotifs, userById } from '../data'
import Avatar from '../components/Avatar'

const IC = { users:[Users,'#dcf7ee','#0fa37f'], msg:[MessageSquare,'#ece7ff','#6d28d9'], heart:[Heart,'#ffe4f6','#e11fb4'], users2:[Users,'#e2f0ff','#1673ff'], pin:[MapPin,'#efe7ff','#6d28d9'], star:[Star,'#fff4cc','#f5a300'], bell:[Bell,'#ece7ff','#6d28d9'] }
const TABS = [['all', 'All'], ['msg', 'Messages'], ['req', 'Friend Requests'], ['act', 'Activity']]

export default function NotificationsPage() {
  const nav = useNavigate()
  const [items, setItems] = useLS('dm_notifs', initNotifs)
  const [tab, setTab] = useState('all')
  const cnt = t => items.filter(n => n.unread && (t === 'all' || n.type === t)).length
  const upd = (id, patch) => setItems(l => l.map(n => n.id === id ? { ...n, ...patch } : n))
  const open = n => { upd(n.id, { unread: false }); if (n.to) nav(n.to); else if (n.u && n.type !== 'req') nav(n.type === 'msg' ? '/messages/' + n.u : '/user/' + n.u) }
  const list = items.filter(n => tab === 'all' || n.type === tab)
  return (
    <div className="notif-grid">
      <section className="card pad">
        <div className="notif-head"><span className="ic-xl"><Bell size={32} fill="#6d28d9" color="#6d28d9"/></span><div><h1>Notifications</h1><p className="sub">Stay updated with your connections, messages and activity.</p></div>
          <button className="btn btn-outline" onClick={() => setItems(l => l.map(n => ({ ...n, unread: false })))}><Check size={16}/> Mark all as read</button></div>
        <div className="tabs4">{TABS.map(([k, l]) => <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}{cnt(k) > 0 && <em className="badge">{cnt(k)}</em>}</button>)}</div>
        <div className="nlist">
          {list.map(n => {
            const u = n.u && userById(n.u), [I, bg, fg] = IC[n.icon] || IC.bell
            const B = n.type === 'req' ? UserPlus : n.type === 'msg' ? MessageSquare : Eye
            return (
              <div key={n.id} className={'nitem' + (u ? ' rich' : '') + (n.unread ? ' unread' : '')}>
                <button className="nmain" onClick={() => open(n)}>
                  {u ? <span className="nav-av"><Avatar u={u} size={56}/><i className={'nbadge ' + n.type}><B size={11}/></i></span> : <span className="nic" style={{ background: bg, color: fg }}><I size={22}/></span>}
                  <div><b>{n.title}</b><small>{n.text}</small></div>
                  <span className="ntime">{n.time}{n.unread && <i className="udot"/>}</span><ChevronRight size={17} color="#6b76a8"/>
                </button>
                {n.pending && <div className="nactions"><button className="btn btn-primary sm" onClick={() => upd(n.id, { pending: false, unread: false, text: 'is now your friend' })}>Accept</button><button className="btn btn-outline sm" onClick={() => upd(n.id, { pending: false, unread: false, text: 'request declined' })}>Decline</button></div>}
              </div>)
          })}
          {!list.length && <p className="muted center-t">You're all caught up.</p>}
        </div>
      </section>
      <aside className="notif-side"><div className="bell-art"><Bell size={72} fill="#b9a5ff" color="#7c5cff"/><em>{cnt('all')}</em></div><span className="script">Stay<br/>Connected</span><p>New people, new conversations, new possibilities.</p></aside>
    </div>
  )
}
