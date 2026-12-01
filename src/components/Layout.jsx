
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Link,
  NavLink,
  Outlet,
  useLocation
} from 'react-router-dom'

import {
  Menu,
  X,
  Bell,
  CheckCheck,
  FileText,
  Award,
  ArrowRight,
  Megaphone
} from 'lucide-react'

import {
  collection,
  onSnapshot,
  query,
  where
} from 'firebase/firestore'

import { db } from '../firebase'
import './Layout.css'

const links = [
  ['/', 'হোম', 'Home'],
  ['/notices', 'নোটিশ', 'Notices'],
  ['/applications', 'আবেদনপত্র', 'Applications'],
  ['/results', 'ফলাফল', 'Results'],
  ['/downloads', 'ডাউনলোড', 'Downloads'],
  ['/about', 'আমাদের সম্পর্কে', 'About'],
  ['/contact', 'যোগাযোগ', 'Contact'],
]

const READ_STORAGE_KEY = 'prantik_read_notifications'

export default function Layout() {
  const [open, setOpen] = useState(false)
  const [notificationOpen, setNotificationOpen] = useState(false)

  const [notices, setNotices] = useState([])
  const [results, setResults] = useState([])
  const [adminNotifications, setAdminNotifications] = useState([])

  const notificationRef = useRef(null)
  const location = useLocation()

  const [readIds, setReadIds] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem(READ_STORAGE_KEY) || '[]'
      )
    } catch {
      return []
    }
  })

  // Close menus when route changes
  useEffect(() => {
    setOpen(false)
    setNotificationOpen(false)
  }, [location.pathname])

  // Close notification dropdown on outside click
  useEffect(() => {
    function handleOutsideClick(event) {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target)
      ) {
        setNotificationOpen(false)
      }
    }

    function handleEscape(event) {
      if (event.key === 'Escape') {
        setNotificationOpen(false)
        setOpen(false)
      }
    }

    document.addEventListener('mousedown', handleOutsideClick)
    document.addEventListener('touchstart', handleOutsideClick)
    document.addEventListener('keydown', handleEscape)

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick)
      document.removeEventListener('touchstart', handleOutsideClick)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [])

  // Live published notices
  useEffect(() => {
    const noticesQuery = query(
      collection(db, 'notices'),
      where('published', '==', true)
    )

    const unsubscribe = onSnapshot(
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
      },
      error => {
        console.error('Notice notification error:', error)
      }
    )

    return () => unsubscribe()
  }, [])

  // Live published results
  useEffect(() => {
    const resultsQuery = query(
      collection(db, 'results'),
      where('published', '==', true)
    )

    const unsubscribe = onSnapshot(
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
      },
      error => {
        console.error('Result notification error:', error)
      }
    )

    return () => unsubscribe()
  }, [])

  // Live published admin notifications
  useEffect(() => {
    const adminNotificationsQuery = query(
      collection(db, 'notifications'),
      where('published', '==', true)
    )

    const unsubscribe = onSnapshot(
      adminNotificationsQuery,
      snapshot => {
        setAdminNotifications(
          snapshot.docs.map(item => ({
            id: item.id,
            type: 'admin',
            title: item.data().title || 'নতুন আপডেট',
            description:
              item.data().message ||
              'নতুন বিজ্ঞপ্তি প্রকাশিত হয়েছে।',
            notificationType: item.data().type || 'General',
            createdAt: item.data().createdAt
          }))
        )
      },
      error => {
        console.error('Admin notification error:', error)
      }
    )

    return () => unsubscribe()
  }, [])

  // Combine all notification types
  const notifications = useMemo(() => {
    return [...notices, ...results, ...adminNotifications]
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

  function markAsRead(id) {
    setReadIds(previous => {
      const updated = [...new Set([...previous, id])]

      try {
        localStorage.setItem(
          READ_STORAGE_KEY,
          JSON.stringify(updated)
        )
      } catch (error) {
        console.error('Notification storage error:', error)
      }

      return updated
    })
  }

  function markAllAsRead() {
    const allIds = notifications.map(
      item => item.notificationId
    )

    setReadIds(previous => {
      const updated = [...new Set([...previous, ...allIds])]

      try {
        localStorage.setItem(
          READ_STORAGE_KEY,
          JSON.stringify(updated)
        )
      } catch (error) {
        console.error('Notification storage error:', error)
      }

      return updated
    })
  }

  function formatDate(timestamp) {
    if (!timestamp?.toDate) return 'নতুন আপডেট'

    return timestamp.toDate().toLocaleDateString('bn-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    })
  }

  function getNotificationLink(item) {
    if (item.type === 'notice') return '/notices'
    if (item.type === 'result') return '/results'
    return '/notifications'
  }

  function getNotificationIcon(item) {
    if (item.type === 'notice') {
      return <FileText size={18} />
    }

    if (item.type === 'result') {
      return <Award size={18} />
    }

    return <Megaphone size={18} />
  }

  function getNotificationLabel(item) {
    if (item.type === 'notice') return 'নতুন নোটিশ'
    if (item.type === 'result') return 'নতুন ফলাফল'

    const typeLabels = {
      General: 'সাধারণ বিজ্ঞপ্তি',
      Important: 'গুরুত্বপূর্ণ বিজ্ঞপ্তি',
      Event: 'অনুষ্ঠানের বিজ্ঞপ্তি',
      Alert: 'জরুরি বিজ্ঞপ্তি'
    }

    return typeLabels[item.notificationType] || 'নতুন বিজ্ঞপ্তি'
  }

  return (
    <>
      {/* Top Information Bar */}
      <div className="prantik-topbar">
        <div className="container prantik-topbar-inner">
          <span>
            <span className="prantik-status-dot" />
            প্রান্তিক অ্যাসোসিয়েশনের অফিসিয়াল তথ্যকেন্দ্র
          </span>

          <span className="prantik-topbar-language">
            বাংলা <b>·</b> English
          </span>
        </div>
      </div>

      {/* Main Header */}
      <header className="prantik-header">
        <div className="container prantik-header-inner">

          {/* Brand */}
          <Link
            to="/"
            className="prantik-brand"
            onClick={() => setOpen(false)}
          >
            <span className="prantik-brand-logo-wrap">
              <img
                src="/notices/prantik-logo.png"
                alt="প্রান্তিক অ্যাসোসিয়েশন"
                className="prantik-brand-logo"
              />
            </span>

            <span className="prantik-brand-text">
              <strong>PRANTIK ASSOCIATION</strong>
              <small>প্রান্তিক অ্যাসোসিয়েশন</small>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav
            className={
              open
                ? 'prantik-nav-links prantik-nav-open'
                : 'prantik-nav-links'
            }
            aria-label="Main navigation"
          >
            {links.map(([path, bn, en]) => (
              <NavLink
                key={path}
                to={path}
                end={path === '/'}
                className={({ isActive }) =>
                  isActive
                    ? 'prantik-nav-link active'
                    : 'prantik-nav-link'
                }
                onClick={() => setOpen(false)}
              >
                <span>{bn}</span>
                <small>{en}</small>
              </NavLink>
            ))}
          </nav>

          {/* Header Actions */}
          <div className="prantik-header-actions">

            {/* Notification */}
            <div
              className="prantik-notification-wrap"
              ref={notificationRef}
            >
              <button
                type="button"
                className={
                  notificationOpen
                    ? 'prantik-notification-btn notification-active'
                    : 'prantik-notification-btn'
                }
                onClick={() => setNotificationOpen(previous => !previous)}
                aria-label="Notifications"
                aria-expanded={notificationOpen}
              >
                <Bell size={20} />

                {unreadCount > 0 && (
                  <span className="prantik-notification-count">
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </span>
                )}
              </button>

              {notificationOpen && (
                <div className="prantik-notification-dropdown">

                  <div className="prantik-notification-heading">
                    <div>
                      <h3>নোটিফিকেশন</h3>
                      <p>
                        {unreadCount} টি অপঠিত আপডেট
                      </p>
                    </div>

                    {unreadCount > 0 && (
                      <button
                        type="button"
                        className="prantik-mark-read-btn"
                        onClick={markAllAsRead}
                      >
                        <CheckCheck size={15} />
                        সব পড়া হয়েছে
                      </button>
                    )}
                  </div>

                  <div className="prantik-notification-list">
                    {notifications.length > 0 ? (
                      notifications.slice(0, 30).map(item => {
                        const isRead = readIds.includes(
                          item.notificationId
                        )

                        return (
                          <Link
                            key={item.notificationId}
                            to={getNotificationLink(item)}
                            className={
                              isRead
                                ? 'prantik-notification-item'
                                : 'prantik-notification-item unread'
                            }
                            onClick={() => {
                              markAsRead(item.notificationId)
                              setNotificationOpen(false)
                              setOpen(false)
                            }}
                          >
                            <span className="prantik-notification-icon">
                              {getNotificationIcon(item)}
                            </span>

                            <span className="prantik-notification-content">
                              <span className="prantik-notification-title-row">
                                <strong>{item.title}</strong>
                                {!isRead && (
                                  <span className="prantik-unread-dot" />
                                )}
                              </span>

                              <span className="prantik-notification-description">
                                {item.description}
                              </span>

                              <span className="prantik-notification-meta">
                                {getNotificationLabel(item)}
                                {' · '}
                                {formatDate(item.createdAt)}
                              </span>
                            </span>
                          </Link>
                        )
                      })
                    ) : (
                      <div className="prantik-notification-empty">
                        <Bell size={30} />
                        <p>এখনো কোনো Notification নেই।</p>
                      </div>
                    )}
                  </div>

                  <div className="prantik-notification-footer">
                    <Link
                      to="/notifications"
                      onClick={() => setNotificationOpen(false)}
                    >
                      সমস্ত নোটিফিকেশন দেখুন
                      <ArrowRight size={16} />
                    </Link>

                    <button
                      type="button"
                      onClick={() => setNotificationOpen(false)}
                    >
                      বন্ধ করুন
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              type="button"
              className="prantik-menu-toggle"
              onClick={() => setOpen(previous => !previous)}
              aria-label="Toggle navigation"
              aria-expanded={open}
            >
              {open ? <X size={23} /> : <Menu size={23} />}
            </button>
          </div>
        </div>
      </header>

      {/* Page Content */}
      <main className="prantik-main">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="prantik-footer">
        <div className="container prantik-footer-grid">

          <div className="prantik-footer-about">
            <Link to="/" className="prantik-footer-brand">
              <span className="prantik-footer-brand-mark">P</span>
              <span>প্রান্তিক অ্যাসোসিয়েশন</span>
            </Link>

            <p>
              শিক্ষা, তথ্য ও সুযোগকে এক জায়গায় পৌঁছে দেওয়ার
              ডিজিটাল উদ্যোগ।
            </p>
          </div>

          <div className="prantik-footer-column">
            <h4>দ্রুত লিংক</h4>
            <Link to="/notices">নোটিশ বোর্ড</Link>
            <Link to="/applications">আবেদনপত্র</Link>
            <Link to="/results">পরীক্ষার ফলাফল</Link>
            <Link to="/notifications">নোটিফিকেশন</Link>
          </div>

          <div className="prantik-footer-column">
            <h4>গুরুত্বপূর্ণ</h4>
            <Link to="/about">আমাদের সম্পর্কে</Link>
            <Link to="/contact">যোগাযোগ</Link>
            <span>
              অফিসিয়াল তথ্যের জন্য কর্তৃপক্ষের বিজ্ঞপ্তি অনুসরণ করুন।
            </span>
          </div>

        </div>

        <div className="prantik-copyright">
          <div className="container prantik-copyright-inner">
            <span>
              © {new Date().getFullYear()} Prantik Association.
              All rights reserved.
            </span>

            <span className="prantik-version">
              Website Version 1.0 Demo
            </span>
          </div>
        </div>
      </footer>
    </>
  )
}
