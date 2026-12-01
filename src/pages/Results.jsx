
import { useEffect, useMemo, useState } from 'react'
import {
  Search,
  Award,
  FileDown,
  FileText,
  User,
  Hash,
  GraduationCap,
  CheckCircle,
  AlertCircle,
  RefreshCw
} from 'lucide-react'

import {
  collection,
  onSnapshot,
  query,
  where
} from 'firebase/firestore'

import { db } from '../firebase'

export default function Results() {
  const [roll, setRoll] = useState('')
  const [found, setFound] = useState(null)
  const [searched, setSearched] = useState(false)
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    const resultsQuery = query(
      collection(db, 'results'),
      where('published', '==', true)
    )

    const unsubscribe = onSnapshot(
      resultsQuery,
      snapshot => {
        const publishedResults = snapshot.docs.map(item => ({
          id: item.id,
          ...item.data()
        }))

        setResults(publishedResults)
        setLoading(false)
        setError(false)

        // নতুন Published Result এলে আগের Search আবার মিলিয়ে দেখা
        if (searched && roll.trim()) {
          const matched = publishedResults.find(
            item =>
              String(item.roll || '').trim().toLowerCase() ===
              roll.trim().toLowerCase()
          )

          setFound(matched || null)
        }
      },
      error => {
        console.error('Results loading error:', error)
        setLoading(false)
        setError(true)
      }
    )

    return () => unsubscribe()
  }, [searched, roll])

  const pdfResults = useMemo(
    () => results.filter(item => item.pdfUrl),
    [results]
  )

  function search(e) {
    e.preventDefault()

    const searchRoll = roll.trim().toLowerCase()

    if (!searchRoll) return

    const matched = results.find(
      item =>
        String(item.roll || '').trim().toLowerCase() === searchRoll
    )

    setFound(matched || null)
    setSearched(true)
  }

  function resetSearch() {
    setRoll('')
    setFound(null)
    setSearched(false)
  }

  const tableStyle = {
    width: '100%',
    borderCollapse: 'separate',
    borderSpacing: '0',
    minWidth: '450px',
    textAlign: 'left'
  }

  const thStyle = {
    padding: '15px 18px',
    background: '#eaf0eb',
    color: '#244c37',
    fontWeight: '700',
    borderBottom: '2px solid #dce7de',
    whiteSpace: 'nowrap'
  }

  const tdStyle = {
    padding: '15px 18px',
    borderBottom: '1px solid #e8eee9',
    lineHeight: '1.7',
    verticalAlign: 'middle',
    color: '#42554a'
  }

  return (
    <div className="page results-page">

      {/* Page Hero */}
      <div className="page-hero">
        <div className="container">
          <div className="eyebrow">EXAMINATION RESULTS</div>
          <h1>পরীক্ষার ফলাফল</h1>
          <p>
            রোল নম্বর দিয়ে নিজের ফলাফল খুঁজুন অথবা প্রকাশিত PDF দেখুন।
          </p>
        </div>
      </div>

      <div className="container page-content">

        {/* Roll Search Panel */}
        <div className="result-panel">

          <div className="result-icon">
            <Award size={30} />
          </div>

          <h2>রোল নম্বর দিয়ে ফলাফল দেখুন</h2>

          <p>
            আপনার পরীক্ষার রোল নম্বর লিখে ফলাফল খুঁজুন।
          </p>

          <form className="result-form" onSubmit={search}>

            <input
              type="text"
              value={roll}
              onChange={e => {
                setRoll(e.target.value)
                setSearched(false)
                setFound(null)
              }}
              placeholder="যেমন: PA-2026-001"
              aria-label="পরীক্ষার রোল নম্বর"
              required
            />

            <button
              className="btn btn-primary"
              type="submit"
              disabled={loading || error}
            >
              <Search size={17} />
              ফলাফল খুঁজুন
            </button>

          </form>

          {loading && (
            <div style={{
              marginTop: '20px',
              color: '#718078',
              display: 'flex',
              alignItems: 'center',
              gap: '9px'
            }}>
              <RefreshCw size={17} />
              ফলাফল লোড হচ্ছে...
            </div>
          )}

          {error && (
            <div style={{
              marginTop: '20px',
              padding: '16px',
              background: '#fff1f0',
              border: '1px solid #f1d0cc',
              borderRadius: '10px',
              color: '#a33d35',
              display: 'flex',
              alignItems: 'center',
              gap: '10px'
            }}>
              <AlertCircle size={20} />
              ফলাফল লোড করা যাচ্ছে না। অনুগ্রহ করে কিছুক্ষণ পরে আবার চেষ্টা করুন।
            </div>
          )}

          {/* Search Result */}
          {searched && !loading && !error && (
            <div
              className="result-print-area"
              style={{
                marginTop: '25px',
                padding: '20px',
                background: '#ffffff',
                border: '1px solid #e4ebe5',
                borderRadius: '12px'
              }}
            >

              {found ? (
                <>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    marginBottom: '18px',
                    color: '#244c37'
                  }}>
                    <CheckCircle size={23} />
                    <h3 style={{ margin: 0 }}>
                      পরীক্ষার ফলাফল পাওয়া গেছে
                    </h3>
                  </div>

                  <div style={{ overflowX: 'auto' }}>
                    <table style={tableStyle}>
                      <thead>
                        <tr>
                          <th style={thStyle}>বিষয়</th>
                          <th style={thStyle}>তথ্য</th>
                        </tr>
                      </thead>

                      <tbody>
                        {[
                          ['শিক্ষার্থীর নাম', found.name || 'উল্লেখ নেই'],
                          ['রোল নম্বর', found.roll || 'উল্লেখ নেই'],
                          ['পরীক্ষার নাম', found.exam || 'উল্লেখ নেই'],
                          ['প্রাপ্ত নম্বর / ফলাফল', found.result || 'উল্লেখ নেই'],
                          ['Status', found.status || 'প্রকাশিত']
                        ].map(([label, value]) => (
                          <tr key={label}>
                            <td style={{
                              ...tdStyle,
                              fontWeight: '600'
                            }}>
                              {label}
                            </td>

                            <td style={tdStyle}>
                              {value}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {found.description && (
                    <div style={{
                      marginTop: '16px',
                      padding: '14px',
                      background: '#f7faf7',
                      borderRadius: '9px',
                      color: '#53665a',
                      lineHeight: '1.8'
                    }}>
                      **বিবরণ:** {found.description}
                    </div>
                  )}

                  {found.pdfUrl && (
                    <div style={{ marginTop: '18px' }}>
                      <a
                        className="btn btn-primary"
                        href={found.pdfUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <FileDown size={17} />
                        সম্পূর্ণ PDF ফলাফল দেখুন
                      </a>
                    </div>
                  )}

                  <p style={{
                    marginTop: '16px',
                    fontSize: '13px',
                    color: '#718078'
                  }}>
                    এই ফলাফলটি কর্তৃপক্ষ কর্তৃক প্রকাশিত।
                  </p>

                  <button
                    type="button"
                    className="btn btn-primary result-print-button"
                    onClick={() => window.print()}
                    style={{ marginTop: '14px' }}
                  >
                    <FileDown size={17} />
                    ফলাফল PDF ডাউনলোড / প্রিন্ট
                  </button>
                </>
              ) : (
                <div className="result-not-found">
                  <AlertCircle
                    size={23}
                    style={{ marginBottom: '8px' }}
                  />

                  <h3>ফলাফল পাওয়া যায়নি</h3>

                  <p>
                    এই রোল নম্বরের জন্য কোনো প্রকাশিত ফলাফল পাওয়া যায়নি।
                    রোল নম্বরটি সঠিকভাবে লিখেছেন কি না যাচাই করুন।
                  </p>
                </div>
              )}

              <button
                type="button"
                className="btn btn-muted"
                onClick={resetSearch}
                style={{ marginTop: '18px' }}
              >
                আবার Search করুন
              </button>

            </div>
          )}

        </div>

        {/* PDF Results Section */}
        <div className="section-heading result-heading">
          <div>
            <h2>PDF ফলাফল</h2>
            <p>
              কর্তৃপক্ষ কর্তৃক প্রকাশিত পরীক্ষার ফলাফলের PDF।
            </p>
          </div>
        </div>

        {loading ? (
          <div className="notice-card">
            <RefreshCw size={25} />
            <h3>PDF ফলাফল লোড হচ্ছে...</h3>
          </div>
        ) : error ? (
          <div className="notice-card">
            <AlertCircle size={25} />
            <h3>ফলাফল লোড করা যায়নি</h3>
            <p>পরে আবার চেষ্টা করুন।</p>
          </div>
        ) : pdfResults.length > 0 ? (

          <div className="notice-grid">

            {pdfResults.map(item => (
              <article className="notice-card" key={item.id}>

                <div className="feature-icon">
                  <FileText />
                </div>

                <h3>{item.exam || 'পরীক্ষার ফলাফল'}</h3>

                <p>
                  {item.description || 'কর্তৃপক্ষ কর্তৃক প্রকাশিত পরীক্ষার ফলাফল।'}
                </p>

                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                  marginTop: '12px',
                  marginBottom: '15px',
                  color: '#718078',
                  fontSize: '14px'
                }}>

                  {item.roll && (
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px'
                    }}>
                      <Hash size={16} />
                      Roll: {item.roll}
                    </div>
                  )}

                  {item.name && (
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px'
                    }}>
                      <User size={16} />
                      {item.name}
                    </div>
                  )}

                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}>
                    <GraduationCap size={16} />
                    {item.status || 'প্রকাশিত'}
                  </div>

                </div>

                <div className="card-actions">
                  <a
                    className="btn btn-primary"
                    href={item.pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <FileDown size={16} />
                    PDF দেখুন
                  </a>
                </div>

              </article>
            ))}

          </div>

        ) : (

          <div className="notice-card">

            <div className="feature-icon">
              <FileDown />
            </div>

            <h3>ফলাফলের PDF এখনও প্রকাশিত হয়নি</h3>

            <p>
              কর্তৃপক্ষ অনুমোদন দিলে এখানে PDF যুক্ত করা হবে।
            </p>

            <button
              className="btn btn-muted"
              disabled={!found}
              onClick={() => window.print()}
              title={
                found
                  ? 'খুঁজে পাওয়া ফলাফলটি PDF হিসেবে প্রিন্ট / সেভ করুন'
                  : 'আগে রোল নম্বর দিয়ে ফলাফল খুঁজুন'
              }
            >
              {found ? 'PDF ডাউনলোড / প্রিন্ট' : 'আগে ফলাফল খুঁজুন'}
            </button>

          </div>

        )}

      </div>
    </div>
  )
}
