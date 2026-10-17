
import { useEffect, useState } from 'react'
import API_BASE_URL from '../api/api'

const HUES = [
  ['#5b8cff', '#8a3ffc'],
  ['#ff7ab8', '#8a3ffc'],
  ['#2fc9a5', '#1673ff'],
  ['#ffb547', '#ff5c8a']
]

export default function Avatar({ u, size = 44, online }) {
  const name = u?.name || u?.displayName || '?'
  const photo = u?.photo || u?.profileImageUrl || ''

  const [imageFailed, setImageFailed] = useState(false)

  // Reset the fallback when the user or their photo changes.
  useEffect(() => {
    setImageFailed(false)
  }, [photo])

  const h =
    HUES[
      [...name].reduce((a, c) => a + c.charCodeAt(0), 0) %
        HUES.length
    ]

  let imageUrl = photo

  // Resolve backend-relative image paths.
  if (photo && !photo.startsWith('data:image/')) {
    if (photo.startsWith('/')) {
      const backendBase = API_BASE_URL.replace(/\/api\/?$/, '')
      imageUrl = `${backendBase}${photo}`
    }
  }

  const showImage = Boolean(imageUrl) && !imageFailed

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
        fontWeight: 600,
        color: '#fff',
        background: `linear-gradient(135deg, ${h[0]}, ${h[1]})`
      }}
    >
      {showImage ? (
        <img
          src={imageUrl}
          alt={name}
          onError={() => {
            console.error('Avatar image failed:', imageUrl)
            setImageFailed(true)
          }}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center',
            borderRadius: '50%',
            display: 'block'
          }}
        />
      ) : (
        name.charAt(0).toUpperCase()
      )}

      {online && <i className="online" />}
    </span>
  )
}
