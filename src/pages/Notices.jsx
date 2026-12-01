
import { useEffect, useMemo, useState } from 'react'
import {
  Search,
  FileText,
  Download,
  ExternalLink,
  Star
} from 'lucide-react'

import { collection, onSnapshot } from 'firebase/firestore'
import { db } from '../firebase'

import { notices as demoNotices } from '../data/demoData'

export default function Notices() {
  const [notices, setNotices] = useState([])
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('সব')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, 'notices'),
      snapshot => {
        const data = snapshot.docs
          .map(item => ({
            ...item.data(),
            id: item.id
          }))
          // Only published notices are visible publicly
          .filter(notice => notice.published === true)

        data.sort((a, b) => {
          const dateA = a.createdAt?.toMillis
            ? a.createdAt.toMillis()
            : 0

          const dateB = b.createdAt?.toMillis
            ? b.createdAt.toMillis()
            : 0

          return dateB - dateA
        })

        setNotices(data)
        setLoading(false)
      },
      error => {
        console.error('Public notice error:', error)
        setLoading(false)
      }
    )

    return () => unsubscribe()
  }, [])

  const categories = useMemo(
    () => [
      'সব',
      ...new Set(
        notices.map(notice => notice.category).filter(Boolean)
      )
    ],
    [notices]
  )

  const filteredNotices = useMemo(() => {
    return notices.filter(notice => {
      const matchesSearch =
        `${notice.title || ''} ${notice.description || ''}`
          .toLowerCase()
          .includes(query.toLowerCase())

      const matchesCategory =
        category === 'সব' || notice.category === category

      return matchesSearch && matchesCategory
    })
  }, [notices, query, category])

  return (
    <div className="notices-page">

      <section className="notice-hero">
        <span>PRANTIK ASSOCIATION</span>

        <h1>নোটিশ বোর্ড</h1>

        <p>
          অ্যাসোসিয়েশনের সকল গুরুত্বপূর্ণ বিজ্ঞপ্তি ও তথ্য
          এখানে পাওয়া যাবে।
        </p>
      </section>

      <section className="notice-toolbar">

        <div className="notice-search">
          <Search size={19} />

          <input
            type="search"
            placeholder="নোটিশ খুঁজুন..."
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
        </div>

        <div className="notice-filter">
          {categories.map(item => (
            <button
              key={item}
              className={category === item ? 'active' : ''}
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>

      </section>

      <section className="notice-list">

        {loading ? (
          <div className="notice-empty">
            <FileText size={36} />
            <h3>নোটিশ লোড হচ্ছে...</h3>
          </div>

        ) : filteredNotices.length === 0 ? (
          <div className="notice-empty">
            <FileText size={36} />

            <h3>কোনো নোটিশ পাওয়া যায়নি</h3>

            <p>
              অন্য কোনো শব্দ দিয়ে খুঁজে দেখুন।
            </p>
          </div>

        ) : (
          filteredNotices.map(notice => {
            const pdf =
              notice.pdfUrl ||
              notice.fileUrl ||
              notice.pdf ||
              ''

            return (
              <article
                className="notice-item"
                key={notice.id}
              >

                <div className="notice-item-icon">
                  <FileText size={25} />
                </div>

                <div className="notice-item-content">

                  <span className="notice-category">
                    {notice.category || 'সাধারণ'}
                  </span>

                  {notice.important && (
                    <span className="notice-important">
                      <Star size={14} fill="currentColor" />
                      গুরুত্বপূর্ণ
                    </span>
                  )}

                  <h3>{notice.title}</h3>

                  <p>{notice.description}</p>

                  <small>
                    প্রকাশের তারিখ:{' '}
                    {notice.date || 'তারিখ উল্লেখ নেই'}
                  </small>

                </div>

                {pdf && (
                  <div className="notice-actions">

                    <a
                      href={pdf}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <ExternalLink size={16} />
                      View PDF
                    </a>

                    <a
                      href={pdf}
                      download
                    >
                      <Download size={16} />
                      Download
                    </a>

                  </div>
                )}

              </article>
            )
          })
        )}

      </section>

      <div className="notice-information">
        <p>
          গুরুত্বপূর্ণ তথ্যের জন্য অ্যাসোসিয়েশনের প্রকাশিত
          বিজ্ঞপ্তি অনুসরণ করুন।
        </p>
      </div>

    </div>
  )
}
