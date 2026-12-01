
import { useEffect, useState } from 'react'
import {
  LayoutDashboard,
  Bell,
  FileText,
  Users,
  Award,
  LogOut,
  Menu,
  X,
  Plus,
  Settings,
  Lock,
  Search,
  CheckCircle,
  Clock,
  XCircle,
  Eye,
  Trash2,
  ArrowLeft,
  Edit,
  Save,
  Globe,
  EyeOff
} from 'lucide-react'

import {
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut
} from 'firebase/auth'

import {
  collection,
  onSnapshot,
  doc,
  updateDoc,
  deleteDoc,
  addDoc,
  serverTimestamp
} from 'firebase/firestore'

import { auth, db } from '../firebase'
import NoticeManagement from './NoticeManagement'
import NotificationManagement from './NotificationManagement'
import UsersManagement from './UsersManagement'
import SettingsManagement from './SettingsManagement'
import DashboardAnalytics from './DashboardAnalytics'

import './AdminDashboard.css'
import './DashboardAnalytics.css'

const ADMIN_UID = 'CgrNPapWF7QVhxjXvaQcnLb8Duz1'

const menuItems = [
  { name: 'Dashboard', icon: LayoutDashboard },
  { name: 'Notices', icon: Bell },
  { name: 'Notifications', icon: Bell },
  { name: 'Applications', icon: FileText },
  { name: 'Results', icon: Award },
  { name: 'Users', icon: Users },
  { name: 'Settings', icon: Settings }
]

const cardStyle = {
  background: '#ffffff',
  borderRadius: '12px',
  padding: '20px',
  border: '1px solid #e9e9e9'
}

const actionButtonStyle = {
  border: 'none',
  borderRadius: '7px',
  padding: '8px 12px',
  cursor: 'pointer',
  display: 'inline-flex',
  alignItems: 'center',
  gap: '6px',
  fontSize: '13px'
}

