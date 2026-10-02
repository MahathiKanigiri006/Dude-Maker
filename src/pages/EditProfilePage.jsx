import { useRef, useState } from 'react'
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
            'Accept': 'application/json'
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

    console.log(
        `Location: ${location}`
    )

    console.log(
        `Coordinates: ${latitude}, ${longitude}`
    )

    console.log(
        `Matched place: ${results[0].display_name}`
    )

    return {
        latitude,
        longitude
    }
}
export default function EditProfilePage() {

  const nav = useNavigate()
  const file = useRef()

  const [me, setMe] =
    useLS('dm_me', DEFAULT_ME)

  const [f, setF] = useState({
    ...me,
    college: me.college || '',
    interests: me.interests || []
  })

  const [saving, setSaving] =
    useState(false)


  // ==========================================================
  // FORM INPUT
  // ==========================================================

  const set = k => e =>
    setF({
      ...f,
      [k]: e.target.value
    })


  // ==========================================================
  // SELECT PROFILE PHOTO
  // ==========================================================

  const photo = e => {

    const x = e.target.files[0]

    if (!x) return

    if (
      !/^image\/(jpeg|png)$/.test(x.type) ||
      x.size > 5 * 1024 * 1024
    ) {

      alert(
        'Use a JPG or PNG under 5MB.'
      )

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


  // ==========================================================
  // SAVE PROFILE
  // ==========================================================

const save = async () => {

  if (!f.name || !f.name.trim()) {

    alert(
      'Name is required.'
    )

    return
  }


  const userId =
    localStorage.getItem('dm_user_id')

  const token =
    localStorage.getItem('dm_token')


  if (!userId || !token) {

    alert(
      'Please login again.'
    )

    nav('/login')

    return
  }


  const age = Math.min(
    99,
    Math.max(
      18,
      +f.age || 18
    )
  )


  setSaving(true)

  try {

    // ======================================================
    // GET COORDINATES FOR NEW LOCATION
    // ======================================================

    const location =
      f.location?.trim()


    if (!location) {

      throw new Error(
        'Location is required.'
      )

    }


    // Get fresh coordinates for the entered location
    const coordinates =
      await getCoordinates(location)


    console.log('--------------------------------')
    console.log('PROFILE LOCATION UPDATE')
    console.log('User ID:', userId)
    console.log('Location:', location)
    console.log('Latitude:', coordinates.latitude)
    console.log('Longitude:', coordinates.longitude)
    console.log('--------------------------------')


    // ======================================================
    // 1. UPDATE PROFILE INFORMATION
    // ======================================================

    const response =
      await fetch(
        `${API_BASE_URL}/profiles/${userId}`,
        {
          method: 'PUT',

          headers: {
            'Content-Type':
              'application/json',

            'Authorization':
              `Bearer ${token}`
          },

          body: JSON.stringify({

            displayName:
              f.name.trim(),

            age:
              age,

            gender:
              f.gender || '',

            college:
              f.college || '',

            // IMPORTANT:
            // Use the trimmed location
            locationText:
              location,

            // IMPORTANT:
            // Send freshly geocoded coordinates
            latitude:
              coordinates.latitude,

            longitude:
              coordinates.longitude,

            aboutMe:
              f.about || '',

            interests:
              JSON.stringify(
                f.interests || []
              ),

            profileImageUrl:
              me.profileImageUrl || '',

            coverImageUrl:
              me.coverImageUrl || ''

          })
        }
      )


    const responseText =
      await response.text()


    let data = {}


    if (responseText) {

      try {

        data =
          JSON.parse(
            responseText
          )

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


    // ======================================================
    // 2. UPLOAD NEW PROFILE IMAGE
    // ======================================================

    let uploadedImageUrl =
      data.profileImageUrl ||
      me.profileImageUrl ||
      ''


    /*
     * Only upload when a NEW Base64 image was selected.
     */

    if (
      f.photo &&
      f.photo.startsWith('data:image/')
    ) {

      const imageResponse =
        await fetch(f.photo)


      const blob =
        await imageResponse.blob()


      const extension =
        blob.type === 'image/png'
          ? 'png'
          : 'jpg'


      const imageFile =
        new File(
          [blob],
          `profile.${extension}`,
          {
            type: blob.type
          }
        )


      const formData =
        new FormData()


      formData.append(
        'image',
        imageFile
      )


      const uploadResponse =
        await fetch(
          `${API_BASE_URL}/profiles/${userId}/image`,
          {
            method: 'POST',

            headers: {
              Authorization:
                `Bearer ${token}`
            },

            body: formData
          }
        )


      const uploadText =
        await uploadResponse.text()


      if (!uploadResponse.ok) {

        throw new Error(
          uploadText ||
          'Profile image upload failed.'
        )

      }


      /*
       * The image upload endpoint returns
       * the new backend image URL.
       */

      uploadedImageUrl =
        uploadText


      console.log(
        'Profile image uploaded:',
        uploadedImageUrl
      )

    }


    // ======================================================
    // 3. CONVERT INTERESTS
    // ======================================================

    let interests = []


    try {

      if (data.interests) {

        if (
          typeof data.interests ===
          'string'
        ) {

          interests =
            JSON.parse(
              data.interests
            )

        } else {

          interests =
            data.interests

        }

      }

    } catch {

      interests =
        f.interests || []

    }


    // ======================================================
    // 4. UPDATE LOCAL STORAGE
    // ======================================================

    setMe({

      ...me,

      id:
        userId,

      userId:
        userId,

      name:
        data.displayName ||
        f.name.trim(),

      age:
        data.age ||
        age,

      gender:
        data.gender ||
        f.gender,

      college:
        data.college ||
        '',

      location:
        data.locationText ||
        location,

      about:
        data.aboutMe ||
        '',

      interests:
        interests,

      profileImageUrl:
        uploadedImageUrl,

      coverImageUrl:
        data.coverImageUrl ||
        '',

      photo:
        f.photo &&
        f.photo.startsWith('data:image/')
          ? f.photo
          : (
              uploadedImageUrl ||
              me.photo ||
              ''
            ),

      // IMPORTANT:
      // Store the NEW coordinates locally
      latitude:
        coordinates.latitude,

      longitude:
        coordinates.longitude

    })


    // ======================================================
    // 5. SUCCESS
    // ======================================================

    alert(
      'Profile updated successfully!'
    )


    nav('/profile')


  } catch (error) {

    console.error(
      'Profile update error:',
      error
    )

    alert(
      error.message ||
      'Failed to update profile.'
    )

  } finally {

    setSaving(false)

  }

}


  // ==========================================================
  // GENDER ICON
  // ==========================================================

  const G =
    f.gender === 'Female'
      ? Venus
      : Mars


  // ==========================================================
  // AVAILABLE INTERESTS
  // ==========================================================

  const avail =
    INTERESTS.filter(
      i =>
        !f.interests.includes(i)
    )


  // ==========================================================
  // UI
  // ==========================================================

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

                <span className="grad">
                  Profile
                </span>

              </h1>

              <small className="muted">
                Update your information to keep your profile fresh and attractive!
              </small>

            </div>

          </div>


          <div className="btns">

            <button
              className="btn btn-plain"
              onClick={() =>
                nav('/profile')
              }
              disabled={saving}
            >
              Cancel
            </button>


            <button
              className="btn btn-primary"
              onClick={save}
              disabled={saving}
            >

              {saving
                ? 'Saving...'
                : 'Save Changes'}

            </button>

          </div>

        </div>


        {/* ==================================================
            PHOTOS
            ================================================== */}

        <div className="edit-photos">

          <div>

            <label>
              Profile Photo
            </label>


            <div
              className="ep"
              onClick={() =>
                file.current.click()
              }
            >

              <Avatar
                u={f}
                size={120}
              />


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

            <label>
              Cover Photo
            </label>


            <div className="cover-edit">

              <span className="btn-cover">

                <Camera size={14} />

                Change Cover

              </span>

            </div>


            <small className="muted center-t">

              Click to change your cover photo

            </small>

          </div>

        </div>


        {/* ==================================================
            BASIC DETAILS
            ================================================== */}

        <div className="form3">

          <div>

            <label>
              Full Name
            </label>

            <div className="field">

              <User size={17} />

              <input
                value={f.name || ''}
                onChange={set('name')}
              />

            </div>

          </div>


          <div>

            <label>
              Age
            </label>

            <div className="field">

              <Calendar size={17} />

              <input
                type="number"
                min="18"
                max="99"
                value={f.age || ''}
                onChange={set('age')}
              />

            </div>

          </div>


          <div>

            <label>
              Gender
            </label>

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

                  <option
                    key={g}
                    value={g}
                  >
                    {g}
                  </option>

                ))}

              </select>

            </div>

          </div>

        </div>


        {/* ==================================================
            COLLEGE + LOCATION
            ================================================== */}

        <div className="form2">

          <div>

            <label>
              College / Education
            </label>

            <div className="field">

              <GraduationCap size={17} />

              <input
                value={f.college || ''}
                onChange={set('college')}
              />

            </div>

          </div>


          <div>

            <label>
              Location
            </label>

            <div className="field">

              <MapPin size={17} />

              <input
                value={f.location || ''}
                onChange={set('location')}
              />

            </div>

          </div>

        </div>


        {/* ==================================================
            ABOUT
            ================================================== */}

        <label>
          About Me
        </label>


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


        {/* ==================================================
            INTERESTS
            ================================================== */}

        <label className="ic-h">

          <Heart
            size={16}
            fill="#1673ff"
            color="#1673ff"
          />

          Interests

        </label>


        <div className="pills">

          {(f.interests || []).map(
            (i, k) => (

              <Pill
                key={i}
                name={i}
                i={k}
                onRemove={() =>
                  setF({
                    ...f,
                    interests:
                      f.interests.filter(
                        x => x !== i
                      )
                  })
                }
              />

            )
          )}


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

                <option value="">
                  Add Interest
                </option>


                {avail.map(i => (

                  <option
                    key={i}
                    value={i}
                  >
                    {i}
                  </option>

                ))}

              </select>

            </label>

          )}

        </div>

      </section>


      {/* ====================================================
          RIGHT SIDE
          ==================================================== */}

      <aside className="pcol">

        <section className="card pad prev">

          <h3 className="ic-h">

            <Eye
              size={18}
              color="#1673ff"
            />

            Profile Preview

          </h3>


          <div className="cover mini" />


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

                , {f.age}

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

              {(f.interests || []).map(
                (i, k) => (

                  <Pill
                    key={i}
                    name={i}
                    i={k}
                  />

                )
              )}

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

    </div>

  )
}