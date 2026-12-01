
import { useEffect, useRef, useState } from 'react'
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  FileText,
  X,
  ExternalLink,
  Star,
  Eye,
  EyeOff,
  Bell,
  CalendarDays,
  Sparkles,
  CheckCircle2,
  Clock3,
  Megaphone,
  ArrowUpRight
} from 'lucide-react'

import {
  collection,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  doc
} from 'firebase/firestore'

import { db } from '../firebase'
import './NoticeManagement.css'

export default function NoticeManagement() {
  const [notices, setNotices] = useState([])
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const migrationStarted = useRef(false)

  const emptyForm = {
    title: '',
    category: 'সাধারণ',
    date: new Date().toISOString().slice(0, 10),
    description: '',
    pdfUrl: '',
    important: false,
    published: true,
  }

  const [form, setForm] = useState(emptyForm)

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, 'notices'),
      async snapshot => {
        if (snapshot.empty && !migrationStarted.current) {
          migrationStarted.current = true

          try {
            const saved = JSON.parse(
              localStorage.getItem('prantik_notices') || '[]'
            )

            if (Array.isArray(saved) && saved.length > 0) {
              for (const notice of saved) {
                await addDoc(collection(db, 'notices'), {
                  title: notice.title || '',
                  category: notice.category || 'সাধারণ',
                  date: notice.date || '',
                  description: notice.description || '',
                  pdfUrl: notice.pdfUrl || notice.fileUrl || notice.pdf || '',
                  important: notice.important === true,
                  published: notice.published !== false,
                  createdAt: Date.now(),
                })
              }

              return
            }
          } catch (migrationError) {
            console.error('Notice migration error:', migrationError)
          }
        }

        const data = snapshot.docs.map(item => ({
          ...item.data(),
          id: item.id,
          important: item.data().important === true,
          published: item.data().published !== false,
        }))

        data.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))

        setNotices(data)
        setLoading(false)
        setError('')
      },
      err => {
        console.error('Firestore error:', err)
        setError('Notice Database লোড করা যায়নি। Security Rules পরীক্ষা করুন।')
        setLoading(false)
      }
    )

    return () => unsubscribe()
  }, [])

  const filteredNotices = notices.filter(notice =>
    `${notice.title || ''} ${notice.description || ''} ${notice.category || ''}`
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  const publishedCount = notices.filter(n => n.published).length
  const importantCount = notices.filter(n => n.important).length
  const draftCount = notices.filter(n => !n.published).length

  function openNewForm() {
    setForm({
      ...emptyForm,
      date: new Date().toISOString().slice(0, 10),
    })
    setEditingId(null)
    setError('')
    setShowForm(true)
  }

  function closeForm() {
    if (saving) return
    setShowForm(false)
    setEditingId(null)
    setForm(emptyForm)
  }

  async function handleSubmit(e) {
    e.preventDefault()

    if (!form.title.trim()) {
      alert('Notice-এর Title লিখুন।')
      return
    }

    setSaving(true)
    setError('')

    try {
      const noticeData = {
        title: form.title.trim(),
        category: form.category,
        date: form.date,
        description: form.description.trim(),
        pdfUrl: form.pdfUrl.trim(),
        important: form.important,
        published: form.published,
      }

      if (editingId !== null) {
        await updateDoc(doc(db, 'notices', editingId), noticeData)
      } else {
        await addDoc(collection(db, 'notices'), {
          ...noticeData,
          createdAt: Date.now(),
        })
      }

      setForm(emptyForm)
      setEditingId(null)
      setShowForm(false)
    } catch (err) {
      console.error('Save notice error:', err)
      setError('Notice Save করা যায়নি। Firebase Rules পরীক্ষা করুন।')
    } finally {
      setSaving(false)
    }
  }

  function handleEdit(notice) {
    setForm({
      title: notice.title || '',
      category: notice.category || 'সাধারণ',
      date: notice.date || '',
      description: notice.description || '',
      pdfUrl: notice.pdfUrl || '',
      important: notice.important === true,
      published: notice.published !== false,
    })

    setEditingId(notice.id)
    setError('')
    setShowForm(true)
  }

  async function togglePublish(notice) {
    try {
      await updateDoc(doc(db, 'notices', notice.id), {
        published: !notice.published,
      })
    } catch (err) {
      console.error('Publish toggle error:', err)
      alert('Publish Status পরিবর্তন করা যায়নি।')
    }
  }

  async function toggleImportant(notice) {
    try {
      await updateDoc(doc(db, 'notices', notice.id), {
        important: !notice.important,
      })
    } catch (err) {
      console.error('Important toggle error:', err)
      alert('Important Status পরিবর্তন করা যায়নি।')
    }
  }

  async function handleDelete(id) {
    const confirmed = window.confirm(
      'আপনি কি এই Notice মুছে ফেলতে চান?'
    )

    if (!confirmed) return

    try {
      await deleteDoc(doc(db, 'notices', id))
    } catch (err) {
      console.error('Delete notice error:', err)
      alert('Notice Delete করা যায়নি।')
    }
  }

  return (
    <div className="notice-management nm-dashboard">

      <div className="nm-top-heading">
        <div className="nm-heading-copy">
          <div className="nm-eyebrow">
            <span className="nm-eyebrow-line" />
            ASSOCIATION COMMUNICATION
          </div>

          <h2>Notice Management</h2>

          <p>
            সমস্ত বিজ্ঞপ্তি এক জায়গা থেকে পরিচালনা করুন।
          </p>
        </div>

        <button
          type="button"
          className="nm-create-btn"
          onClick={openNewForm}
        >
          <span className="nm-create-icon">
            <Plus size={20} />
          </span>
          <span>নতুন বিজ্ঞপ্তি তৈরি করুন</span>
          <ArrowUpRight size={17} className="nm-create-arrow" />
        </button>
      </div>

      <div className="nm-stats-grid">

        <div className="nm-stat-card nm-stat-total">
          <div className="nm-stat-top">
            <span className="nm-stat-icon">
              <Bell size={21} />
            </span>
            <span className="nm-stat-caption">ALL NOTICES</span>
          </div>
          <h3>{notices.length}</h3>
          <p>মোট বিজ্ঞপ্তি</p>
          <div className="nm-stat-decoration" />
        </div>

        <div className="nm-stat-card nm-stat-published">
          <div className="nm-stat-top">
            <span className="nm-stat-icon">
              <CheckCircle2 size={21} />
            </span>
            <span className="nm-stat-caption">PUBLISHED</span>
          </div>
          <h3>{publishedCount}</h3>
          <p>প্রকাশিত বিজ্ঞপ্তি</p>
          <div className="nm-stat-decoration" />
        </div>

        <div className="nm-stat-card nm-stat-important">
          <div className="nm-stat-top">
            <span className="nm-stat-icon">
              <Star size={21} />
            </span>
            <span className="nm-stat-caption">IMPORTANT</span>
          </div>
          <h3>{importantCount}</h3>
          <p>গুরুত্বপূর্ণ বিজ্ঞপ্তি</p>
          <div className="nm-stat-decoration" />
        </div>

        <div className="nm-stat-card nm-stat-draft">
          <div className="nm-stat-top">
            <span className="nm-stat-icon">
              <Clock3 size={21} />
            </span>
            <span className="nm-stat-caption">UNPUBLISHED</span>
          </div>
          <h3>{draftCount}</h3>
          <p>অপ্রকাশিত বিজ্ঞপ্তি</p>
          <div className="nm-stat-decoration" />
        </div>

      </div>

      <div className="nm-toolbar-card">
        <div className="nm-toolbar-title">
          <div className="nm-toolbar-symbol">
            <Megaphone size={20} />
          </div>
          <div>
            <h3>সকল বিজ্ঞপ্তি</h3>
            <p>বিজ্ঞপ্তি খুঁজুন এবং পরিচালনা করুন</p>
          </div>
        </div>

        <div className="nm-search-box">
          <Search size={18} />
          <input
            type="text"
            placeholder="বিজ্ঞপ্তি খুঁজুন..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          {search && (
            <button
              type="button"
              className="nm-search-clear"
              onClick={() => setSearch('')}
              title="Clear search"
            >
              <X size={16} />
            </button>
          )}
        </div>

        <span className="nm-result-count">
          {filteredNotices.length} টি পাওয়া গেছে
        </span>
      </div>

      {error && (
        <div className="nm-error-message">
          <X size={18} />
          {error}
        </div>
      )}

      {showForm && (
        <div className="nm-form-overlay">
          <div className="nm-form-backdrop" onClick={closeForm} />

          <div className="nm-form-modal">
            <div className="nm-form-header">
              <div className="nm-form-header-icon">
                {editingId !== null ? (
                  <Pencil size={23} />
                ) : (
                  <Sparkles size={23} />
                )}
              </div>

              <div className="nm-form-header-copy">
                <span>NOTICE EDITOR</span>
                <h3>
                  {editingId !== null
                    ? 'বিজ্ঞপ্তি সম্পাদনা'
                    : 'নতুন বিজ্ঞপ্তি তৈরি করুন'}
                </h3>
                <p>আপনার বিজ্ঞপ্তির তথ্য এখানে পূরণ করুন।</p>
              </div>

              <button
                type="button"
                className="nm-form-close"
                onClick={closeForm}
                disabled={saving}
                aria-label="Close form"
              >
                <X size={21} />
              </button>
            </div>

            <form className="nm-form-body" onSubmit={handleSubmit}>

              <div className="nm-field">
                <label htmlFor="nm-title">বিজ্ঞপ্তির শিরোনাম *</label>
                <input
                  id="nm-title"
                  type="text"
                  placeholder="বিজ্ঞপ্তির শিরোনাম লিখুন"
                  value={form.title}
                  onChange={e =>
                    setForm({ ...form, title: e.target.value })
                  }
                  required
                />
              </div>

              <div className="nm-field-row">
                <div className="nm-field">
                  <label htmlFor="nm-category">বিভাগ</label>
                  <select
                    id="nm-category"
                    value={form.category}
                    onChange={e =>
                      setForm({ ...form, category: e.target.value })
                    }
                  >
                    <option>সাধারণ</option>
                    <option>পরীক্ষা</option>
                    <option>ভর্তি</option>
                    <option>ফলাফল</option>
                    <option>অন্যান্য</option>
                  </select>
                </div>

                <div className="nm-field">
                  <label htmlFor="nm-date">প্রকাশের তারিখ</label>
                  <div className="nm-input-icon-wrap">
                    <CalendarDays size={17} />
                    <input
                      id="nm-date"
                      type="date"
                      value={form.date}
                      onChange={e =>
                        setForm({ ...form, date: e.target.value })
                      }
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="nm-field">
                <label htmlFor="nm-description">বিস্তারিত বিবরণ</label>
                <textarea
                  id="nm-description"
                  rows="4"
                  placeholder="বিজ্ঞপ্তির বিস্তারিত লিখুন..."
                  value={form.description}
                  onChange={e =>
                    setForm({ ...form, description: e.target.value })
                  }
                />
              </div>

              <div className="nm-field">
                <label htmlFor="nm-pdf">PDF Document URL</label>
                <div className="nm-input-icon-wrap">
                  <FileText size={17} />
                  <input
                    id="nm-pdf"
                    type="text"
                    placeholder="/documents/notice.pdf"
                    value={form.pdfUrl}
                    onChange={e =>
                      setForm({ ...form, pdfUrl: e.target.value })
                    }
                  />
                </div>
                <small className="nm-field-help">
                  PDF ফাইলের public URL এখানে দিন।
                </small>
              </div>

              <div className="nm-options-panel">
                <div className="nm-options-heading">
                  <Sparkles size={17} />
                  <span>Publication Settings</span>
                </div>

                <label className="nm-toggle-option">
                  <span className="nm-option-icon nm-star-option">
                    <Star size={19} />
                  </span>

                  <span className="nm-option-copy">
                    <strong>Important Notice</strong>
                    <small>বিজ্ঞপ্তিটিকে গুরুত্বপূর্ণ হিসেবে চিহ্নিত করুন</small>
                  </span>

                  <input
                    type="checkbox"
                    checked={form.important}
                    onChange={e =>
                      setForm({ ...form, important: e.target.checked })
                    }
                  />
                  <span className="nm-switch" />
                </label>

                <label className="nm-toggle-option">
                  <span className="nm-option-icon nm-publish-option">
                    <Eye size={19} />
                  </span>

                  <span className="nm-option-copy">
                    <strong>Publish Notice</strong>
                    <small>ওয়েবসাইটে বিজ্ঞপ্তিটি প্রকাশ করুন</small>
                  </span>

                  <input
                    type="checkbox"
                    checked={form.published}
                    onChange={e =>
                      setForm({ ...form, published: e.target.checked })
                    }
                  />
                  <span className="nm-switch" />
                </label>
              </div>

              <div className="nm-form-footer">
                <button
                  type="button"
                  className="nm-cancel-btn"
                  onClick={closeForm}
                  disabled={saving}
                >
                  বাতিল করুন
                </button>

                <button
                  type="submit"
                  className="nm-save-btn"
                  disabled={saving}
                >
                  {saving ? (
                    <span className="nm-saving-spinner" />
                  ) : (
                    <CheckCircle2 size={18} />
                  )}
                  {saving
                    ? 'Saving...'
                    : editingId !== null
                      ? 'পরিবর্তন সংরক্ষণ'
                      : 'বিজ্ঞপ্তি সংরক্ষণ'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="nm-notice-list">

        {loading ? (
          <div className="nm-empty-state">
            <div className="nm-empty-icon">
              <Clock3 size={29} />
            </div>
            <h3>বিজ্ঞপ্তি লোড হচ্ছে...</h3>
            <p>অনুগ্রহ করে একটু অপেক্ষা করুন।</p>
          </div>
        ) : filteredNotices.length === 0 ? (
          <div className="nm-empty-state">
            <div className="nm-empty-icon">
              <FileText size={30} />
            </div>
            <h3>কোনো বিজ্ঞপ্তি পাওয়া যায়নি</h3>
            <p>
              {search
                ? 'অন্য কোনো শব্দ দিয়ে খুঁজে দেখুন।'
                : 'প্রথম বিজ্ঞপ্তিটি তৈরি করে শুরু করুন।'}
            </p>

            {!search && (
              <button
                type="button"
                className="nm-empty-create"
                onClick={openNewForm}
              >
                <Plus size={17} />
                নতুন বিজ্ঞপ্তি তৈরি করুন
              </button>
            )}
          </div>
        ) : (
          filteredNotices.map((notice, index) => (
            <article
              className="nm-notice-card"
              key={notice.id}
              style={{ '--nm-delay': `${Math.min(index * 55, 350)}ms` }}
            >
              <div className="nm-card-accent" />

              <div className="nm-card-main">
                <div className="nm-card-top">
                  <div className="nm-card-badges">
                    <span className="nm-category-badge">
                      {notice.category || 'সাধারণ'}
                    </span>

                    {notice.important && (
                      <span className="nm-important-badge">
                        <Star size={12} fill="currentColor" />
                        গুরুত্বপূর্ণ
                      </span>
                    )}
                  </div>

                  <span
                    className={`nm-status-badge ${
                      notice.published ? 'is-published' : 'is-unpublished'
                    }`}
                  >
                    <span />
                    {notice.published ? 'Published' : 'Unpublished'}
                  </span>
                </div>

                <h3>{notice.title}</h3>

                <p className="nm-card-description">
                  {notice.description || 'কোনো বিস্তারিত বিবরণ দেওয়া হয়নি।'}
                </p>

                <div className="nm-card-meta">
                  <span>
                    <CalendarDays size={14} />
                    {notice.date || 'তারিখ দেওয়া নেই'}
                  </span>

                  {notice.pdfUrl && (
                    <a
                      href={notice.pdfUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <FileText size={14} />
                      PDF Document
                      <ExternalLink size={12} />
                    </a>
                  )}
                </div>

                <div className="nm-card-divider" />

                <div className="nm-card-footer">
                  <span className="nm-card-id">
                    <FileText size={14} />
                    Association Notice
                  </span>

                  <div className="nm-card-actions">

                    <button
                      type="button"
                      className="nm-action-btn nm-action-edit"
                      title="Edit Notice"
                      onClick={() => handleEdit(notice)}
                    >
                      <Pencil size={16} />
                      <span>Edit</span>
                    </button>

                    <button
                      type="button"
                      className={`nm-action-btn ${
                        notice.published
                          ? 'nm-action-unpublish'
                          : 'nm-action-publish'
                      }`}
                      title={notice.published ? 'Unpublish' : 'Publish'}
                      onClick={() => togglePublish(notice)}
                    >
                      {notice.published ? (
                        <EyeOff size={16} />
                      ) : (
                        <Eye size={16} />
                      )}
                      <span>
                        {notice.published ? 'Unpublish' : 'Publish'}
                      </span>
                    </button>

                    <button
                      type="button"
                      className={`nm-action-btn ${
                        notice.important
                          ? 'nm-action-star-active'
                          : 'nm-action-star'
                      }`}
                      title={
                        notice.important
                          ? 'Remove Important'
                          : 'Mark Important'
                      }
                      onClick={() => toggleImportant(notice)}
                    >
                      <Star
                        size={16}
                        fill={notice.important ? 'currentColor' : 'none'}
                      />
                      <span>
                        {notice.important ? 'Important' : 'Mark Important'}
                      </span>
                    </button>

                    <button
                      type="button"
                      className="nm-action-btn nm-action-delete"
                      title="Delete Notice"
                      onClick={() => handleDelete(notice.id)}
                    >
                      <Trash2 size={16} />
                      <span>Delete</span>
                    </button>

                  </div>
                </div>
              </div>
            </article>
          ))
        )}
      </div>

      <div className="nm-bottom-note">
        <Sparkles size={17} />
        <span>
          বিজ্ঞপ্তির পরিবর্তন Firebase-এর মাধ্যমে স্বয়ংক্রিয়ভাবে সংরক্ষিত হয়।
        </span>
      </div>

    </div>
  )
}
