import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, MoreVertical, Paperclip, Smile, Send, MessageSquare } from 'lucide-react'
import { useLS, initConvos, userById, now } from '../data'
import Avatar from '../components/Avatar'

const REPLIES = ['Sounds good to me!', 'Haha, love that.', 'Tell me more!', 'That works. See you soon!', 'Nice! Let me check and get back to you.']
export default function ChatPage({ id }) {
  const u = userById(id)
  const [convos, setConvos] = useLS('dm_convos', initConvos)
  const [text, setText] = useState(''), body = useRef()
  const msgs = convos[id] || []
  useEffect(() => { if (body.current) body.current.scrollTop = body.current.scrollHeight }, [msgs.length, id])
  if (!u) return <div className="chat-empty"><MessageSquare size={40} color="#8b8fe0"/><b>Select a conversation</b><small>Pick someone from the list to start chatting.</small></div>
  const add = m => setConvos(c => ({ ...c, [id]: [...(c[id] || []), m] }))
  const send = e => {
    e.preventDefault(); const t = text.trim(); if (!t) return
    add({ me: 1, t, ts: now() }); setText('')
    setTimeout(() => add({ me: 0, t: REPLIES[Math.floor(Math.random() * REPLIES.length)], ts: now() }), 1200)
  }
  return (
    <>
      <div className="chat-head"><Link to="/messages" className="icon-btn back-btn" aria-label="Back to messages"><ArrowLeft size={20}/></Link>
        <Link to={'/user/' + id} className="chat-who"><Avatar u={u} size={44}/><div><b>{u.name}</b><small><i className="dot"/> Online</small></div></Link>
        <Link to={'/user/' + id} className="icon-btn" aria-label="Profile and block options"><MoreVertical size={19}/></Link></div>
      <div className="chat-body" ref={body}>
        {msgs.length > 0 && <span className="day">Today</span>}
        {!msgs.length && <p className="muted center-t">No messages yet. Say hello to {u.name}.</p>}
        {msgs.map((m, i) => <div key={i} className={'msg' + (m.me ? ' me' : '')}>{!m.me && <Avatar u={u} size={32}/>}<div className="bubble">{m.t}<small>{m.ts}</small></div></div>)}
      </div>
      <form className="chat-input" onSubmit={send}>
        <button type="button" className="icon-btn" aria-label="Attach"><Paperclip size={19}/></button>
        <div className="field pillfield"><input placeholder="Type a message..." value={text} onChange={e => setText(e.target.value)}/><Smile size={19} color="#8b8fe0"/></div>
        <button className="send" aria-label="Send message"><Send size={19}/></button>
      </form>
    </>
  )
}
