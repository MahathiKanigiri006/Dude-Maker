import { useEffect, useState } from 'react'
import {
  useLocation,
  useNavigate,
  useSearchParams
} from 'react-router-dom'
import { Search } from 'lucide-react'

export default function TopSearchBar() {
  const nav = useNavigate()
  const { pathname } = useLocation()
  const [searchParams, setSearchParams] = useSearchParams()

  const onNearby = pathname === '/nearby'
  const urlQuery = searchParams.get('q') || ''

  const [q, setQ] = useState(urlQuery)

  useEffect(() => {
    setQ(urlQuery)
  }, [urlQuery, pathname])

  const handleChange = event => {
    const value = event.target.value
    setQ(value)

    // Filter immediately when on Nearby Users.
    if (onNearby) {
      setSearchParams(
        previous => {
          const next = new URLSearchParams(previous)

          if (value.trim()) {
            next.set('q', value)
          } else {
            next.delete('q')
          }

          return next
        },
        { replace: true }
      )
    }
  }

  const handleSubmit = event => {
    event.preventDefault()

    const query = q.trim()

    if (onNearby) {
      setSearchParams(
        previous => {
          const next = new URLSearchParams(previous)

          if (query) {
            next.set('q', query)
          } else {
            next.delete('q')
          }

          return next
        },
        { replace: true }
      )
    } else {
      nav(
        query
          ? `/nearby?q=${encodeURIComponent(query)}`
          : '/nearby'
      )
    }
  }

  return (
    <form
      className="search"
      role="search"
      onSubmit={handleSubmit}
    >
      <Search size={18} />

      <input
        type="search"
        value={q}
        onChange={handleChange}
        aria-label="Search people, interests, places"
        placeholder="Search people, interests, places..."
      />
    </form>
  )
}