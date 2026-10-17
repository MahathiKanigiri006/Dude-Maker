import { useRef, useState , useEffect} from 'react'
import { useNavigate } from 'react-router-dom'
import {
  User,
  Camera,
  Calendar,
  GraduationCap,
  MapPin,
  FileText,
  Heart,
  Plus,
  Eye,
  Check,
  Lightbulb,
  BadgeCheck,
  Mars,
  Venus
} from 'lucide-react'
import { useLS, DEFAULT_ME, INTERESTS } from '../data'
import Avatar from '../components/Avatar'
import { Pill } from '../components/Bits'
import API_BASE_URL from '../api/api'
async function getCoordinates(location) {
  const searchLocation = `${location.trim()}, India`
  const url =
    `https://nominatim.openstreetmap.org/search` +
    `?format=jsonv2` +
    `&limit=1` +
    `&countrycodes=in` +
    `&addressdetails=1` +
    `&q=${encodeURIComponent(searchLocation)}`
  const response = await fetch(url, {
    method: 'GET',
    cache: 'no-store',
    headers: {
      Accept: 'application/json'
    }
  })
  if (!response.ok) {
    throw new Error('Unable to find location.')
  }
  const results = await response.json()
  if (!results.length) {
    throw new Error(
      `Location "${location}" not found. Please enter a valid Indian city or location.`
    )
  }
  const latitude = Number(results[0].lat)
  const longitude = Number(results[0].lon)
  if (
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude)
  ) {
    throw new Error(
      `Invalid coordinates received for "${location}".`
    )
  }
  console.log(`Location: ${location}`)
  console.log(`Coordinates: ${latitude}, ${longitude}`)
  console.log(`Matched place: ${results[0].display_name}`)
  return {
    latitude,
    longitude
  }
}
function calculateAge(dateOfBirth) {
  if (!dateOfBirth) return ''

  const birthDate = new Date(`${dateOfBirth}T00:00:00`)
  if (Number.isNaN(birthDate.getTime())) return ''

  const today = new Date()
  let age = today.getFullYear() - birthDate.getFullYear()
  const monthDifference = today.getMonth() - birthDate.getMonth()

  if (
    monthDifference < 0 ||
    (monthDifference === 0 && today.getDate() < birthDate.getDate())
  ) {
    age -= 1
  }

  return age < 0 ? '' : age
}

