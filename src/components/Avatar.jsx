const HUES = [[ '#5b8cff','#8a3ffc' ],[ '#ff7ab8','#8a3ffc' ],[ '#2fc9a5','#1673ff' ],[ '#ffb547','#ff5c8a' ]]
export default function Avatar({ u, size = 44, online }) {
  const name = u?.name || '?'
  const h = HUES[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % HUES.length]
  return (
    <span className="avatar" style={{ width: size, height: size, fontSize: size * .42, background: u?.photo ? '#fff' : `linear-gradient(135deg,${h[0]},${h[1]})` }}>
      {u?.photo ? <img src={u.photo} alt={name}/> : name[0].toUpperCase()}
      {online && <i className="online"/>}
    </span>
  )
}
