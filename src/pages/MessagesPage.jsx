import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Search, SquarePen, MessageSquare, UserPlus, Send } from 'lucide-react'
import { useLS, initConvos, userById } from '../data'
import Avatar from '../components/Avatar'
import ChatPage from './ChatPage'

export default function MessagesPage() {
  const { id } = useParams()
  const [convos] = useLS('dm_convos', initConvos)
  const [q, setQ] = useState('')
  const ids = Object.keys(convos).filter(k => userById(k))
  if (!ids.length) return (
    <div className="empty-convo">
      <div className="bubbles"><MessageSquare size={54} fill="#7c5cff" color="#7c5cff"/><Send size={34} color="#5b3df0" className="plane"/></div>
      <h2>No conversations yet</h2><p>Start a conversation with someone nearby and make a new friend!</p>
      <Link to="/nearby" className="btn btn-primary btn-lg"><UserPlus size={18}/> Find People</Link>
    </div>)
  const list = ids.filter(k => userById(k).name.toLowerCase().includes(q.toLowerCase()))
  return (
    <div className={'msg-grid' + (id ? ' has-chat' : '')}>
      <section className="card convo-list">
        <div className="row-between"><h2>Messages</h2><Link to="/nearby" aria-label="New message" className="icon-btn"><SquarePen size={19}/></Link></div>
        <div className="field pillfield"><Search size={17}/><input placeholder="Search conversations..." value={q} onChange={e => setQ(e.target.value)}/></div>
        <div className="convos">{list.map(k => {
          const u = userById(k), m = convos[k], last = m[m.length - 1], unreadCt = m.length && !last.me ? 1 : 0
          return (
            <Link key={k} to={'/messages/' + k} className={'convo' + (k === id ? ' active' : '')}>
              <Avatar u={u} size={46}/><div><b>{u.name}</b><small>{last ? last.t : 'Say hello'}</small></div>
              <div className="cmeta"><small>{last?.ts}</small>{unreadCt > 0 && <em className="badge purple">{unreadCt}</em>}</div>
            </Link>)
        })}</div>
      </section>
      <section className="card chat"><ChatPage id={id}/></section>
    </div>
  )
}
