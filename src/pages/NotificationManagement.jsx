
import { useEffect, useState } from 'react'
import {
  Bell,
  Plus,
  Edit,
  Trash2,
  Eye,
  EyeOff,
  Save,
  X,
  AlertCircle,
  CalendarDays,
  Megaphone
} from 'lucide-react'

import {
  collection,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp
} from 'firebase/firestore'

import { db } from '../firebase'
import './NotificationManagement.css'

const emptyForm = {
  title: '',
  message: '',
  type: 'General',
  published: false
}

const typeOptions = ['General', 'Important', 'Event', 'Alert']

function formatDate(timestamp) {
  if (!timestamp) return 'Just now'

  const date = timestamp.toDate
    ? timestamp.toDate()
    : new Date(timestamp)

  if (Number.isNaN(date.getTime())) return 'N/A'

  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

export default function NotificationManagement() {
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, 'notifications'),
      snapshot => {
        const data = snapshot.docs.map(item => ({
          id: item.id,
          ...item.data()
        }))

        data.sort((a, b) =>
          (b.createdAt?.toMillis?.() || 0) -
          (a.createdAt?.toMillis?.() || 0)
        )

        setNotifications(data)
        setLoading(false)
        setError('')
      },
      err => {
        console.error('Notification loading error:', err)
        setError('Notifications লোড করা যায়নি। Firestore Rules পরীক্ষা করুন।')
        setLoading(false)
      }
    )

    return () => unsubscribe()
  }, [])

  const publishedCount = notifications.filter(
    item => item.published === true
  ).length

  const draftCount = notifications.length - publishedCount

  function handleChange(e) {
    const { name, value, type, checked } = e.target

    setForm(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  function resetForm() {
    setForm(emptyForm)
    setEditingId(null)
    setError('')
    setSuccess('')
  }

  function editNotification(item) {
    setForm({
      title: item.title || '',
      message: item.message || '',
      type: item.type || 'General',
      published: item.published === true
    })

    setEditingId(item.id)
    setError('')
    setSuccess('')

    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function saveNotification(e) {
    e.preventDefault()
    setError('')
    setSuccess('')

    const title = form.title.trim()
    const message = form.message.trim()

    if (!title || !message) {
      setError('Title এবং Message পূরণ করা বাধ্যতামূলক।')
      return
    }

    if (title.length > 120 || message.length > 2000) {
      setError('Title সর্বোচ্চ 120 এবং Message সর্বোচ্চ 2000 অক্ষরের হতে পারবে।')
      return
    }

    setSaving(true)

    const notificationData = {
      title,
      message,
      type: form.type,
      published: form.published
    }

    try {
      if (editingId) {
        await updateDoc(doc(db, 'notifications', editingId), {
          ...notificationData,
          updatedAt: serverTimestamp()
        })

        setSuccess('Notification সফলভাবে Update হয়েছে।')
      } else {
        await addDoc(collection(db, 'notifications'), {
          ...notificationData,
          createdAt: serverTimestamp()
        })

        setSuccess('নতুন Notification তৈরি হয়েছে।')
      }

      setForm(emptyForm)
      setEditingId(null)
    } catch (err) {
      console.error('Notification save error:', err)
      setError('Notification Save করা যায়নি। Firestore Rules পরীক্ষা করুন।')
    } finally {
      setSaving(false)
    }
  }

  async function togglePublish(item) {
    setError('')
    setSuccess('')

    try {
      await updateDoc(doc(db, 'notifications', item.id), {
        published: item.published !== true,
        updatedAt: serverTimestamp()
      })

      setSuccess(
        item.published
          ? 'Notification Unpublish করা হয়েছে।'
          : 'Notification Publish করা হয়েছে।'
      )
    } catch (err) {
      console.error('Notification publish error:', err)
      setError('Publish Status পরিবর্তন করা যায়নি।')
    }
  }

  async function removeNotification(id) {
    const confirmed = window.confirm(
      'আপনি কি এই Notification স্থায়ীভাবে Delete করতে চান?'
    )

    if (!confirmed) return

    setError('')
    setSuccess('')

    try {
      await deleteDoc(doc(db, 'notifications', id))

      if (editingId === id) resetForm()

      setSuccess('Notification Delete করা হয়েছে।')
    } catch (err) {
      console.error('Notification delete error:', err)
      setError('Notification Delete করা যায়নি।')
    }
  }

  return (
    <div className="notification-admin">
      <div className="notification-admin-heading">
        <div>
          <span className="notification-admin-eyebrow">
            COMMUNICATION CENTER
          </span>
          <h2>Notification Management</h2>
          <p>Create and manage website notifications.</p>
        </div>

        <div className="notification-admin-heading-icon">
          <Bell size={25} />
        </div>
      </div>

      <div className="notification-admin-stats">
        <div className="notification-admin-stat">
          <span>Total Notifications</span>
          <strong>{notifications.length}</strong>
        </div>

        <div className="notification-admin-stat">
          <span>Published</span>
          <strong>{publishedCount}</strong>
        </div>

        <div className="notification-admin-stat">
          <span>Drafts</span>
          <strong>{draftCount}</strong>
        </div>
      </div>

      {error && (
        <div className="notification-admin-message error" role="alert">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {success && (
        <div className="notification-admin-message success" role="status">
          {success}
        </div>
      )}

      <div className="notification-admin-panel">
        <div className="notification-admin-panel-heading">
          <div>
            <h3>{editingId ? 'Edit Notification' : 'Create Notification'}</h3>
            <p>Write the notification that you want to publish.</p>
          </div>

          {editingId && (
            <button
              type="button"
              className="notification-admin-cancel"
              onClick={resetForm}
            >
              <X size={16} /> Cancel
            </button>
          )}
        </div>

        <form onSubmit={saveNotification}>
          <label className="notification-admin-field">
            <span>Notification Title *</span>
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="Enter notification title"
              maxLength={120}
              required
            />
            <small>{form.title.length}/120 characters</small>
          </label>

          <label className="notification-admin-field">
            <span>Message *</span>
            <textarea
              name="message"
              value={form.message}
              onChange={handleChange}
              placeholder="Write your notification message..."
              rows={5}
              maxLength={2000}
              required
            />
            <small>{form.message.length}/2000 characters</small>
          </label>

          <label className="notification-admin-field">
            <span>Notification Type</span>
            <select
              name="type"
              value={form.type}
              onChange={handleChange}
            >
              {typeOptions.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </label>

          <label className="notification-admin-publish">
            <input
              type="checkbox"
              name="published"
              checked={form.published}
              onChange={handleChange}
            />

            <span>
              <strong>Publish this notification</strong>
              <small>Published notifications can be shown on the public website.</small>
            </span>
          </label>

          <div className="notification-admin-form-actions">
            <button
              type="submit"
              className="notification-admin-save"
              disabled={saving}
            >
              <Save size={17} />
              {saving
                ? 'Saving...'
                : editingId
                  ? 'Update Notification'
                  : 'Save Notification'}
            </button>

            {editingId && (
              <button
                type="button"
                className="notification-admin-cancel"
                onClick={resetForm}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="notification-admin-panel">
        <div className="notification-admin-panel-heading">
          <div>
            <h3>All Notifications</h3>
            <p>Manage your existing notifications.</p>
          </div>

          <span className="notification-admin-count">
            {notifications.length} Total
          </span>
        </div>

        {loading ? (
          <div className="notification-admin-empty">
            Loading notifications...
          </div>
        ) : notifications.length === 0 ? (
          <div className="notification-admin-empty">
            <Megaphone size={34} />
            <h4>No Notifications Yet</h4>
            <p>Create your first notification using the form above.</p>
          </div>
        ) : (
          <div className="notification-admin-list">
            {notifications.map(item => (
              <article
                className="notification-admin-item"
                key={item.id}
              >
                <div className="notification-admin-item-icon">
                  <Bell size={21} />
                </div>

                <div className="notification-admin-item-content">
                  <div className="notification-admin-item-top">
                    <h4>{item.title}</h4>

                    <span className={`notification-admin-type type-${(item.type || 'General').toLowerCase()}`}>
                      {item.type || 'General'}
                    </span>
                  </div>

                  <p>{item.message}</p>

                  <div className="notification-admin-item-meta">
                    <span>
                      <CalendarDays size={13} />
                      {formatDate(item.createdAt)}
                    </span>

                    <span className={item.published ? 'published' : 'draft'}>
                      {item.published ? 'Published' : 'Draft'}
                    </span>
                  </div>

                  <div className="notification-admin-item-actions">
                    <button
                      type="button"
                      onClick={() => editNotification(item)}
                    >
                      <Edit size={15} /> Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => togglePublish(item)}
                    >
                      {item.published
                        ? <><EyeOff size={15} /> Unpublish</>
                        : <><Eye size={15} /> Publish</>}
                    </button>

                    <button
                      type="button"
                      className="delete"
                      onClick={() => removeNotification(item.id)}
                    >
                      <Trash2 size={15} /> Delete
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
