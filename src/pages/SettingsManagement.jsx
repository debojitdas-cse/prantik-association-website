
import { useEffect, useState } from 'react'
import {
  Save,
  Settings,
  Building2,
  Mail,
  Phone,
  MapPin,
  Globe,
  Facebook,
  Instagram,
  Youtube,
  Image,
  CheckCircle2,
  AlertCircle,
  LoaderCircle
} from 'lucide-react'

import {
  doc,
  onSnapshot,
  setDoc,
  serverTimestamp
} from 'firebase/firestore'

import { db } from '../firebase'
import './SettingsManagement.css'
const initialSettings = {
  associationName: '',
  logoUrl: '',
  email: '',
  phone: '',
  address: '',
  website: '',
  facebook: '',
  instagram: '',
  youtube: ''
}

const fields = [
  {
    name: 'associationName',
    label: 'Association Name',
    placeholder: 'Prantik Association',
    icon: Building2,
    type: 'text'
  },
  {
    name: 'logoUrl',
    label: 'Logo Image URL',
    placeholder: 'https://example.com/logo.png',
    icon: Image,
    type: 'url'
  },
  {
    name: 'email',
    label: 'Contact Email',
    placeholder: 'contact@example.com',
    icon: Mail,
    type: 'email'
  },
  {
    name: 'phone',
    label: 'Contact Number',
    placeholder: 'Enter contact number',
    icon: Phone,
    type: 'tel'
  },
  {
    name: 'website',
    label: 'Website URL',
    placeholder: 'https://example.com',
    icon: Globe,
    type: 'url'
  },
  {
    name: 'facebook',
    label: 'Facebook Page URL',
    placeholder: 'https://facebook.com/yourpage',
    icon: Facebook,
    type: 'url'
  },
  {
    name: 'instagram',
    label: 'Instagram Profile URL',
    placeholder: 'https://instagram.com/yourprofile',
    icon: Instagram,
    type: 'url'
  },
  {
    name: 'youtube',
    label: 'YouTube Channel URL',
    placeholder: 'https://youtube.com/@yourchannel',
    icon: Youtube,
    type: 'url'
  }
]

function isValidWebUrl(value) {
  if (!value.trim()) return true

  try {
    const url = new URL(value.trim())
    return url.protocol === 'https:' || url.protocol === 'http:'
  } catch {
    return false
  }
}

export default function SettingsManagement() {
  const [form, setForm] = useState(initialSettings)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    const settingsRef = doc(db, 'settings', 'general')

    const unsubscribe = onSnapshot(
      settingsRef,
      snapshot => {
        if (snapshot.exists()) {
          setForm({
            ...initialSettings,
            ...snapshot.data()
          })
        } else {
          setForm(initialSettings)
        }

        setLoading(false)
        setError('')
      },
      err => {
        console.error('Settings loading error:', err)
        setError('Settings লোড করা যায়নি। Firestore Rules পরীক্ষা করুন।')
        setLoading(false)
      }
    )

    return () => unsubscribe()
  }, [])

  function handleChange(event) {
    const { name, value } = event.target

    setForm(previous => ({
      ...previous,
      [name]: value
    }))

    setSuccess('')
  }

  async function handleSave(event) {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (!form.associationName.trim()) {
      setError('Association Name পূরণ করা বাধ্যতামূলক।')
      return
    }

    const urlFields = [
      'logoUrl',
      'website',
      'facebook',
      'instagram',
      'youtube'
    ]

    for (const field of urlFields) {
      if (!isValidWebUrl(form[field])) {
        setError(`${field} ফিল্ডে সঠিক URL দিন। URL http:// অথবা https:// দিয়ে শুরু হতে হবে।`)
        return
      }
    }

    setSaving(true)

    try {
      const settingsRef = doc(db, 'settings', 'general')

      await setDoc(
        settingsRef,
        {
          ...form,
          associationName: form.associationName.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          address: form.address.trim(),
          updatedAt: serverTimestamp()
        },
        { merge: true }
      )

      setSuccess('Settings সফলভাবে Save হয়েছে।')
    } catch (err) {
      console.error('Settings save error:', err)
      setError('Settings Save করা যায়নি। Admin access এবং Firestore Rules পরীক্ষা করুন।')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="settings-page">
        <div className="settings-state">
          <LoaderCircle className="settings-loader" size={28} />
          <p>Loading settings...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="settings-page">
      <div className="settings-heading">
        <div className="settings-heading-icon">
          <Settings size={25} />
        </div>
        <div>
          <h2>Website Settings</h2>
          <p>Manage your association's general website information.</p>
        </div>
      </div>

      {error && (
        <div className="settings-message settings-error" role="alert">
          <AlertCircle size={19} />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="settings-message settings-success" role="status">
          <CheckCircle2 size={19} />
          <span>{success}</span>
        </div>
      )}

      <form onSubmit={handleSave}>
        <section className="settings-card">
          <div className="settings-card-heading">
            <Building2 size={20} />
            <div>
              <h3>Association Information</h3>
              <p>Basic identity and contact details</p>
            </div>
          </div>

          <div className="settings-grid">
            {fields.slice(0, 5).map(field => {
              const Icon = field.icon

              return (
                <label className="settings-field" key={field.name}>
                  <span>{field.label}</span>
                  <div className="settings-input-wrap">
                    <Icon size={18} />
                    <input
                      type={field.type}
                      name={field.name}
                      value={form[field.name]}
                      onChange={handleChange}
                      placeholder={field.placeholder}
                    />
                  </div>
                </label>
              )
            })}

            <label className="settings-field settings-address-field">
              <span>Office Address</span>
              <div className="settings-input-wrap settings-textarea-wrap">
                <MapPin size={18} />
                <textarea
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  placeholder="Enter complete office address"
                  rows={3}
                />
              </div>
            </label>
          </div>

          {form.logoUrl && (
            <div className="settings-logo-preview">
              <span>Logo Preview</span>
              <img
                src={form.logoUrl}
                alt="Association logo preview"
                onError={event => {
                  event.currentTarget.style.display = 'none'
                }}
              />
            </div>
          )}
        </section>

        <section className="settings-card">
          <div className="settings-card-heading">
            <Globe size={20} />
            <div>
              <h3>Social Media Links</h3>
              <p>Add official social media profile URLs</p>
            </div>
          </div>

          <div className="settings-grid">
            {fields.slice(5).map(field => {
              const Icon = field.icon

              return (
                <label className="settings-field" key={field.name}>
                  <span>{field.label}</span>
                  <div className="settings-input-wrap">
                    <Icon size={18} />
                    <input
                      type={field.type}
                      name={field.name}
                      value={form[field.name]}
                      onChange={handleChange}
                      placeholder={field.placeholder}
                    />
                  </div>
                </label>
              )
            })}
          </div>
        </section>

        <div className="settings-save-area">
          <p>Your changes will be saved securely in the website database.</p>
          <button
            type="submit"
            className="settings-save-button"
            disabled={saving}
          >
            {saving ? (
              <LoaderCircle className="settings-loader" size={18} />
            ) : (
              <Save size={18} />
            )}
            {saving ? 'Saving Settings...' : 'Save All Settings'}
          </button>
        </div>
      </form>
    </div>
  )
}
