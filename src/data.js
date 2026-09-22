import { useState, useEffect } from 'react'

export function useLS(key, init) {
  const read = () => { try { const s = localStorage.getItem(key); return s ? JSON.parse(s) : init } catch { return init } }
  const [v, setV] = useState(read)
  useEffect(() => {
    const h = e => { if (e.detail === key) setV(read()) }
    window.addEventListener('dm', h); return () => window.removeEventListener('dm', h)
  }, [key])
  const set = n => {
    const nv = typeof n === 'function' ? n(read()) : n
    localStorage.setItem(key, JSON.stringify(nv)); setV(nv)
    window.dispatchEvent(new CustomEvent('dm', { detail: key }))
  }
  return [v, set]
}

const u = (id, name, age, gender, area, km, drive, walk, bio, interests) =>
  ({ id, name, age, gender, area, km, drive, walk, bike: Math.max(2, Math.round(walk / 2.1)), bio, interests })
export const USERS = [
  u('rahul','Rahul',20,'Male','Madhapur',3.2,8,25,'Coffee, code and cricket. Always up for a good chat.',['Music','Gaming','Sports']),
  u('diya','Diya',19,'Female','Gachibowli',5.6,15,40,'Travel bug with a camera in my bag.',['Travel','Photography','Reading']),
  u('arjun','Arjun',21,'Male','Kondapur',7.8,20,50,'Big dreams, good music and better company!',['Fitness','Food','Movies']),
  u('keerthi','Keerthi',20,'Female','Hitech City',2.1,6,18,'Good vibes, great conversations and new adventures!',['Music','Art','Travel']),
  u('vikram','Vikram',22,'Male','Madhapur',4.4,11,32,'Football, music, travel and looking for good friends.',['Sports','Music','Travel']),
  u('ananya','Ananya',19,'Female','Jubilee Hills',4.9,13,36,'Simply enjoying life and looking for genuine people.',['Reading','Art','Movies']),
  u('sreeja','Sreeja',21,'Female','Kukatpally',6.3,17,45,'Coffee lover. Weekend trekker.',['Travel','Food','Photography']),
  u('ragini','Ragini',20,'Female','Banjara Hills',8.5,24,58,'Books, films and long walks.',['Reading','Movies','Art']),
  u('aarav','Aarav',20,'Male','Miyapur',9.1,26,62,"Hey! I'm Aarav, a college student who loves exploring new places, good conversations and meeting new people. Always up for a fun time!",['Music','Gaming','Photography','Travel','Sports','Movies']),
]
export const userById = id => USERS.find(x => x.id === id)
export const INTERESTS = ['Music','Sports','Gaming','Movies','Art','Reading','Photography','Travel','Fitness','Food']
export const DEFAULT_ME = { name:'Aarav', age:20, gender:'Male', college:'College Student', location:'Madhapur, Hyderabad', about:"Hey! I'm Aarav, a college student who loves exploring new places, good conversations and meeting new people. Always up for a fun time!", interests:['Music','Gaming','Photography','Travel','Sports','Movies'], photo:'' }

export const SEED_BLOCKED = [
  { id:'b1', name:'Vikram Reddy', area:'Madhapur', age:22, when:'Blocked 2 days ago', reason:'Reported as spam' },
  { id:'b2', name:'Keerthi', area:'Hitech City', age:21, when:'Blocked 4 days ago', reason:'Harassment' },
  { id:'b3', name:'Rohit Kumar', area:'Kukatpally', age:23, when:'Blocked 1 week ago', reason:'Inappropriate messages' },
  { id:'b4', name:'Sneha Patel', area:'Jubilee Hills', age:20, when:'Blocked 1 week ago', reason:'Fake profile' },
  { id:'b5', name:'Arjun Nair', area:'Madhapur', age:24, when:'Blocked 2 weeks ago', reason:'Spam' },
]
export const BLOCKED_YOU = [
  { id:'y1', name:'Tarun Rao', area:'Kondapur', age:23, when:'Recently', reason:'Blocked you' },
  { id:'y2', name:'Meghana', area:'Gachibowli', age:21, when:'Last week', reason:'Blocked you' },
]

export const now = () => new Date().toLocaleTimeString([], { hour:'numeric', minute:'2-digit' })
export const initConvos = {
  sreeja:[{me:0,t:'Hey! Are you free today?',ts:'10:12 AM'},{me:1,t:'Hi Sreeja! Yes, I am free.',ts:'10:15 AM'},{me:0,t:'Great! Would you like to grab coffee nearby?',ts:'10:18 AM'},{me:1,t:'That sounds perfect! Where should we go?',ts:'10:20 AM'},{me:0,t:"How about Brew & Bean? It's just 2.5 km away.",ts:'10:22 AM'},{me:1,t:"Perfect! Let's do it.",ts:'10:24 AM'}],
  ragini:[{me:0,t:'Sounds great!',ts:'Yesterday'}],
  keerthi:[{me:0,t:"That's awesome!",ts:'Yesterday'}],
}
export function ensureConvo(id) {
  const c = JSON.parse(localStorage.getItem('dm_convos') || 'null') || initConvos
  if (!c[id]) { c[id] = []; localStorage.setItem('dm_convos', JSON.stringify(c)); window.dispatchEvent(new CustomEvent('dm', { detail:'dm_convos' })) }
}
export const initNotifs = [
  { id:1, type:'msg', u:'rahul', title:'Rahul Sharma', text:'Hey! Nice to meet you. Want to grab coffee sometime?', time:'2 min ago', unread:true },
  { id:2, type:'req', u:'keerthi', title:'Keerthi', text:'sent you a friend request', time:'12 min ago', unread:true, pending:true },
  { id:3, type:'act', u:'vikram', title:'Vikram Reddy', text:'is nearby! (approx. 7.8 km away)', time:'25 min ago', unread:true },
  { id:4, type:'act', icon:'users', title:'New user joined', text:'Sreeja just created her profile.', time:'1 hour ago' },
  { id:5, type:'msg', icon:'msg', title:'Message received', text:'You have 2 new messages.', time:'2 hours ago', to:'/messages' },
  { id:6, type:'act', icon:'heart', title:'Someone liked your profile', text:'Ragini liked your profile.', time:'3 hours ago' },
  { id:7, type:'act', icon:'users2', title:'Friend request accepted', text:'Keerthi accepted your friend request.', time:'5 hours ago' },
  { id:8, type:'act', icon:'pin', title:'New nearby users', text:'5 new people are around your area.', time:'6 hours ago', to:'/nearby' },
  { id:9, type:'act', icon:'star', title:'Profile viewed', text:'Raghav viewed your profile.', time:'7 hours ago' },
  { id:10, type:'act', icon:'bell', title:'System notification', text:'Your profile is 80% complete. Add more details to get better matches.', time:'1 day ago', to:'/profile/edit' },
]
export const initSettings = { visibility:true, location:true, discovery:true, online:true, msgs:true, conns:true, nearby:true, sound:false }
