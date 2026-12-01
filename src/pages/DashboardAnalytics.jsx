
import { useEffect, useState } from 'react'
import {
  collection,
  onSnapshot
} from 'firebase/firestore'

import {
  FileText,
  Bell,
  Award,
  CheckCircle,
  Clock,
  XCircle,
  Globe,
  EyeOff,
  TrendingUp,
  BarChart3
} from 'lucide-react'

import { db } from '../firebase'

export default function DashboardAnalytics() {
  const [applications, setApplications] = useState([])
  const [notices, setNotices] = useState([])
  const [results, setResults] = useState([])

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let loaded = 0
    let failed = false

    const finishLoading = () => {
      loaded += 1
      if (loaded >= 3) setLoading(false)
    }

    const handleError = err => {
      console.error('Analytics error:', err)
      if (!failed) {
        failed = true
        setError('Analytics data সম্পূর্ণ লোড করা যায়নি।')
      }
      finishLoading()
    }

    const unsubApplications = onSnapshot(
      collection(db, 'applications'),
      snapshot => {
        setApplications(snapshot.docs.map(item => item.data()))
        finishLoading()
      },
      handleError
    )

    const unsubNotices = onSnapshot(
      collection(db, 'notices'),
      snapshot => {
        setNotices(snapshot.docs.map(item => item.data()))
        finishLoading()
      },
      handleError
    )

    const unsubResults = onSnapshot(
      collection(db, 'results'),
      snapshot => {
        setResults(snapshot.docs.map(item => item.data()))
        finishLoading()
      },
      handleError
    )

    return () => {
      unsubApplications()
      unsubNotices()
      unsubResults()
    }
  }, [])

  const totalApplications = applications.length
  const pending = applications.filter(item => item.status === 'Pending').length
  const approved = applications.filter(item => item.status === 'Approved').length
  const rejected = applications.filter(item => item.status === 'Rejected').length

  const publishedNotices = notices.filter(item => item.published === true).length
  const draftNotices = notices.length - publishedNotices

  const publishedResults = results.filter(item => item.published === true).length
  const draftResults = results.length - publishedResults

  const applicationStats = [
    {
      label: 'Pending',
      value: pending,
      color: '#d69a28',
      icon: Clock
    },
    {
      label: 'Approved',
      value: approved,
      color: '#238653',
      icon: CheckCircle
    },
    {
      label: 'Rejected',
      value: rejected,
      color: '#c64b48',
      icon: XCircle
    }
  ]

  const publicationStats = [
    {
      label: 'Notices Published',
      published: publishedNotices,
      drafts: draftNotices,
      total: notices.length,
      icon: Bell,
      color: '#238653'
    },
    {
      label: 'Results Published',
      published: publishedResults,
      drafts: draftResults,
      total: results.length,
      icon: Award,
      color: '#7652ad'
    }
  ]

  const percentage = (value, total) =>
    total > 0 ? Math.round((value / total) * 100) : 0

  if (loading) {
    return (
      <div className="analytics-panel">
        <div className="analytics-heading">
          <BarChart3 size={22} />
          <h3>Live Analytics</h3>
        </div>
        <p className="analytics-message">Loading analytics...</p>
      </div>
    )
  }

  return (
    <section className="analytics-wrapper">
      <div className="analytics-heading">
        <div>
          <span className="analytics-eyebrow">PERFORMANCE OVERVIEW</span>
          <h3>Live Analytics</h3>
          <p>Real-time overview of your association website.</p>
        </div>

        <div className="analytics-heading-icon">
          <TrendingUp size={23} />
        </div>
      </div>

      {error && (
        <p className="analytics-error" role="alert">{error}</p>
      )}

      <div className="analytics-summary-grid">
        <div className="analytics-summary-card">
          <div className="analytics-summary-icon green">
            <FileText size={21} />
          </div>
          <span>Total Applications</span>
          <strong>{totalApplications}</strong>
          <small>All submitted applications</small>
        </div>

        <div className="analytics-summary-card">
          <div className="analytics-summary-icon blue">
            <Bell size={21} />
          </div>
          <span>Total Notices</span>
          <strong>{notices.length}</strong>
          <small>{publishedNotices} currently published</small>
        </div>

        <div className="analytics-summary-card">
          <div className="analytics-summary-icon purple">
            <Award size={21} />
          </div>
          <span>Total Results</span>
          <strong>{results.length}</strong>
          <small>{publishedResults} currently published</small>
        </div>
      </div>

      <div className="analytics-content-grid">
        <div className="analytics-card">
          <div className="analytics-card-heading">
            <div>
              <h4>Application Overview</h4>
              <p>Application status distribution</p>
            </div>
            <FileText size={21} />
          </div>

          <div className="analytics-total">
            <strong>{totalApplications}</strong>
            <span>Total Applications</span>
          </div>

          <div className="analytics-progress-track">
            {applicationStats.map(item => (
              <div
                key={item.label}
                style={{
                  width: `${percentage(item.value, totalApplications)}%`,
                  background: item.color
                }}
                title={`${item.label}: ${item.value}`}
              />
            ))}
          </div>

          <div className="analytics-legend">
            {applicationStats.map(item => {
              const Icon = item.icon

              return (
                <div className="analytics-legend-row" key={item.label}>
                  <div className="analytics-legend-label">
                    <span style={{ background: item.color }} />
                    <Icon size={16} />
                    {item.label}
                  </div>
                  <strong>{item.value}</strong>
                </div>
              )
            })}
          </div>
        </div>

        <div className="analytics-card">
          <div className="analytics-card-heading">
            <div>
              <h4>Publication Overview</h4>
              <p>Published content versus drafts</p>
            </div>
            <Globe size={21} />
          </div>

          {publicationStats.map(item => {
            const Icon = item.icon
            const publishedPercent = percentage(item.published, item.total)

            return (
              <div className="analytics-publication" key={item.label}>
                <div className="analytics-publication-title">
                  <span>
                    <Icon size={17} />
                    {item.label}
                  </span>
                  <strong>{publishedPercent}%</strong>
                </div>

                <div className="analytics-progress-track">
                  <div
                    style={{
                      width: `${publishedPercent}%`,
                      background: item.color
                    }}
                  />
                </div>

                <div className="analytics-publication-details">
                  <span>
                    <CheckCircle size={13} />
                    Published: {item.published}
                  </span>
                  <span>
                    <EyeOff size={13} />
                    Draft: {item.drafts}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <div className="analytics-footer">
        <div>
          <TrendingUp size={18} />
          <span>Live Firestore Analytics</span>
        </div>
        <small>Data updates automatically</small>
      </div>
    </section>
  )
}
