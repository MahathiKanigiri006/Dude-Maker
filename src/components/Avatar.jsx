import API_BASE_URL from '../api/api'

const HUES = [
  ['#5b8cff', '#8a3ffc'],
  ['#ff7ab8', '#8a3ffc'],
  ['#2fc9a5', '#1673ff'],
  ['#ffb547', '#ff5c8a']
]

export default function Avatar({ u, size = 44, online }) {
  const name = u?.name || u?.displayName || '?'

  const h =
    HUES[
      [...name].reduce((a, c) => a + c.charCodeAt(0), 0) %
        HUES.length
    ]

  const getImageUrl = () => {
    const photo = u?.photo || u?.profileImageUrl || ''

    if (!photo) return ''

    if (photo.startsWith('data:image/')) return photo

    if (photo.startsWith('http://') || photo.startsWith('https://')) {
      return photo
    }

    if (photo.startsWith('/')) {
      const backendBase = API_BASE_URL.replace(/\/api\/?$/, '')
      return `${backendBase}${photo}`
    }

    return photo
  }

  const imageUrl = getImageUrl()

  return (
    <span
      className="avatar"
      style={{
        width: size,
        height: size,
        minWidth: size,
        minHeight: size,
        maxWidth: size,
        maxHeight: size,
        flex: `0 0 ${size}px`,
        display: 'inline-flex',
        position: 'relative',
        overflow: 'visible',
        boxSizing: 'border-box',
        borderRadius: '50%',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: size * 0.42,
        background: imageUrl
          ? '#ffffff'
          : `linear-gradient(135deg, ${h[0]}, ${h[1]})`
      }}
    >
      {imageUrl ? (
        <img
          src={imageUrl}
          alt={name}
          style={{
            width: '100%',
            height: '100%',
            minWidth: 0,
            minHeight: 0,
            maxWidth: '100%',
            maxHeight: '100%',
            objectFit: 'cover',
            objectPosition: 'center',
            borderRadius: '50%',
            display: 'block'
          }}
          onError={(e) => {
            console.error('Avatar image failed:', imageUrl)
            e.currentTarget.style.display = 'none'
          }}
        />
      ) : (
        name[0].toUpperCase()
      )}

      {online && <i className="online" />}
    </span>
  )
}