export default function EditProfilePage() {
  const nav = useNavigate()
  const file = useRef()
  const coverFile = useRef()
  const [dob, setDob] = useState('')
  const [me, setMe] = useLS('dm_me', DEFAULT_ME)
  const [f, setF] = useState({
    ...me,
    college: me.college || '',
    interests: me.interests || []
  })
  const [saving, setSaving] = useState(false)
  const [showSuccessPopup, setShowSuccessPopup] = useState(false)
  useEffect(() => {
    const userId = localStorage.getItem('dm_user_id')
    const token = localStorage.getItem('dm_token')

    if (!userId || !token) return

    let cancelled = false

    const loadProfile = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/profiles/${userId}`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        })

        if (!response.ok) {
          throw new Error('Could not load profile.')
        }

        const data = await response.json()
        let loadedInterests = data.interests

        if (typeof loadedInterests === 'string') {
          try {
            loadedInterests = JSON.parse(loadedInterests)
          } catch {
            loadedInterests = []
          }
        }

        if (!Array.isArray(loadedInterests)) {
          loadedInterests = []
        }

        if (cancelled) return

        const loadedDob = data.dob || ''
        setDob(loadedDob)
        setF(previous => ({
          ...previous,
          name: data.displayName || previous.name,
          age: data.age ?? calculateAge(loadedDob) ?? previous.age,
          gender: data.gender || previous.gender,
          college: data.college || '',
          location: data.locationText || previous.location,
          about: data.aboutMe || '',
          interests: data.interests == null ? (previous.interests || []) : loadedInterests,
          photo:
            data.profileImageUrl ||
            previous.profileImageUrl ||
            '',
          coverImageUrl: data.coverImageUrl || previous.coverImageUrl || ''
        }))

        setMe(previous => ({
          ...previous,
          id: userId,
          userId,
          dob: loadedDob,
          age: data.age ?? calculateAge(loadedDob) ?? previous.age,
          name: data.displayName || previous.name,
          gender: data.gender || previous.gender,
          college: data.college || '',
          location: data.locationText || previous.location,
          about: data.aboutMe || '',
          interests: data.interests == null ? (previous.interests || []) : loadedInterests,
          profileImageUrl: data.profileImageUrl || previous.profileImageUrl || '',
          coverImageUrl: data.coverImageUrl || previous.coverImageUrl || ''
        }))
      } catch (error) {
        console.error('Failed to load profile:', error)
      }
    }

    loadProfile()

    return () => {
      cancelled = true
    }
  }, [])
  // FORM INPUT
  const set = k => e =>
    setF({
      ...f,
      [k]: e.target.value
    })
  // SELECT PROFILE PHOTO
  const photo = e => {
    const x = e.target.files[0]
    if (!x) return
    if (
      !/^image\/(jpeg|png|webp)$/.test(x.type) ||
      x.size > 15 * 1024 * 1024
    ) {
      alert('Use a JPG, PNG, or WebP image up to 15MB.')
      e.target.value = ''
      return
    }
    const r = new FileReader()
    r.onload = () => {
      setF(p => ({
        ...p,
        photo: r.result
      }))
    }
    r.readAsDataURL(x)
  }
  
  // SELECT COVER PHOTO
  
const coverPhoto = e => {
  const image = e.target.files?.[0]
  if (!image) return

  if (
    !/^image\/(jpeg|png|webp)$/.test(image.type) ||
    image.size > 15 * 1024 * 1024
  ) {
    alert('Use a JPG, PNG, or WebP image up to 15MB.')
    e.target.value = ''
    return
  }

  const reader = new FileReader()

  reader.onload = () => {
    setF(previous => ({
      ...previous,
      coverImageUrl: reader.result
    }))
  }

  reader.readAsDataURL(image)
}


  // SAVE PROFILE
  const save = async () => {
    if (!f.name || !f.name.trim()) {
      alert('Name is required.')
      return
    }
    const userId = localStorage.getItem('dm_user_id')
    const token = localStorage.getItem('dm_token')
    if (!userId || !token) {
      alert('Please login again.')
      nav('/login')
      return
    }
    if (!dob) {
      alert('Date of birth is required.')
      return
    }

    const age = calculateAge(dob)

    if (age === '' || age < 13 || age > 100) {
      alert('Please enter a valid date of birth. You must be at least 13 years old.')
      return
    }
    setSaving(true)
    try {
      // GET COORDINATES FOR NEW LOCATION
      const location = f.location?.trim()
      if (!location) {
        throw new Error('Location is required.')
      }
      const coordinates = await getCoordinates(location)
      console.log('--------------------------------')
      console.log('PROFILE LOCATION UPDATE')
      console.log('User ID:', userId)
      console.log('Location:', location)
      console.log('Latitude:', coordinates.latitude)
      console.log('Longitude:', coordinates.longitude)
      console.log('--------------------------------')
      // 1. UPDATE PROFILE INFORMATION
      const response = await fetch(
        `${API_BASE_URL}/profiles/${userId}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            displayName: f.name.trim(),
            dob,
            age,
            gender: f.gender || '',
            college: f.college || '',
            locationText: location,
            latitude: coordinates.latitude,
            longitude: coordinates.longitude,
            aboutMe: f.about || '',
            interests: JSON.stringify(f.interests || []),
            profileImageUrl: me.profileImageUrl || '',
            coverImageUrl: me.coverImageUrl || ''
          })
        }
      )
      const responseText = await response.text()
      let data = {}
      if (responseText) {
        try {
          data = JSON.parse(responseText)
        } catch {
          console.error(
            'Backend returned non-JSON:',
            responseText
          )
        }
      }
      if (!response.ok) {
        throw new Error(
          data.message ||
          responseText ||
          `Profile update failed (${response.status})`
        )
      }
      // 2. UPLOAD NEW PROFILE IMAGE
      let uploadedImageUrl =
        data.profileImageUrl ||
        me.profileImageUrl ||
        ''
      // Only upload when a new Base64 image was selected.
      if (
        f.photo &&
        f.photo.startsWith('data:image/')
      ) {
        const imageResponse = await fetch(f.photo)
        const blob = await imageResponse.blob()
        const extension =
          blob.type === 'image/png'
            ? 'png'
            : blob.type === 'image/webp'
              ? 'webp'
              : 'jpg'
        const imageFile = new File(
          [blob],
          `profile.${extension}`,
          { type: blob.type }
        )
        const formData = new FormData()
        formData.append('image', imageFile)
        const uploadResponse = await fetch(
          `${API_BASE_URL}/profiles/${userId}/image`,
          {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${token}`
            },
            body: formData
          }
        )
        const uploadText = await uploadResponse.text()
        if (!uploadResponse.ok) {
          throw new Error(
            uploadText || 'Profile image upload failed.'
          )
        }
        // The upload endpoint returns the new backend image URL.
        uploadedImageUrl = uploadText
        console.log(
          'Profile image uploaded:',
          uploadedImageUrl
        )
      }

      // 3. UPLOAD NEW COVER IMAGE
      let uploadedCoverUrl =
        data.coverImageUrl || me.coverImageUrl || ''

      if (
        f.coverImageUrl &&
        f.coverImageUrl.startsWith('data:image/')
      ) {
        const coverResponse = await fetch(f.coverImageUrl)
        const coverBlob = await coverResponse.blob()

        const extension =
          coverBlob.type === 'image/png'
            ? 'png'
            : coverBlob.type === 'image/webp'
              ? 'webp'
              : 'jpg'

        const coverFileToUpload = new File(
          [coverBlob],
          `cover.${extension}`,
          { type: coverBlob.type }
        )

        const formData = new FormData()
        formData.append('image', coverFileToUpload)

        const uploadResponse = await fetch(
          `${API_BASE_URL}/profiles/${userId}/cover-image`,
          {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${token}`
            },
            body: formData
          }
        )

        const uploadText = await uploadResponse.text()

        if (!uploadResponse.ok) {
          throw new Error(
            uploadText || 'Cover image upload failed.'
          )
        }

        uploadedCoverUrl = uploadText
      }

      // 3. CONVERT INTERESTS
      let interests = []
      try {
        if (data.interests) {
          if (typeof data.interests === 'string') {
            interests = JSON.parse(data.interests)
          } else {
            interests = data.interests
          }
        }
      } catch {
        interests = f.interests || []
      }
      // 4. UPDATE LOCAL STORAGE
      setMe({
        ...me,
        id: userId,
        userId,
        name: data.displayName || f.name.trim(),
        dob: data.dob || dob,
        age: data.age ?? age,
        gender: data.gender || f.gender,
        college: data.college || '',
        location: data.locationText || location,
        about: data.aboutMe || '',
        interests,
        profileImageUrl: uploadedImageUrl,
        coverImageUrl: uploadedCoverUrl,
        photo: uploadedImageUrl || '',
        latitude: coordinates.latitude,
        longitude: coordinates.longitude
      })
      // 5. SHOW SUCCESS POPUP
      setShowSuccessPopup(true)
    } catch (error) {
      console.error('Profile update error:', error)
      alert(
        error.message ||
        'Failed to update profile.'
      )
    } finally {
      setSaving(false)
    }
  }
  // GENDER ICON
  const G = f.gender === 'Female' ? Venus : Mars
  // AVAILABLE INTERESTS
  const avail = INTERESTS.filter(
    i => !f.interests.includes(i)
  )
  // UI
  return (
    <div className="edit-grid">
      <section className="card pad">
        <div className="edit-head">
          <div className="ic-h">
            <User
              size={30}
              fill="#1673ff"
              color="#1673ff"
            />
            <div>
              <h1>
                Edit{' '}
                <span className="grad">Profile</span>
              </h1>
              <small className="muted">
                Update your information to keep your profile fresh and attractive!
              </small>
            </div>
          </div>
          <div className="btns">
            <button
              className="btn btn-plain"
              onClick={() => nav('/profile')}
              disabled={saving}
            >
              Cancel
            </button>
            <button
              className="btn btn-primary"
              onClick={save}
              disabled={saving}
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>
        {/* PHOTOS */}
        <div className="edit-photos">
          <div>
            <label>Profile Photo</label>
            <div
              className="ep"
              onClick={() => file.current.click()}
            >
              <Avatar u={f} size={120} />
              <span className="cam">
                <Camera size={16} />
              </span>
            </div>
            <input
              ref={file}
              type="file"
              accept="image/jpeg,image/png"
              hidden
              onChange={photo}
            />
            <small className="muted center-t">
              Click to change your profile photo
            </small>
          </div>
          
          <div>
            <label>Cover Photo</label>

            <div
              className="cover-edit"
              onClick={() => coverFile.current?.click()}
             style={{
              cursor: 'pointer',
              background: 'linear-gradient(135deg, #5b8cff, #8a3ffc)',
              backgroundImage: (f.coverImageUrl || me.coverImageUrl)
                ? `url("${f.coverImageUrl || me.coverImageUrl}")`
                : 'linear-gradient(135deg, #5b8cff, #8a3ffc)',
              backgroundSize: 'cover',
              backgroundPosition: 'center'
            }}
            >
              <span className="btn-cover">
                <Camera size={14} />
                Change Cover
              </span>
            </div>

            <input
              ref={coverFile}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              hidden
              onChange={coverPhoto}
            />

            <small className="muted center-t">
              Click to change your cover photo
            </small>
          </div>

        </div>
        {/* BASIC DETAILS */}
        <div className="form3">
          <div>
            <label>Full Name</label>
            <div className="field">
              <User size={17} />
              <input
                value={f.name || ''}
                onChange={set('name')}
              />
            </div>
          </div>
          <div>
            <label>Date of Birth</label>
            <div className="field">
              <Calendar size={17} />
              <input
                type="date"
                value={dob}
                max={(() => { const today = new Date(); return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}` })()}
                onChange={event => {
                  const value = event.target.value
                  setDob(value)
                  setF(previous => ({
                    ...previous,
                    age: calculateAge(value)
                  }))
                }}
                required
              />
            </div>
          </div>
          <div>
            <label>Age</label>
            <div className="field">
              <Calendar size={17} />
              <input
                type="number"
                value={calculateAge(dob)}
                readOnly
              />
            </div>
            <small className="muted">
              Age updates automatically from your date of birth.
            </small>
          </div>
          <div>
            <label>Gender</label>
            <div className="field">
              <G size={17} />
              <select
                value={f.gender || ''}
                onChange={set('gender')}
              >
                {[
                  'Male',
                  'Female',
                  'Other',
                  'Prefer not to say'
                ].map(g => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
        {/* COLLEGE + LOCATION */}
        <div className="form2">
          <div>
            <label>College / Education</label>
            <div className="field">
              <GraduationCap size={17} />
              <input
                value={f.college || ''}
                onChange={set('college')}
              />
            </div>
          </div>
          <div>
            <label>Location</label>
            <div className="field">
              <MapPin size={17} />
              <input
                value={f.location || ''}
                onChange={set('location')}
              />
            </div>
          </div>
        </div>
        {/* ABOUT */}
        <label>About Me</label>
        <div className="field area sm">
          <FileText size={17} />
          <textarea
            maxLength={300}
            value={f.about || ''}
            onChange={set('about')}
          />
        </div>
        <small className="count">
          {(f.about || '').length}/300
        </small>
                {/* INTERESTS */}
        <label className="ic-h">
          <Heart
            size={16}
            fill="#1673ff"
            color="#1673ff"
          />
          Interests
        </label>
        <div className="pills">
          {(f.interests || []).map((i, k) => (
            <Pill
              key={i}
              name={i}
              i={k}
              onRemove={() =>
                setF({
                  ...f,
                  interests: f.interests.filter(
                    x => x !== i
                  )
                })
              }
            />
          ))}
          {avail.length > 0 && (
            <label className="add-int">
              <Plus size={16} />
              <select
                value=""
                onChange={e =>
                  e.target.value &&
                  setF({
                    ...f,
                    interests: [
                      ...f.interests,
                      e.target.value
                    ]
                  })
                }
              >
                <option value="">Add Interest</option>
                {avail.map(i => (
                  <option key={i} value={i}>
                    {i}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>
      </section>
      {/* RIGHT SIDE */}
      <aside className="pcol">
        <section className="card pad prev">
          <h3 className="ic-h">
            <Eye
              size={18}
              color="#1673ff"
            />
            Profile Preview
          </h3>
          <div
            className="cover mini"
            style={{
              backgroundImage: `url("${f.coverImageUrl || me.coverImageUrl || ''}")`,
              backgroundSize: 'cover',
              backgroundPosition: 'center'
            }}
          />
          <div className="prev-body">
            <div className="prev-av">
              <Avatar
                u={f}
                size={84}
                online
              />
              <b>
                {f.name}
                <BadgeCheck
                  size={17}
                  fill="#1673ff"
                  color="#fff"
                />
                , {calculateAge(dob) === '' ? (f.age ?? '') : calculateAge(dob)}
              </b>
            </div>
            <div className="meta col">
              <span>
                <G size={14} />
                {f.gender}
              </span>
              <span>
                <GraduationCap size={14} />
                {f.college || '—'}
              </span>
              <span>
                <MapPin size={14} />
                {f.location || '—'}
              </span>
            </div>
            <p className="body">
              {f.about}
            </p>
            <div className="pills">
              {(f.interests || []).map((i, k) => (
                <Pill
                  key={i}
                  name={i}
                  i={k}
                />
              ))}
            </div>
          </div>
        </section>
        <section className="card pad">
          <h3 className="ic-h">
            <Lightbulb
              size={18}
              fill="#1673ff"
              color="#1673ff"
            />
            Quick Tips
          </h3>
          <ul className="tips">
            {[
              'Use a clear and real photo',
              'Add your interests to match better',
              'Write a short and genuine about section',
              'Keep your information up to date'
            ].map(t => (
              <li key={t}>
                <Check size={13} />
                {t}
              </li>
            ))}
          </ul>
        </section>
      </aside>
      {/* SUCCESS POPUP */}
      {showSuccessPopup && (
        <div
          className="profile-success-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="profile-success-title"
        >
          <div className="profile-success-popup">
            <div className="profile-success-icon">
              ✓
            </div>
            <h2 id="profile-success-title">
              Profile edited successfully!
            </h2>
            <p>
              Your profile details have been updated.
            </p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => nav('/profile')}
            >
              View Profile
            </button>
          </div>
        </div>
      )}
    </div>
  )
}