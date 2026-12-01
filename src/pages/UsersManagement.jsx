
import { useEffect, useState } from 'react'
import {
  Users, Search, Plus, Edit, Trash2, X, Save,
  CheckCircle, Clock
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

const cardStyle = {
  background: '#fff',
  borderRadius: '12px',
  padding: '20px',
  border: '1px solid #e9e9e9'
}

const buttonStyle = {
  border: 'none',
  borderRadius: '7px',
  padding: '8px 12px',
  cursor: 'pointer',
  display: 'inline-flex',
  alignItems: 'center',
  gap: '6px',
  fontSize: '13px'
}

const emptyForm = {
  name: '',
  phone: '',
  email: '',
  role: '',
  status: 'Active'
}

export default function UsersManagement() {
  const [members, setMembers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, 'members'),
      snapshot => {
        const data = snapshot.docs.map(item => ({
          id: item.id,
          ...item.data()
        }))

        data.sort((a, b) => {
          const dateA = a.createdAt?.toMillis?.() || 0
          const dateB = b.createdAt?.toMillis?.() || 0
          return dateB - dateA
        })

        setMembers(data)
        setLoading(false)
        setError('')
      },
      err => {
        console.error('Members loading error:', err)
        setError('সদস্যদের তথ্য লোড করা যায়নি। Firebase Rules পরীক্ষা করুন।')
        setLoading(false)
      }
    )

    return () => unsubscribe()
  }, [])

  const activeCount = members.filter(
    item => item.status === 'Active'
  ).length

  const inactiveCount = members.length - activeCount

  const filteredMembers = members.filter(item => {
    const text = [
      item.name,
      item.phone,
      item.email,
      item.role
    ].join(' ').toLowerCase()

    const matchesSearch = text.includes(search.toLowerCase())
    const matchesFilter =
      filter === 'All' || item.status === filter

    return matchesSearch && matchesFilter
  })

  function handleChange(e) {
    const { name, value } = e.target
    setForm(prev => ({ ...prev, [name]: value }))
  }

  function openAddForm() {
    setForm(emptyForm)
    setEditingId(null)
    setError('')
    setSuccess('')
    setShowForm(true)
  }

  function editMember(member) {
    setForm({
      name: member.name || '',
      phone: member.phone || '',
      email: member.email || '',
      role: member.role || '',
      status: member.status || 'Active'
    })

    setEditingId(member.id)
    setShowForm(true)
    setError('')
    setSuccess('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function closeForm() {
    setForm(emptyForm)
    setEditingId(null)
    setShowForm(false)
    setError('')
  }

  async function saveMember(e) {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!form.name.trim() || !form.phone.trim()) {
      setError('সদস্যের নাম এবং Mobile Number দেওয়া বাধ্যতামূলক।')
      return
    }

    if (form.email.trim()) {
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

      if (!emailPattern.test(form.email.trim())) {
        setError('সঠিক Email Address দিন।')
        return
      }
    }

    setSaving(true)

    const memberData = {
      name: form.name.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      role: form.role.trim(),
      status: form.status
    }

    try {
      if (editingId) {
        await updateDoc(doc(db, 'members', editingId), {
          ...memberData,
          updatedAt: serverTimestamp()
        })

        setSuccess('সদস্যের তথ্য Update হয়েছে।')
      } else {
        await addDoc(collection(db, 'members'), {
          ...memberData,
          createdAt: serverTimestamp()
        })

        setSuccess('নতুন সদস্য সফলভাবে যোগ হয়েছে।')
      }

      setForm(emptyForm)
      setEditingId(null)
      setShowForm(false)
    } catch (err) {
      console.error('Save member error:', err)
      setError('সদস্যের তথ্য Save করা যায়নি। Firebase Rules পরীক্ষা করুন।')
    } finally {
      setSaving(false)
    }
  }

  async function toggleStatus(member) {
    setError('')
    setSuccess('')

    const nextStatus =
      member.status === 'Active' ? 'Inactive' : 'Active'

    try {
      await updateDoc(doc(db, 'members', member.id), {
        status: nextStatus,
        updatedAt: serverTimestamp()
      })

      setSuccess(
        nextStatus === 'Active'
          ? 'সদস্যকে Active করা হয়েছে।'
          : 'সদস্যকে Inactive করা হয়েছে।'
      )
    } catch (err) {
      console.error('Member status error:', err)
      setError('সদস্যের Status পরিবর্তন করা যায়নি।')
    }
  }

  async function removeMember(id) {
    const confirmed = window.confirm(
      'আপনি কি এই সদস্যকে স্থায়ীভাবে Delete করতে চান?'
    )

    if (!confirmed) return

    setError('')
    setSuccess('')

    try {
      await deleteDoc(doc(db, 'members', id))

      if (editingId === id) closeForm()

      setSuccess('সদস্যকে Delete করা হয়েছে।')
    } catch (err) {
      console.error('Delete member error:', err)
      setError('সদস্যকে Delete করা যায়নি।')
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
          <h2>Member Management</h2>
          <p>Manage registered members of Prantik Association.</p>
        </div>

        <button className="admin-add-btn" onClick={openAddForm}>
          <Plus size={17} /> Add New Member
        </button>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(145px, 1fr))',
        gap: '15px',
        marginBottom: '22px'
      }}>
        {[
          { title: 'Total Members', value: members.length, icon: Users },
          { title: 'Active Members', value: activeCount, icon: CheckCircle },
          { title: 'Inactive Members', value: inactiveCount, icon: Clock }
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

      {showForm && (
        <div className="admin-panel-card" style={{ marginBottom: '22px' }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '12px',
            marginBottom: '20px'
          }}>
            <h3>{editingId ? 'Edit Member' : 'Add New Member'}</h3>

            <button
              type="button"
              onClick={closeForm}
              style={{
                ...buttonStyle,
                background: '#f2f2f2',
                color: '#555'
              }}
            >
              <X size={16} /> Close
            </button>
          </div>

          <form onSubmit={saveMember}>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '16px'
            }}>
              {[
                { label: 'Full Name *', name: 'name', placeholder: 'Enter member name' },
                { label: 'Mobile Number *', name: 'phone', placeholder: 'Enter mobile number' },
                { label: 'Email Address', name: 'email', placeholder: 'Enter email address' },
                { label: 'Designation / Role', name: 'role', placeholder: 'Example: General Member' }
              ].map(field => (
                <label key={field.name} style={{
                  display: 'block',
                  fontSize: '14px'
                }}>
                  <strong style={{
                    display: 'block',
                    marginBottom: '8px'
                  }}>
                    {field.label}
                  </strong>

                  <input
                    name={field.name}
                    type={field.name === 'email' ? 'email' : 'text'}
                    value={form[field.name]}
                    onChange={handleChange}
                    placeholder={field.placeholder}
                    required={field.name === 'name' || field.name === 'phone'}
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

              <label style={{
                display: 'block',
                fontSize: '14px'
              }}>
                <strong style={{
                  display: 'block',
                  marginBottom: '8px'
                }}>
                  Membership Status
                </strong>

                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                  style={{
                    width: '100%',
                    padding: '11px 12px',
                    border: '1px solid #dddddd',
                    borderRadius: '8px',
                    boxSizing: 'border-box'
                  }}
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </label>
            </div>

            <div style={{
              display: 'flex',
              gap: '10px',
              flexWrap: 'wrap',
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
                    ? 'Update Member'
                    : 'Save Member'}
              </button>

              <button
                type="button"
                onClick={closeForm}
                style={{
                  ...buttonStyle,
                  background: '#f2f2f2',
                  color: '#555'
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="admin-panel-card">
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '14px',
          marginBottom: '20px'
        }}>
          <h3>All Members</h3>

          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '10px'
          }}>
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
                placeholder="Search members..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                style={{
                  border: 'none',
                  outline: 'none',
                  minWidth: '140px',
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
              <option value="All">All Members</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="admin-empty">
            <p>Loading members...</p>
          </div>
        ) : filteredMembers.length === 0 ? (
          <div className="admin-empty">
            <Users size={30} />
            <h4>No Members Found</h4>
            <p>Add a new member to get started.</p>
          </div>
        ) : (
          <div style={{
            width: '100%',
            overflowX: 'auto',
            paddingBottom: '8px'
          }}>
            <table
              className="notice-admin-table"
              style={{ width: '100%', minWidth: '850px' }}
            >
              <thead>
                <tr>
                  <th>Member</th>
                  <th>Mobile</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredMembers.map(member => (
                  <tr key={member.id}>
                    <td><strong>{member.name}</strong></td>
                    <td>{member.phone}</td>
                    <td>{member.email || '—'}</td>
                    <td>{member.role || 'Member'}</td>

                    <td>
                      <span style={{
                        background: member.status === 'Active'
                          ? '#e1f5e9'
                          : '#fff4d6',
                        color: member.status === 'Active'
                          ? '#218653'
                          : '#9a6b00',
                        padding: '5px 10px',
                        borderRadius: '20px',
                        fontSize: '12px',
                        whiteSpace: 'nowrap'
                      }}>
                        {member.status || 'Active'}
                      </span>
                    </td>

                    <td>
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        flexWrap: 'nowrap',
                        whiteSpace: 'nowrap'
                      }}>
                        <button
                          type="button"
                          title="Edit Member"
                          onClick={() => editMember(member)}
                          style={{
                            ...buttonStyle,
                            background: '#eaf0eb',
                            color: '#315d43'
                          }}
                        >
                          <Edit size={15} /> Edit
                        </button>

                        <button
                          type="button"
                          title="Change Status"
                          onClick={() => toggleStatus(member)}
                          style={{
                            ...buttonStyle,
                            background: member.status === 'Active'
                              ? '#fff4d6'
                              : '#e1f5e9',
                            color: member.status === 'Active'
                              ? '#9a6b00'
                              : '#218653'
                          }}
                        >
                          {member.status === 'Active' ? 'Deactivate' : 'Activate'}
                        </button>

                        <button
                          type="button"
                          title="Delete Member"
                          onClick={() => removeMember(member.id)}
                          style={{
                            ...buttonStyle,
                            background: '#fde8e7',
                            color: '#c0392b'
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
