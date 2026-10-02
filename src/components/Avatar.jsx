import API_BASE_URL from '../api/api'

const HUES = [
  ['#5b8cff', '#8a3ffc'],
  ['#ff7ab8', '#8a3ffc'],
  ['#2fc9a5', '#1673ff'],
  ['#ffb547', '#ff5c8a']
]

export default function Avatar({ u, size = 44, online }) {

  const name =
    u?.name ||
    u?.displayName ||
    '?'

  const h =
    HUES[
      [...name].reduce(
        (a, c) => a + c.charCodeAt(0),
        0
      ) % HUES.length
    ]

  // ==========================================================
  // GET PROFILE IMAGE URL
  // ==========================================================

  const getImageUrl = () => {

    const photo =
      u?.photo ||
      u?.profileImageUrl ||
      ''

    if (!photo) {
      return ''
    }

    // --------------------------------------------------------
    // Base64 image
    // --------------------------------------------------------

    if (
      photo.startsWith('data:image/')
    ) {
      return photo
    }

    // --------------------------------------------------------
    // Full URL
    // --------------------------------------------------------

    if (
      photo.startsWith('http://') ||
      photo.startsWith('https://')
    ) {
      return photo
    }

    // --------------------------------------------------------
    // Backend relative URL
    //
    // API_BASE_URL = http://localhost:8080/api
    //
    // photo = /uploads/profile/abc.jpg
    //
    // Result:
    // http://localhost:8080/uploads/profile/abc.jpg
    // --------------------------------------------------------

    if (photo.startsWith('/')) {

      const backendBase =
        API_BASE_URL.replace(
          /\/api\/?$/,
          ''
        )

      return `${backendBase}${photo}`
    }

    return photo
  }


  const imageUrl =
    getImageUrl()


  return (

    <span
      className="avatar"
      style={{
        width: size,
        height: size,
        fontSize: size * 0.42,
        background: imageUrl
          ? '#fff'
          : `linear-gradient(135deg,${h[0]},${h[1]})`
      }}
    >

      {imageUrl ? (

        <img
          src={imageUrl}
          alt={name}
          onError={(e) => {

            console.error(
              'Avatar image failed:',
              imageUrl
            )

            e.currentTarget.style.display =
              'none'
          }}
        />

      ) : (

        name[0].toUpperCase()

      )}

      {online && (
        <i className="online" />
      )}

    </span>
  )
}