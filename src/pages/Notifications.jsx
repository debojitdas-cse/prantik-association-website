
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'

import {
  Bell,
  FileText,
  Award,
  CheckCheck,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  CircleDot,
  CheckCircle2,
  Inbox,
  Sparkles,
  Megaphone
} from 'lucide-react'

import {
  collection,
  onSnapshot,
  query,
  where
} from 'firebase/firestore'

import { db } from '../firebase'
import './Notifications.css'

const READ_STORAGE_KEY = 'prantik_read_notifications'

export default function Notifications() {
  const [notices, setNotices] = useState([])
  const [results, setResults] = useState([])
  const [adminNotifications, setAdminNotifications] = useState([])

  const [readIds, setReadIds] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem(READ_STORAGE_KEY) || '[]'
      )
    } catch {
      return []
    }
  })

  const [filter, setFilter] = useState('all')
  const [typeFilter, setTypeFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  // Live Firestore listeners
  useEffect(() => {
    let noticesLoaded = false
    let resultsLoaded = false
    let adminNotificationsLoaded = false

    const updateLoading = () => {
      if (
        noticesLoaded &&
        resultsLoaded &&
        adminNotificationsLoaded
      ) {
        setLoading(false)
      }
    }

    // Published Notices
    const noticesQuery = query(
      collection(db, 'notices'),
      where('published', '==', true)
    )

    const unsubscribeNotices = onSnapshot(
      noticesQuery,
      snapshot => {
        setNotices(
          snapshot.docs.map(item => ({
            id: item.id,
            type: 'notice',
            title: item.data().title || 'নতুন নোটিশ',
            description:
              item.data().description ||
              item.data().content ||
              'নতুন নোটিশ প্রকাশিত হয়েছে।',
            createdAt: item.data().createdAt
          }))
        )

        noticesLoaded = true
        updateLoading()
      },
      err => {
        console.error('Notice history error:', err)
        setError(true)
        setLoading(false)
      }
    )

    // Published Results
    const resultsQuery = query(
      collection(db, 'results'),
      where('published', '==', true)
    )

    const unsubscribeResults = onSnapshot(
      resultsQuery,
      snapshot => {
        setResults(
          snapshot.docs.map(item => ({
            id: item.id,
            type: 'result',
            title: item.data().exam || 'নতুন পরীক্ষার ফলাফল',
            description:
              item.data().description ||
              'নতুন পরীক্ষার ফলাফল প্রকাশিত হয়েছে।',
            createdAt: item.data().createdAt
          }))
        )

        resultsLoaded = true
        updateLoading()
      },
      err => {
        console.error('Result history error:', err)
        setError(true)
        setLoading(false)
      }
    )

    // Published Admin Notifications
    const adminNotificationsQuery = query(
      collection(db, 'notifications'),
      where('published', '==', true)
    )

    const unsubscribeAdminNotifications = onSnapshot(
      adminNotificationsQuery,
      snapshot => {
        setAdminNotifications(
          snapshot.docs.map(item => ({
            id: item.id,
            type: 'admin',
            title: item.data().title || 'নতুন বিজ্ঞপ্তি',
            description:
              item.data().message ||
              'নতুন বিজ্ঞপ্তি প্রকাশিত হয়েছে।',
            notificationType: item.data().type || 'General',
            createdAt: item.data().createdAt
          }))
        )

        adminNotificationsLoaded = true
        updateLoading()
      },
      err => {
        console.error('Admin notification history error:', err)
        setError(true)
        setLoading(false)
      }
    )

    return () => {
      unsubscribeNotices()
      unsubscribeResults()
      unsubscribeAdminNotifications()
    }
  }, [])

  // Combine all notifications
  const notifications = useMemo(() => {
    return [
      ...notices,
      ...results,
      ...adminNotifications
    ]
      .map(item => ({
        ...item,
        notificationId: `${item.type}-${item.id}`
      }))
      .sort((a, b) => {
        const dateA = a.createdAt?.toMillis?.() || 0
        const dateB = b.createdAt?.toMillis?.() || 0

        return dateB - dateA
      })
  }, [notices, results, adminNotifications])

  const unreadCount = notifications.filter(
    item => !readIds.includes(item.notificationId)
  ).length

  const readCount = notifications.length - unreadCount

  // Notification type labels
  function getTypeLabel(item) {
    if (item.type === 'notice') return 'নোটিশ'
    if (item.type === 'result') return 'পরীক্ষার ফলাফল'

    const labels = {
      General: 'সাধারণ বিজ্ঞপ্তি',
      Important: 'গুরুত্বপূর্ণ বিজ্ঞপ্তি',
      Event: 'অনুষ্ঠানের বিজ্ঞপ্তি',
      Alert: 'জরুরি বিজ্ঞপ্তি'
    }

    return labels[item.notificationType] || 'প্রশাসনিক বিজ্ঞপ্তি'
  }

  function getNotificationLink(item) {
    if (item.type === 'notice') return '/notices'
    if (item.type === 'result') return '/results'

    return '/notifications'
  }

  const filteredNotifications = notifications.filter(item => {
    const isRead = readIds.includes(item.notificationId)

    const matchesRead =
      filter === 'all' ||
      (filter === 'read' && isRead) ||
      (filter === 'unread' && !isRead)

    const matchesType =
      typeFilter === 'all' || item.type === typeFilter

    return matchesRead && matchesType
  })

  function saveReadIds(updated) {
    setReadIds(updated)

    try {
      localStorage.setItem(
        READ_STORAGE_KEY,
        JSON.stringify(updated)
      )
    } catch (err) {
      console.error('Notification storage error:', err)
    }
  }

  function markAllAsRead() {
    const updated = [
      ...new Set([
        ...readIds,
        ...notifications.map(item => item.notificationId)
      ])
    ]

    saveReadIds(updated)
  }

  function formatDate(timestamp) {
    if (!timestamp?.toDate) return 'তারিখ পাওয়া যায়নি'

    return timestamp.toDate().toLocaleString('bn-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit'
    })
  }

  function getNotificationIcon(item) {
    if (item.type === 'notice') {
      return <FileText size={23} />
    }

    if (item.type === 'result') {
      return <Award size={23} />
    }

    return <Megaphone size={23} />
  }

  return (
    <div className="page notifications-page">

      {/* Hero */}
      <section className="notification-hero">
        <div className="notification-hero-pattern" />

        <div className="container notification-hero-inner">
          <div className="notification-hero-copy">
            <div className="notification-eyebrow">
              <Sparkles size={14} />
              NOTIFICATION CENTRE
            </div>

            <h1>নোটিফিকেশন ইতিহাস</h1>

            <p>
              প্রতিষ্ঠানের সমস্ত গুরুত্বপূর্ণ নোটিশ, পরীক্ষার ফলাফল
              এবং প্রশাসনিক বিজ্ঞপ্তির আপডেট এক জায়গায় দেখুন।
            </p>

            <div className="notification-hero-meta">
              <span>
                <Bell size={15} />
                {notifications.length} টি আপডেট
              </span>

              <span>
                <CircleDot size={13} />
                {unreadCount} টি নতুন
              </span>
            </div>
          </div>

          <div className="notification-hero-art">
            <div className="notification-art-orbit orbit-one" />
            <div className="notification-art-orbit orbit-two" />

            <div className="notification-art-card">
              <div className="notification-art-icon">
                <Bell size={38} />
              </div>

              <span className="notification-art-dot" />

              <div className="notification-art-line line-one" />
              <div className="notification-art-line line-two" />
              <div className="notification-art-line line-three" />

              <div className="notification-art-bottom">
                <span />
                <span />
                <span />
              </div>
            </div>

            <div className="notification-art-floating floating-top">
              <CheckCheck size={18} />
            </div>

            <div className="notification-art-floating floating-bottom">
              <FileText size={19} />
            </div>
          </div>
        </div>
      </section>

      <div className="container notification-content">

        {/* Summary */}
        <section className="notification-summary">
          <div className="notification-summary-heading">
            <div>
              <span className="notification-section-label">
                YOUR UPDATES
              </span>

              <h2>আপনার নোটিফিকেশন</h2>

              <p>আপনার সব আপডেটের সংক্ষিপ্ত বিবরণ</p>
            </div>

            <button
              type="button"
              className="notification-mark-all"
              onClick={markAllAsRead}
              disabled={unreadCount === 0}
            >
              <CheckCheck size={17} />
              সব পড়া হয়েছে
            </button>
          </div>

          <div className="notification-stats">
            <div className="notification-stat-card stat-total">
              <div className="notification-stat-icon">
                <Inbox size={22} />
              </div>

              <div>
                <span>মোট নোটিফিকেশন</span>
                <strong>{notifications.length}</strong>
              </div>
            </div>

            <div className="notification-stat-card stat-unread">
              <div className="notification-stat-icon">
                <Bell size={22} />
              </div>

              <div>
                <span>না-পড়া আপডেট</span>
                <strong>{unreadCount}</strong>
              </div>
            </div>

            <div className="notification-stat-card stat-read">
              <div className="notification-stat-icon">
                <CheckCircle2 size={22} />
              </div>

              <div>
                <span>পড়া হয়েছে</span>
                <strong>{readCount}</strong>
              </div>
            </div>
          </div>
        </section>

        {/* Filters */}
        <section className="notification-filter-section">
          <div className="notification-filter-heading">
            <div>
              <h3>আপডেটের তালিকা</h3>
              <p>আপনার প্রয়োজন অনুযায়ী নোটিফিকেশন বেছে নিন</p>
            </div>

            <span className="notification-result-count">
              {filteredNotifications.length} টি দেখানো হচ্ছে
            </span>
          </div>

          <div className="notification-filter-groups">

            {/* Read Status Filter */}
            <div className="notification-filter-group">
              <span className="notification-filter-label">
                পড়ার অবস্থা
              </span>

              <div className="notification-filter-buttons">
                {[
                  ['all', 'সব'],
                  ['unread', 'Unread'],
                  ['read', 'Read']
                ].map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setFilter(value)}
                    className={
                      filter === value
                        ? 'notification-filter-btn active'
                        : 'notification-filter-btn'
                    }
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Notification Type Filter */}
            <div className="notification-filter-group">
              <span className="notification-filter-label">
                আপডেটের ধরন
              </span>

              <div className="notification-filter-buttons">
                {[
                  ['all', 'সব আপডেট'],
                  ['notice', 'নোটিশ'],
                  ['result', 'পরীক্ষার ফলাফল'],
                  ['admin', 'প্রশাসনিক বিজ্ঞপ্তি']
                ].map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setTypeFilter(value)}
                    className={
                      typeFilter === value
                        ? 'notification-filter-btn active'
                        : 'notification-filter-btn'
                    }
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Loading */}
        {loading && (
          <div className="notification-state-card">
            <div className="notification-loader">
              <Bell size={25} />
            </div>

            <h3>নোটিফিকেশন লোড হচ্ছে...</h3>

            <p>অনুগ্রহ করে কিছুক্ষণ অপেক্ষা করুন।</p>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="notification-state-card notification-error-state">
            <div className="notification-state-icon">
              <AlertCircle size={27} />
            </div>

            <h3>নোটিফিকেশন লোড করা যায়নি</h3>

            <p>
              ইন্টারনেট সংযোগ ও Firebase সেটিংস পরীক্ষা করে আবার চেষ্টা করুন।
            </p>
          </div>
        )}

        {/* Notification List */}
        {!loading && !error && (
          filteredNotifications.length > 0 ? (
            <div className="notification-list">
              {filteredNotifications.map(item => {
                const isRead = readIds.includes(item.notificationId)

                const itemClass =
                  item.type === 'notice'
                    ? 'notice'
                    : item.type === 'result'
                      ? 'result'
                      : 'admin'

                return (
                  <Link
                    key={item.notificationId}
                    to={getNotificationLink(item)}
                    onClick={() => {
                      if (!isRead) {
                        saveReadIds([
                          ...new Set([
                            ...readIds,
                            item.notificationId
                          ])
                        ])
                      }
                    }}
                    className={
                      isRead
                        ? `notification-item is-read ${itemClass}-notification`
                        : `notification-item is-unread ${itemClass}-notification`
                    }
                  >
                    <div className={`notification-item-icon ${itemClass}-icon`}>
                      {getNotificationIcon(item)}
                    </div>

                    <div className="notification-item-content">
                      <div className="notification-item-top">
                        <div className="notification-item-title-wrap">
                          <span className={`notification-type-tag ${itemClass}-tag`}>
                            {getTypeLabel(item)}
                          </span>

                          {!isRead && (
                            <span className="notification-new-tag">
                              NEW
                            </span>
                          )}
                        </div>

                        <span className="notification-item-date">
                          {formatDate(item.createdAt)}
                        </span>
                      </div>

                      <h3>{item.title}</h3>

                      <p className="notification-item-description">
                        {item.description}
                      </p>

                      <div className="notification-item-bottom">
                        <span className={
                          isRead
                            ? 'notification-read-status'
                            : 'notification-unread-status'
                        }>
                          {isRead
                            ? <CheckCircle2 size={14} />
                            : <CircleDot size={14} />
                          }

                          {isRead
                            ? 'পড়া হয়েছে'
                            : 'এখনও পড়া হয়নি'}
                        </span>

                        <span className="notification-view-link">
                          বিস্তারিত দেখুন
                          <ArrowRight size={16} />
                        </span>
                      </div>
                    </div>
                  </Link>
                )
              })}
            </div>
          ) : (
            <div className="notification-empty-state">
              <div className="notification-empty-icon">
                <Bell size={32} />
              </div>

              <h3>কোনো নোটিফিকেশন পাওয়া যায়নি</h3>

              <p>
                নির্বাচিত Filter-এ দেখানোর মতো কোনো Notification নেই।
              </p>

              {(filter !== 'all' || typeFilter !== 'all') && (
                <button
                  type="button"
                  className="notification-reset-btn"
                  onClick={() => {
                    setFilter('all')
                    setTypeFilter('all')
                  }}
                >
                  সব নোটিফিকেশন দেখুন
                </button>
              )}
            </div>
          )
        )}

        <div className="notification-back-wrap">
          <Link to="/" className="notification-back-link">
            <ArrowLeft size={17} />
            হোম পেজে ফিরে যান
          </Link>
        </div>

      </div>
    </div>
  )
}