function formatDate(timestamp) {
  if (!timestamp) return 'N/A'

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

function getTimestampMillis(timestamp) {
  if (!timestamp) return 0

  if (typeof timestamp.toMillis === 'function') {
    return timestamp.toMillis()
  }

  if (typeof timestamp.toDate === 'function') {
    return timestamp.toDate().getTime()
  }

  const date = new Date(timestamp)
  return Number.isNaN(date.getTime()) ? 0 : date.getTime()
}

// APPLICATION MANAGEMENT
function ApplicationManagement() {
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [selectedApplication, setSelectedApplication] = useState(null)
  const [updatingId, setUpdatingId] = useState(null)

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, 'applications'),
      snapshot => {
        const data = snapshot.docs.map(item => ({
          id: item.id,
          ...item.data()
        }))

        data.sort((a, b) =>
          (b.createdAt?.toMillis?.() || 0) -
          (a.createdAt?.toMillis?.() || 0)
        )

        setApplications(data)
        setLoading(false)
        setError('')
      },
      err => {
        console.error('Application loading error:', err)
        setError('আবেদন লোড করা যায়নি। Firebase Rules পরীক্ষা করুন।')
        setLoading(false)
      }
    )

    return () => unsubscribe()
  }, [])

  const pendingCount = applications.filter(
    item => item.status === 'Pending'
  ).length

  const approvedCount = applications.filter(
    item => item.status === 'Approved'
  ).length

  const rejectedCount = applications.filter(
    item => item.status === 'Rejected'
  ).length

  const filteredApplications = applications.filter(item => {
    const matchesSearch = [
      item.applicantName,
      item.phone,
      item.applicationTitle,
      item.email
    ].join(' ').toLowerCase().includes(search.toLowerCase())

    const matchesFilter =
      filter === 'All' || item.status === filter

    return matchesSearch && matchesFilter
  })

  async function changeStatus(id, status) {
    setUpdatingId(id)
    setError('')

    try {
      await updateDoc(doc(db, 'applications', id), {
        status,
        updatedAt: serverTimestamp()
      })

      if (selectedApplication?.id === id) {
        setSelectedApplication(prev => ({ ...prev, status }))
      }
    } catch (err) {
      console.error('Application status error:', err)
      setError('Status পরিবর্তন করা যায়নি। আবার চেষ্টা করুন।')
    } finally {
      setUpdatingId(null)
    }
  }

  async function deleteApplication(id) {
    const confirmed = window.confirm(
      'আপনি কি এই আবেদনটি স্থায়ীভাবে Delete করতে চান?'
    )

    if (!confirmed) return

    try {
      await deleteDoc(doc(db, 'applications', id))
      setSelectedApplication(null)
    } catch (err) {
      console.error('Application delete error:', err)
      setError('আবেদন Delete করা যায়নি। আবার চেষ্টা করুন।')
    }
  }

  const statusStyle = status => {
    const styles = {
      Pending: { background: '#fff4d6', color: '#9a6b00' },
      Approved: { background: '#e1f5e9', color: '#218653' },
      Rejected: { background: '#fde8e7', color: '#c0392b' }
    }

    return styles[status] || {
      background: '#eeeeee',
      color: '#555555'
    }
  }

  return (
    <div>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '15px',
        marginBottom: '22px'
      }}>
        <div>
          <h2>Application Management</h2>
          <p>Manage all submitted applications.</p>
        </div>

        <span style={{ color: '#718078', fontSize: '14px' }}>
          {applications.length} Total Applications
        </span>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(145px, 1fr))',
        gap: '15px',
        marginBottom: '22px'
      }}>
        {[
          { title: 'Total Applications', value: applications.length, icon: FileText },
          { title: 'Pending', value: pendingCount, icon: Clock },
          { title: 'Approved', value: approvedCount, icon: CheckCircle },
          { title: 'Rejected', value: rejectedCount, icon: XCircle }
        ].map(item => {
          const Icon = item.icon

          return (
            <div className="admin-stat-card" key={item.title}>
              <div className="admin-stat-icon">
                <Icon size={22} />
              </div>
              <p>{item.title}</p>
              <h2>{item.value}</h2>
            </div>
          )
        })}
      </div>

      {error && (
        <p role="alert" style={{ color: '#c0392b', margin: '12px 0' }}>
          {error}
        </p>
      )}

      {selectedApplication ? (
        <div className="admin-panel-card">
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '12px',
            marginBottom: '22px'
          }}>
            <h3>Application Details</h3>

            <button
              className="admin-add-btn"
              onClick={() => setSelectedApplication(null)}
            >
              <ArrowLeft size={17} /> Back to Applications
            </button>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '16px'
          }}>
            {[
              ['Applicant Name', selectedApplication.applicantName],
              ['Mobile Number', selectedApplication.phone],
              ['Email Address', selectedApplication.email || 'Not provided'],
              ['Application Type', selectedApplication.applicationType],
              ['Application Title', selectedApplication.applicationTitle],
              ['Submitted On', formatDate(selectedApplication.createdAt)]
            ].map(([label, value]) => (
              <div style={cardStyle} key={label}>
                <small style={{ color: '#777' }}>{label}</small>
                <h4 style={{ marginTop: '8px', overflowWrap: 'anywhere' }}>
                  {value || 'N/A'}
                </h4>
              </div>
            ))}
          </div>

          <div style={{ ...cardStyle, marginTop: '16px' }}>
            <strong>Application Details</strong>
            <p style={{
              marginTop: '12px',
              whiteSpace: 'pre-wrap',
              lineHeight: '1.8',
              overflowWrap: 'anywhere'
            }}>
              {selectedApplication.details || 'No details provided.'}
            </p>
          </div>

          <div style={{ marginTop: '22px' }}>
            <p style={{ marginBottom: '12px' }}>
              Current Status: <strong>{selectedApplication.status || 'Pending'}</strong>
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
              <button
                style={{ ...actionButtonStyle, background: '#e1f5e9', color: '#218653' }}
                disabled={updatingId === selectedApplication.id}
                onClick={() => changeStatus(selectedApplication.id, 'Approved')}
              >
                <CheckCircle size={16} /> Approve
              </button>

              <button
                style={{ ...actionButtonStyle, background: '#fde8e7', color: '#c0392b' }}
                disabled={updatingId === selectedApplication.id}
                onClick={() => changeStatus(selectedApplication.id, 'Rejected')}
              >
                <XCircle size={16} /> Reject
              </button>

              <button
                style={{ ...actionButtonStyle, background: '#f2f2f2', color: '#555' }}
                onClick={() => deleteApplication(selectedApplication.id)}
              >
                <Trash2 size={16} /> Delete
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="admin-panel-card">
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '14px',
            marginBottom: '20px'
          }}>
            <h3>All Applications</h3>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                border: '1px solid #dddddd',
                borderRadius: '8px',
                padding: '8px 12px'
              }}>
                <Search size={17} />
                <input
                  type="search"
                  placeholder="Search applications..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  style={{
                    border: 'none',
                    outline: 'none',
                    minWidth: '150px',
                    maxWidth: '100%'
                  }}
                />
              </div>

              <select
                value={filter}
                onChange={e => setFilter(e.target.value)}
                style={{
                  padding: '9px 12px',
                  border: '1px solid #dddddd',
                  borderRadius: '8px'
                }}
              >
                <option value="All">All Status</option>
                <option value="Pending">Pending</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="admin-empty">
              <p>Loading applications...</p>
            </div>
          ) : filteredApplications.length === 0 ? (
            <div className="admin-empty">
              <FileText size={30} />
              <h4>No Applications Found</h4>
              <p>Submitted applications will appear here.</p>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table
                className="notice-admin-table"
                style={{ width: '100%', minWidth: '720px' }}
              >
                <thead>
                  <tr>
                    <th>Applicant</th>
                    <th>Application</th>
                    <th>Date</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredApplications.map(item => (
                    <tr key={item.id}>
                      <td>
                        <strong>{item.applicantName}</strong>
                        <small style={{ display: 'block' }}>{item.phone}</small>
                      </td>

                      <td>
                        <strong>{item.applicationTitle}</strong>
                        <small style={{ display: 'block' }}>
                          {item.applicationType}
                        </small>
                      </td>

                      <td>{formatDate(item.createdAt)}</td>

                      <td>
                        <span style={{
                          ...statusStyle(item.status),
                          padding: '5px 10px',
                          borderRadius: '20px',
                          fontSize: '12px'
                        }}>
                          {item.status || 'Pending'}
                        </span>
                      </td>

                      <td>
                        <button
                          type="button"
                          title="View Details"
                          onClick={() => setSelectedApplication(item)}
                          style={{
                            ...actionButtonStyle,
                            background: '#eaf0eb',
                            color: '#315d43'
                          }}
                        >
                          <Eye size={16} /> View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// RESULTS MANAGEMENT
function ResultsManagement() {
  const emptyForm = {
    roll: '',
    name: '',
    exam: '',
    result: '',
    status: '',
    description: '',
    pdfUrl: '',
    published: false
  }

  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, 'results'),
      snapshot => {
        const data = snapshot.docs.map(item => ({
          id: item.id,
          ...item.data()
        }))

        data.sort((a, b) =>
          (b.createdAt?.toMillis?.() || 0) -
          (a.createdAt?.toMillis?.() || 0)
        )

        setResults(data)
        setLoading(false)
        setError('')
      },
      err => {
        console.error('Results loading error:', err)
        setError('ফলাফল লোড করা যায়নি। Firestore Rules পরীক্ষা করুন।')
        setLoading(false)
      }
    )

    return () => unsubscribe()
  }, [])

  const publishedCount = results.filter(
    item => item.published === true
  ).length

  const draftCount = results.length - publishedCount

  const filteredResults = results.filter(item => {
    const matchesSearch = [
      item.roll,
      item.name,
      item.exam,
      item.result
    ].join(' ').toLowerCase().includes(search.toLowerCase())

    const matchesFilter =
      filter === 'All' ||
      (filter === 'Published' && item.published === true) ||
      (filter === 'Draft' && item.published !== true)

    return matchesSearch && matchesFilter
  })

  function handleFormChange(e) {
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

  function editResult(item) {
    setForm({
      roll: item.roll || '',
      name: item.name || '',
      exam: item.exam || '',
      result: item.result || '',
      status: item.status || '',
      description: item.description || '',
      pdfUrl: item.pdfUrl || '',
      published: item.published === true
    })

    setEditingId(item.id)
    setError('')
    setSuccess('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function saveResult(e) {
    e.preventDefault()
    setError('')
    setSuccess('')

    const rollValue = form.roll.trim()
    const nameValue = form.name.trim()
    const examValue = form.exam.trim()
    const resultValue = form.result.trim()

    if (!rollValue || !nameValue || !examValue || !resultValue) {
      setError('Roll, Name, Exam এবং Result পূরণ করা বাধ্যতামূলক।')
      return
    }

    if (form.pdfUrl.trim()) {
      try {
        const url = new URL(form.pdfUrl.trim())

        if (url.protocol !== 'http:' && url.protocol !== 'https:') {
          throw new Error('Invalid URL')
        }
      } catch {
        setError('সঠিক PDF URL দিন। URL অবশ্যই https:// অথবা http:// দিয়ে শুরু হবে।')
        return
      }
    }

    setSaving(true)

    const resultData = {
      roll: rollValue,
      name: nameValue,
      exam: examValue,
      result: resultValue,
      status: form.status.trim(),
      description: form.description.trim(),
      pdfUrl: form.pdfUrl.trim(),
      published: form.published
    }

    try {
      if (editingId) {
        await updateDoc(doc(db, 'results', editingId), {
          ...resultData,
          updatedAt: serverTimestamp()
        })

        setSuccess('ফলাফল সফলভাবে Update হয়েছে।')
      } else {
        await addDoc(collection(db, 'results'), {
          ...resultData,
          createdAt: serverTimestamp()
        })

        setSuccess('নতুন ফলাফল সফলভাবে যোগ হয়েছে।')
      }

      setForm(emptyForm)
      setEditingId(null)
    } catch (err) {
      console.error('Save result error:', err)
      setError('ফলাফল Save করা যায়নি। Firebase Rules পরীক্ষা করুন।')
    } finally {
      setSaving(false)
    }
  }

  async function togglePublish(item) {
    setError('')
    setSuccess('')

    try {
      await updateDoc(doc(db, 'results', item.id), {
        published: item.published !== true,
        updatedAt: serverTimestamp()
      })

      setSuccess(
        item.published === true
          ? 'ফলাফল Unpublish করা হয়েছে।'
          : 'ফলাফল Public Results পেজে প্রকাশিত হয়েছে।'
      )
    } catch (err) {
      console.error('Publish result error:', err)
      setError('Publish Status পরিবর্তন করা যায়নি।')
    }
  }

  async function removeResult(id) {
    const confirmed = window.confirm(
      'আপনি কি এই ফলাফলটি স্থায়ীভাবে Delete করতে চান?'
    )

    if (!confirmed) return

    setError('')
    setSuccess('')

    try {
      await deleteDoc(doc(db, 'results', id))

      if (editingId === id) resetForm()

      setSuccess('ফলাফল Delete করা হয়েছে।')
    } catch (err) {
      console.error('Delete result error:', err)
      setError('ফলাফল Delete করা যায়নি।')
    }
  }

  const resultThStyle = {
    padding: '17px 20px',
    textAlign: 'left',
    verticalAlign: 'middle',
    whiteSpace: 'nowrap'
  }

  const resultTdStyle = {
    padding: '18px 20px',
    textAlign: 'left',
    verticalAlign: 'middle',
    lineHeight: '1.6'
  }

  return (
    <div>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '15px',
        marginBottom: '22px'
      }}>
        <div>
          <h2>Results Management</h2>
          <p>Add, edit and publish examination results.</p>
        </div>

        <span style={{ color: '#718078', fontSize: '14px' }}>
          {results.length} Total Results
        </span>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(145px, 1fr))',
        gap: '15px',
        marginBottom: '22px'
      }}>
        {[
          { title: 'Total Results', value: results.length, icon: FileText },
          { title: 'Published', value: publishedCount, icon: Globe },
          { title: 'Drafts', value: draftCount, icon: Clock }
        ].map(item => {
          const Icon = item.icon

          return (
            <div className="admin-stat-card" key={item.title}>
              <div className="admin-stat-icon">
                <Icon size={22} />
              </div>
              <p>{item.title}</p>
              <h2>{item.value}</h2>
            </div>
          )
        })}
      </div>

      {error && (
        <p role="alert" style={{ color: '#c0392b', margin: '12px 0' }}>
          {error}
        </p>
      )}

      {success && (
        <p role="status" style={{ color: '#218653', margin: '12px 0' }}>
          {success}
        </p>
      )}

      <div className="admin-panel-card" style={{ marginBottom: '22px' }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
          marginBottom: '20px'
        }}>
          <h3>{editingId ? 'Edit Result' : 'Add New Result'}</h3>

          {editingId && (
            <button
              className="admin-add-btn"
              type="button"
              onClick={resetForm}
            >
              <X size={16} /> Cancel Edit
            </button>
          )}
        </div>

        <form onSubmit={saveResult}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '16px'
          }}>
            {[
              { label: 'Roll Number *', name: 'roll', placeholder: 'PA-2026-001' },
              { label: 'Student Name *', name: 'name', placeholder: 'Student full name' },
              { label: 'Exam Name *', name: 'exam', placeholder: 'Annual Examination 2026' },
              { label: 'Result / Marks *', name: 'result', placeholder: 'Example: 85% / Pass' },
              { label: 'Status', name: 'status', placeholder: 'Example: Passed / First Division' }
            ].map(field => (
              <label
                key={field.name}
                style={{ display: 'block', fontSize: '14px' }}
              >
                <strong style={{ display: 'block', marginBottom: '8px' }}>
                  {field.label}
                </strong>

                <input
                  name={field.name}
                  value={form[field.name]}
                  onChange={handleFormChange}
                  placeholder={field.placeholder}
                  required={field.name !== 'status'}
                  style={{
                    width: '100%',
                    padding: '11px 12px',
                    border: '1px solid #dddddd',
                    borderRadius: '8px',
                    boxSizing: 'border-box'
                  }}
                />
              </label>
            ))}

            <label style={{ display: 'block', fontSize: '14px' }}>
              <strong style={{ display: 'block', marginBottom: '8px' }}>
                PDF URL (Optional)
              </strong>

              <input
                name="pdfUrl"
                type="url"
                value={form.pdfUrl}
                onChange={handleFormChange}
                placeholder="https://example.com/result.pdf"
                style={{
                  width: '100%',
                  padding: '11px 12px',
                  border: '1px solid #dddddd',
                  borderRadius: '8px',
                  boxSizing: 'border-box'
                }}
              />
            </label>

            <label style={{
              display: 'block',
              fontSize: '14px',
              gridColumn: '1 / -1'
            }}>
              <strong style={{ display: 'block', marginBottom: '8px' }}>
                Description (Optional)
              </strong>

              <textarea
                name="description"
                value={form.description}
                onChange={handleFormChange}
                rows="3"
                placeholder="Additional information about this examination result..."
                style={{
                  width: '100%',
                  padding: '11px 12px',
                  border: '1px solid #dddddd',
                  borderRadius: '8px',
                  boxSizing: 'border-box',
                  resize: 'vertical'
                }}
              />
            </label>
          </div>

          <label style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            marginTop: '18px',
            cursor: 'pointer'
          }}>
            <input
              type="checkbox"
              name="published"
              checked={form.published}
              onChange={handleFormChange}
            />

            <span>
              <strong>Publish this result</strong>
              <small style={{ display: 'block', color: '#777' }}>
                Published results will be visible on the public Results page.
              </small>
            </span>
          </label>

          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '10px',
            marginTop: '20px'
          }}>
            <button
              type="submit"
              className="admin-add-btn"
              disabled={saving}
            >
              <Save size={17} />
              {saving
                ? 'Saving...'
                : editingId
                  ? 'Update Result'
                  : 'Save Result'}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                style={{
                  ...actionButtonStyle,
                  background: '#f2f2f2',
                  color: '#555'
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="admin-panel-card">
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '14px',
          marginBottom: '20px'
        }}>
          <h3>All Examination Results</h3>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              border: '1px solid #dddddd',
              borderRadius: '8px',
              padding: '8px 12px'
            }}>
              <Search size={17} />

              <input
                type="search"
                placeholder="Search results..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                style={{
                  border: 'none',
                  outline: 'none',
                  minWidth: '140px'
                }}
              />
            </div>

            <select
              value={filter}
              onChange={e => setFilter(e.target.value)}
              style={{
                padding: '9px 12px',
                border: '1px solid #dddddd',
                borderRadius: '8px'
              }}
            >
              <option value="All">All Results</option>
              <option value="Published">Published</option>
              <option value="Draft">Drafts</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="admin-empty">
            <p>Loading results...</p>
          </div>
        ) : filteredResults.length === 0 ? (
          <div className="admin-empty">
            <Award size={30} />
            <h4>No Results Found</h4>
            <p>New examination results will appear here.</p>
          </div>
        ) : (
          <div style={{
            width: '100%',
            overflowX: 'auto',
            paddingBottom: '8px'
          }}>
            <table
              className="notice-admin-table"
              style={{
                width: '100%',
                minWidth: '1050px',
                tableLayout: 'auto',
                borderCollapse: 'separate',
                borderSpacing: '0 8px'
              }}
            >
              <thead>
                <tr>
                  <th style={{ ...resultThStyle, minWidth: '170px' }}>Student</th>
                  <th style={{ ...resultThStyle, minWidth: '150px' }}>Roll Number</th>
                  <th style={{ ...resultThStyle, minWidth: '190px' }}>Examination</th>
                  <th style={{ ...resultThStyle, minWidth: '150px' }}>Result</th>
                  <th style={{ ...resultThStyle, minWidth: '130px' }}>Visibility</th>
                  <th style={{ ...resultThStyle, minWidth: '300px' }}>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredResults.map(item => (
                  <tr key={item.id}>
                    <td style={resultTdStyle}>
                      <strong>{item.name}</strong>
                    </td>

                    <td style={{ ...resultTdStyle, whiteSpace: 'nowrap' }}>
                      {item.roll}
                    </td>

                    <td style={resultTdStyle}>
                      {item.exam}
                    </td>

                    <td style={resultTdStyle}>
                      <strong>{item.result}</strong>

                      {item.status && (
                        <small style={{ display: 'block', marginTop: '4px' }}>
                          {item.status}
                        </small>
                      )}
                    </td>

                    <td style={resultTdStyle}>
                      <span style={{
                        background: item.published ? '#e1f5e9' : '#fff4d6',
                        color: item.published ? '#218653' : '#9a6b00',
                        padding: '6px 12px',
                        borderRadius: '20px',
                        fontSize: '12px',
                        whiteSpace: 'nowrap',
                        display: 'inline-block'
                      }}>
                        {item.published ? 'Published' : 'Draft'}
                      </span>
                    </td>

                    <td style={resultTdStyle}>
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'flex-start',
                        gap: '10px',
                        flexWrap: 'nowrap',
                        whiteSpace: 'nowrap'
                      }}>
                        <button
                          type="button"
                          title="Edit Result"
                          onClick={() => editResult(item)}
                          style={{
                            ...actionButtonStyle,
                            background: '#eaf0eb',
                            color: '#315d43',
                            padding: '9px 13px',
                            flexShrink: 0
                          }}
                        >
                          <Edit size={15} /> Edit
                        </button>

                        <button
                          type="button"
                          title={item.published ? 'Unpublish' : 'Publish'}
                          onClick={() => togglePublish(item)}
                          style={{
                            ...actionButtonStyle,
                            background: item.published ? '#fff4d6' : '#e1f5e9',
                            color: item.published ? '#9a6b00' : '#218653',
                            padding: '9px 13px',
                            flexShrink: 0
                          }}
                        >
                          {item.published ? <EyeOff size={15} /> : <Eye size={15} />}
                          {item.published ? 'Unpublish' : 'Publish'}
                        </button>

                        <button
                          type="button"
                          title="Delete Result"
                          onClick={() => removeResult(item.id)}
                          style={{
                            ...actionButtonStyle,
                            background: '#fde8e7',
                            color: '#c0392b',
                            padding: '9px 13px',
                            flexShrink: 0
                          }}
                        >
                          <Trash2 size={15} /> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

// MAIN ADMIN
export default function Admin() {
  const [active, setActive] = useState('Dashboard')
  const [menuOpen, setMenuOpen] = useState(false)

  const [user, setUser] = useState(null)
  const [checkingAuth, setCheckingAuth] = useState(true)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loginError, setLoginError] = useState('')
  const [loggingIn, setLoggingIn] = useState(false)

  const [noticeCount, setNoticeCount] = useState(0)
  const [applicationCount, setApplicationCount] = useState(0)
  const [resultCount, setResultCount] = useState(0)
  const [memberCount, setMemberCount] = useState(0)

  const [recentActivities, setRecentActivities] = useState([])
  const [activityLoading, setActivityLoading] = useState(true)
  const [activityError, setActivityError] = useState('')

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async currentUser => {
      if (currentUser && currentUser.uid !== ADMIN_UID) {
        await signOut(auth)
        setUser(null)
        setLoginError('এই Account-এর Admin Access নেই।')
      } else {
        setUser(currentUser)
      }

      setCheckingAuth(false)
    })

    return () => unsubscribe()
  }, [])

  // DASHBOARD COUNTS
  useEffect(() => {
    if (!user) return

    const unsubscribeNotices = onSnapshot(
      collection(db, 'notices'),
      snapshot => setNoticeCount(snapshot.size),
      error => console.error('Notice count error:', error)
    )

    const unsubscribeApplications = onSnapshot(
      collection(db, 'applications'),
      snapshot => setApplicationCount(snapshot.size),
      error => console.error('Application count error:', error)
    )

    const unsubscribeResults = onSnapshot(
      collection(db, 'results'),
      snapshot => {
        setResultCount(
          snapshot.docs.filter(item => item.data().published === true).length
        )
      },
      error => console.error('Result count error:', error)
    )

    const unsubscribeMembers = onSnapshot(
      collection(db, 'members'),
      snapshot => setMemberCount(snapshot.size),
      error => console.error('Member count error:', error)
    )

    return () => {
      unsubscribeNotices()
      unsubscribeApplications()
      unsubscribeResults()
      unsubscribeMembers()
    }
  }, [user])

  // LIVE RECENT ACTIVITY
  useEffect(() => {
    if (!user) {
      setRecentActivities([])
      setActivityLoading(false)
      return
    }

    let noticeActivities = []
    let applicationActivities = []
    let resultActivities = []

    let loadedCollections = 0
    let hasError = false

    function updateRecentActivities() {
      const combined = [
        ...noticeActivities,
        ...applicationActivities,
        ...resultActivities
      ]

      combined.sort((a, b) => b.timestampMillis - a.timestampMillis)
      setRecentActivities(combined.slice(0, 8))
    }

    function markLoaded() {
      loadedCollections += 1

      if (loadedCollections >= 3) {
        setActivityLoading(false)
      }
    }

    function handleActivityError(label, error) {
      console.error(`${label} activity error:`, error)

      if (!hasError) {
        hasError = true
        setActivityError('কিছু Recent Activity লোড করা যায়নি।')
      }

      markLoaded()
    }

    const unsubscribeNotices = onSnapshot(
      collection(db, 'notices'),
      snapshot => {
        noticeActivities = []

        snapshot.docs.forEach(item => {
          const data = item.data()
          const title =
            data.title ||
            data.noticeTitle ||
            data.heading ||
            data.subject ||
            'নতুন Notice'

          const createdMillis = getTimestampMillis(data.createdAt)
          const updatedMillis = getTimestampMillis(data.updatedAt)

          if (createdMillis) {
            noticeActivities.push({
              id: `notice-created-${item.id}`,
              type: 'notice',
              title: 'Notice Added',
              description: `"${title}" Notice তৈরি করা হয়েছে।`,
              timestamp: data.createdAt,
              timestampMillis: createdMillis
            })
          }

          if (updatedMillis && updatedMillis !== createdMillis) {
            noticeActivities.push({
              id: `notice-updated-${item.id}`,
              type: 'notice',
              title: 'Notice Updated',
              description: `"${title}" Notice Update করা হয়েছে।`,
              timestamp: data.updatedAt,
              timestampMillis: updatedMillis
            })
          }
        })

        updateRecentActivities()
        markLoaded()
      },
      error => handleActivityError('Notice', error)
    )

    const unsubscribeApplications = onSnapshot(
      collection(db, 'applications'),
      snapshot => {
        applicationActivities = []

        snapshot.docs.forEach(item => {
          const data = item.data()
          const applicantName = data.applicantName || 'একজন আবেদনকারী'

          const createdMillis = getTimestampMillis(data.createdAt)
          const updatedMillis = getTimestampMillis(data.updatedAt)

          if (createdMillis) {
            applicationActivities.push({
              id: `application-created-${item.id}`,
              type: 'application',
              title: 'New Application',
              description: `${applicantName} নতুন আবেদন জমা দিয়েছেন।`,
              timestamp: data.createdAt,
              timestampMillis: createdMillis
            })
          }

          if (updatedMillis && updatedMillis !== createdMillis) {
            applicationActivities.push({
              id: `application-updated-${item.id}`,
              type: 'application',
              title: 'Application Status Updated',
              description: `${applicantName}-এর আবেদনের Status পরিবর্তন হয়েছে: ${data.status || 'Updated'}।`,
              timestamp: data.updatedAt,
              timestampMillis: updatedMillis
            })
          }
        })

        updateRecentActivities()
        markLoaded()
      },
      error => handleActivityError('Application', error)
    )

    const unsubscribeResults = onSnapshot(
      collection(db, 'results'),
      snapshot => {
        resultActivities = []

        snapshot.docs.forEach(item => {
          const data = item.data()
          const studentName = data.name || 'একজন শিক্ষার্থী'
          const examName = data.exam || 'Examination'

          const createdMillis = getTimestampMillis(data.createdAt)
          const updatedMillis = getTimestampMillis(data.updatedAt)

          if (createdMillis) {
            resultActivities.push({
              id: `result-created-${item.id}`,
              type: 'result',
              title: 'New Result Added',
              description: `${studentName}-এর ${examName} ফলাফল যোগ করা হয়েছে।`,
              timestamp: data.createdAt,
              timestampMillis: createdMillis
            })
          }

          if (updatedMillis && updatedMillis !== createdMillis) {
            resultActivities.push({
              id: `result-updated-${item.id}`,
              type: 'result',
              title: 'Result Updated',
              description: `${studentName}-এর ${examName} ফলাফল Update করা হয়েছে।`,
              timestamp: data.updatedAt,
              timestampMillis: updatedMillis
            })
          }
        })

        updateRecentActivities()
        markLoaded()
      },
      error => handleActivityError('Result', error)
    )

    return () => {
      unsubscribeNotices()
      unsubscribeApplications()
      unsubscribeResults()
    }
  }, [user])

  async function handleLogin(e) {
    e.preventDefault()
    setLoginError('')
    setLoggingIn(true)

    try {
      const result = await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password
      )

      if (result.user.uid !== ADMIN_UID) {
        await signOut(auth)
        setLoginError('এই Account-এর Admin Access অনুমোদিত নয়।')
      }
    } catch (error) {
      console.error(error)

      if (
        error.code === 'auth/invalid-credential' ||
        error.code === 'auth/wrong-password' ||
        error.code === 'auth/user-not-found'
      ) {
        setLoginError('Email অথবা Password সঠিক নয়।')
      } else if (error.code === 'auth/too-many-requests') {
        setLoginError('অনেকবার চেষ্টা হয়েছে। কিছুক্ষণ পরে চেষ্টা করুন।')
      } else {
        setLoginError('Login করা যায়নি। Firebase Configuration পরীক্ষা করুন।')
      }
    } finally {
      setLoggingIn(false)
    }
  }

  async function handleLogout() {
    try {
      await signOut(auth)
      setActive('Dashboard')
    } catch (error) {
      console.error('Logout error:', error)
      alert('Logout করা যায়নি। আবার চেষ্টা করুন।')
    }
  }

  const stats = [
    { title: 'Total Notices', value: String(noticeCount), icon: Bell },
    { title: 'Applications', value: String(applicationCount), icon: FileText },
    { title: 'Published Results', value: String(resultCount), icon: Award },
    { title: 'Registered Users', value: String(memberCount), icon: Users }
  ]

  const quickActions = [
    {
      title: 'Manage Notices',
      description: 'Create, edit and publish important notices.',
      icon: Bell,
      color: '#218653',
      background: 'linear-gradient(135deg, #e5f5eb, #f5fbf6)',
      action: () => setActive('Notices'),
      label: 'Open Notice Manager'
    },
    {
      title: 'View Applications',
      description: 'Check and manage submitted applications.',
      icon: FileText,
      color: '#4169a8',
      background: 'linear-gradient(135deg, #eaf0fb, #f6f8fd)',
      action: () => setActive('Applications'),
      label: 'View Applications'
    },
    {
      title: 'Add New Result',
      description: 'Add, edit and publish examination results.',
      icon: Award,
      color: '#7652ad',
      background: 'linear-gradient(135deg, #f3edff, #faf7ff)',
      action: () => setActive('Results'),
      label: 'Open Results Manager'
    },
    {
      title: 'Manage Users',
      description: 'View and manage registered association users.',
      icon: Users,
      color: '#b17a25',
      background: 'linear-gradient(135deg, #fff4df, #fffbf2)',
      action: () => setActive('Users'),
      label: 'Open User Manager'
    }
  ]

  function getActivityIcon(type) {
    if (type === 'application') return FileText
    if (type === 'result') return Award
    return Bell
  }

  function getActivityColor(type) {
    if (type === 'application') {
      return { background: '#eaf0fb', color: '#4169a8' }
    }

    if (type === 'result') {
      return { background: '#f3edff', color: '#7652ad' }
    }

    return { background: '#e1f5e9', color: '#218653' }
  }

  if (checkingAuth) {
    return (
      <div className="admin-layout">
        <main className="admin-main">
          <section className="admin-content">
            <div className="admin-panel-card">
              <h3>Checking Admin Access...</h3>
              <p>Please wait.</p>
            </div>
          </section>
        </main>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="admin-layout">
        <main className="admin-main">
          <section className="admin-content">
            <div
              className="admin-panel-card"
              style={{
                maxWidth: '440px',
                margin: '70px auto',
                padding: '35px'
              }}
            >
              <div style={{ textAlign: 'center', marginBottom: '25px' }}>
                <img
                  src="/notices/prantik-logo.png"
                  alt="Prantik Logo"
                  style={{
                    width: '75px',
                    height: '75px',
                    objectFit: 'contain'
                  }}
                />

                <h2 style={{ marginTop: '15px' }}>Admin Login</h2>
                <p>Prantik Association Management Portal</p>
              </div>

              <form onSubmit={handleLogin}>
                <label>Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="Enter admin email"
                  required
                  autoComplete="username"
                  style={{ width: '100%', marginBottom: '18px' }}
                />

                <label>Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Enter password"
                  required
                  autoComplete="current-password"
                  style={{ width: '100%', marginBottom: '18px' }}
                />

                {loginError && (
                  <p style={{ color: '#c0392b', marginBottom: '15px' }}>
                    {loginError}
                  </p>
                )}

                <button
                  type="submit"
                  className="admin-add-btn"
                  disabled={loggingIn}
                  style={{
                    width: '100%',
                    justifyContent: 'center'
                  }}
                >
                  <Lock size={17} />
                  {loggingIn ? 'Signing in...' : 'Login to Dashboard'}
                </button>
              </form>
            </div>
          </section>
        </main>
      </div>
    )
  }

  return (
    <div className="admin-layout">
      <aside className={`admin-sidebar ${menuOpen ? 'open' : ''}`}>
        <div className="admin-brand">
          <img src="/notices/prantik-logo.png" alt="Prantik Logo" />

          <div>
            <strong>প্রান্তিক অ্যাসোসিয়েশন</strong>
            <small>ADMIN PANEL</small>
          </div>

          <button
            className="admin-close"
            onClick={() => setMenuOpen(false)}
          >
            <X />
          </button>
        </div>

        <p className="admin-menu-label">MAIN MENU</p>

        {menuItems.map(({ name, icon: Icon }) => (
          <button
            key={name}
            className={`admin-menu-item ${active === name ? 'selected' : ''}`}
            onClick={() => {
              setActive(name)
              setMenuOpen(false)
            }}
          >
            <Icon size={19} />
            {name}
          </button>
        ))}

        <button
          className="admin-sidebar-bottom"
          onClick={handleLogout}
          style={{
            width: '100%',
            border: 'none',
            cursor: 'pointer',
            background: 'transparent',
            textAlign: 'left'
          }}
        >
          <LogOut size={18} />
          <span>Logout</span>
        </button>
      </aside>

      <main className="admin-main">
        <header className="admin-header">
          <button
            className="admin-menu-toggle"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <Menu />
          </button>

          <div>
            <h2>{active}</h2>
            <p>Prantik Association Management Portal</p>
          </div>

          <div className="admin-profile">
            <span>Admin</span>
            <div>A</div>
          </div>
        </header>

        <section className="admin-content">
          {active === 'Notices' ? (
            <NoticeManagement />
          ) : active === 'Notifications' ? (
            <NotificationManagement />
          ) : active === 'Applications' ? (
            <ApplicationManagement />
          ) : active === 'Results' ? (
            <ResultsManagement />
          ) : active === 'Users' ? (
            <UsersManagement />
          ) : active === 'Settings' ? (
            <SettingsManagement />
          ) : active === 'Dashboard' ? (
            <>
              <div className="admin-welcome">
                <div>
                  <span>WELCOME BACK</span>
                  <h1>Admin Dashboard</h1>
                  <p>Manage your association website from one place.</p>
                </div>

                <button
                  className="admin-add-btn"
                  onClick={() => setActive('Notices')}
                >
                  <Plus size={17} /> Manage Notices
                </button>
              </div>

              <div className="admin-stats">
                {stats.map(({ title, value, icon: Icon }) => (
                  <div className="admin-stat-card" key={title}>
                    <div className="admin-stat-icon">
                      <Icon size={22} />
                    </div>
                    <p>{title}</p>
                    <h2>{value}</h2>
                  </div>
                ))}
              </div>

              <DashboardAnalytics />

              {/* PREMIUM QUICK ACTIONS */}
              <section className="admin-quick-actions">
                <div className="admin-quick-heading">
                  <div>
                    <span className="admin-quick-eyebrow">QUICK ACCESS</span>
                    <h3>Quick Actions</h3>
                    <p>Access your important management tools instantly.</p>
                  </div>

                  <div className="admin-quick-heading-icon">
                    <Plus size={22} />
                  </div>
                </div>

                <div className="admin-quick-grid">
                  {quickActions.map((item, index) => {
                    const Icon = item.icon

                    return (
                      <button
                        type="button"
                        key={item.title}
                        className="admin-quick-card"
                        onClick={() => {
                          item.action()
                          setMenuOpen(false)
                        }}
                        style={{
                          '--quick-color': item.color,
                          '--quick-background': item.background,
                          '--quick-delay': `${index * 100}ms`
                        }}
                      >
                        <div className="admin-quick-card-top">
                          <div className="admin-quick-icon">
                            <Icon size={25} strokeWidth={2} />
                          </div>

                          <span className="admin-quick-arrow">↗</span>
                        </div>

                        <div className="admin-quick-card-content">
                          <h4>{item.title}</h4>
                          <p>{item.description}</p>
                        </div>

                        <div className="admin-quick-card-footer">
                          <span>{item.label}</span>
                          <span className="admin-quick-footer-arrow">→</span>
                        </div>
                      </button>
                    )
                  })}
                </div>
              </section>

              <style>{`
                .admin-quick-actions {
                  margin: 26px 0;
                  padding: 24px;
                  background: #ffffff;
                  border: 1px solid #e8eee9;
                  border-radius: 20px;
                  box-shadow: 0 8px 28px rgba(27, 65, 45, 0.045);
                  overflow: hidden;
                }

                .admin-quick-heading {
                  display: flex;
                  justify-content: space-between;
                  align-items: center;
                  gap: 15px;
                  margin-bottom: 22px;
                }

                .admin-quick-eyebrow {
                  display: inline-block;
                  color: #548064;
                  font-size: 10px;
                  font-weight: 800;
                  letter-spacing: 2px;
                  margin-bottom: 7px;
                }

                .admin-quick-heading h3 {
                  color: #214632;
                  font-size: 21px;
                  font-weight: 800;
                  margin: 0;
                }

                .admin-quick-heading p {
                  color: #7b8b80;
                  font-size: 13px;
                  margin: 6px 0 0;
                }

                .admin-quick-heading-icon {
                  width: 44px;
                  height: 44px;
                  display: flex;
                  align-items: center;
                  justify-content: center;
                  border-radius: 14px;
                  color: #276344;
                  background: #e9f4ec;
                }

                .admin-quick-grid {
                  display: grid;
                  grid-template-columns: repeat(4, minmax(0, 1fr));
                  gap: 16px;
                }

                .admin-quick-card {
                  position: relative;
                  display: flex;
                  flex-direction: column;
                  align-items: stretch;
                  min-width: 0;
                  min-height: 205px;
                  padding: 19px;
                  text-align: left;
                  border: 1px solid rgba(40, 75, 52, 0.09);
                  border-radius: 17px;
                  background: var(--quick-background);
                  color: #254535;
                  cursor: pointer;
                  overflow: hidden;
                  isolation: isolate;
                  animation: adminQuickEnter 0.55s ease both;
                  animation-delay: var(--quick-delay);
                  transition:
                    transform 0.3s ease,
                    box-shadow 0.3s ease,
                    border-color 0.3s ease;
                }

                .admin-quick-card::before {
                  content: '';
                  position: absolute;
                  top: -70%;
                  left: -100%;
                  width: 65%;
                  height: 240%;
                  background: linear-gradient(
                    90deg,
                    transparent,
                    rgba(255,255,255,0.55),
                    transparent
                  );
                  transform: rotate(25deg);
                  transition: left 0.65s ease;
                  z-index: -1;
                  pointer-events: none;
                }

                .admin-quick-card:hover {
                  transform: translateY(-7px) scale(1.015);
                  border-color: var(--quick-color);
                  box-shadow: 0 15px 32px rgba(34, 68, 47, 0.13);
                }

                .admin-quick-card:hover::before {
                  left: 140%;
                }

                .admin-quick-card:focus-visible {
                  outline: 3px solid var(--quick-color);
                  outline-offset: 3px;
                }

                .admin-quick-card-top {
                  display: flex;
                  align-items: center;
                  justify-content: space-between;
                  margin-bottom: 19px;
                }

                .admin-quick-icon {
                  width: 49px;
                  height: 49px;
                  display: flex;
                  align-items: center;
                  justify-content: center;
                  border-radius: 15px;
                  color: var(--quick-color);
                  background: rgba(255,255,255,0.8);
                  box-shadow: 0 5px 14px rgba(0,0,0,0.045);
                  transition: transform 0.35s ease;
                }

                .admin-quick-card:hover .admin-quick-icon {
                  transform: rotate(-8deg) scale(1.1);
                }

                .admin-quick-arrow {
                  color: var(--quick-color);
                  font-size: 23px;
                  opacity: 0.65;
                  transition: transform 0.3s ease;
                }

                .admin-quick-card:hover .admin-quick-arrow {
                  transform: translate(4px, -4px);
                  opacity: 1;
                }

                .admin-quick-card-content {
                  flex: 1;
                }

                .admin-quick-card-content h4 {
                  color: #254535;
                  font-size: 16px;
                  font-weight: 800;
                  margin: 0 0 8px;
                }

                .admin-quick-card-content p {
                  color: #748278;
                  font-size: 12px;
                  line-height: 1.7;
                  margin: 0;
                }

                .admin-quick-card-footer {
                  display: flex;
                  align-items: center;
                  justify-content: space-between;
                  gap: 8px;
                  padding-top: 15px;
                  margin-top: 15px;
                  border-top: 1px solid rgba(50, 80, 58, 0.1);
                  color: var(--quick-color);
                  font-size: 11px;
                  font-weight: 800;
                }

                .admin-quick-footer-arrow {
                  font-size: 18px;
                  transition: transform 0.25s ease;
                }

                .admin-quick-card:hover .admin-quick-footer-arrow {
                  transform: translateX(5px);
                }

                @keyframes adminQuickEnter {
                  from {
                    opacity: 0;
                    transform: translateY(18px);
                  }
                  to {
                    opacity: 1;
                    transform: translateY(0);
                  }
                }

                @media (max-width: 1100px) {
                  .admin-quick-grid {
                    grid-template-columns: repeat(2, minmax(0, 1fr));
                  }
                }

                @media (max-width: 600px) {
                  .admin-quick-actions {
                    padding: 17px;
                    margin: 20px 0;
                    border-radius: 16px;
                  }

                  .admin-quick-grid {
                    grid-template-columns: 1fr;
                    gap: 12px;
                  }

                  .admin-quick-card {
                    min-height: 175px;
                    padding: 17px;
                  }

                  .admin-quick-heading h3 {
                    font-size: 19px;
                  }

                  .admin-quick-heading p {
                    font-size: 12px;
                  }
                }

                @media (prefers-reduced-motion: reduce) {
                  .admin-quick-card,
                  .admin-quick-icon,
                  .admin-quick-arrow,
                  .admin-quick-footer-arrow {
                    animation: none !important;
                    transition: none !important;
                  }
                }
              `}</style>

              {/* RECENT ACTIVITY */}
              <div className="admin-panel-card">
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '12px',
                  marginBottom: '18px'
                }}>
                  <div>
                    <h3>Recent Activity</h3>
                    <p style={{
                      color: '#7a887f',
                      fontSize: '13px',
                      marginTop: '5px'
                    }}>
                      Latest updates from your website
                    </p>
                  </div>

                  <span style={{
                    background: '#eaf2ec',
                    color: '#315d43',
                    borderRadius: '20px',
                    padding: '6px 12px',
                    fontSize: '12px',
                    fontWeight: 700
                  }}>
                    {recentActivities.length} Activities
                  </span>
                </div>

                {activityLoading ? (
                  <div className="admin-empty">
                    <Clock size={28} />
                    <h4>Loading Recent Activity...</h4>
                    <p>Fetching the latest updates from Firestore.</p>
                  </div>
                ) : recentActivities.length === 0 ? (
                  <div className="admin-empty">
                    <Bell size={30} />
                    <h4>No recent activity</h4>
                    <p>New applications, notices and results will appear here.</p>
                  </div>
                ) : (
                  <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0'
                  }}>
                    {recentActivities.map((activity, index) => {
                      const ActivityIcon = getActivityIcon(activity.type)
                      const iconColors = getActivityColor(activity.type)

                      return (
                        <div
                          key={activity.id}
                          style={{
                            display: 'flex',
                            alignItems: 'flex-start',
                            gap: '14px',
                            padding: '17px 5px',
                            borderBottom:
                              index !== recentActivities.length - 1
                                ? '1px solid #edf0ed'
                                : 'none'
                          }}
                        >
                          <div style={{
                            width: '43px',
                            height: '43px',
                            minWidth: '43px',
                            borderRadius: '13px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            ...iconColors
                          }}>
                            <ActivityIcon size={20} />
                          </div>

                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'flex-start',
                              gap: '10px',
                              flexWrap: 'wrap'
                            }}>
                              <strong style={{
                                color: '#254535',
                                fontSize: '14px'
                              }}>
                                {activity.title}
                              </strong>

                              <span style={{
                                color: '#87928b',
                                fontSize: '11px',
                                whiteSpace: 'nowrap'
                              }}>
                                {formatDate(activity.timestamp)}
                              </span>
                            </div>

                            <p style={{
                              color: '#718078',
                              fontSize: '13px',
                              lineHeight: '1.7',
                              marginTop: '5px',
                              overflowWrap: 'anywhere'
                            }}>
                              {activity.description}
                            </p>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}

                {activityError && (
                  <p role="alert" style={{
                    color: '#b45309',
                    fontSize: '12px',
                    marginTop: '12px'
                  }}>
                    {activityError}
                  </p>
                )}
              </div>
            </>
          ) : (
            <div className="admin-panel-card">
              <h3>{active}</h3>
              <div className="admin-empty">
                <Settings size={30} />
                <h4>{active} Management</h4>
                <p>This section will be connected in the next step.</p>
              </div>
            </div>
          )}

          <p className="admin-demo-note">
            Connected to Firebase Authentication and Cloud Firestore.
          </p>
        </section>
      </main>
    </div>
  )
}
