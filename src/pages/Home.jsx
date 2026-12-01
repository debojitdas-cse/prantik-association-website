
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  FileText,
  Award,
  Download,
  ShieldCheck,
  BookOpen,
  FileDown,
  Sparkles,
  GraduationCap,
  CheckCircle2
} from 'lucide-react'

import {
  collection,
  onSnapshot,
  query,
  where
} from 'firebase/firestore'

import { db } from '../firebase'
import NoticeCard from '../components/NoticeCard'
import './Home.css'

const features = [
  {
    Icon: Bell,
    number: '01',
    title: 'সর্বশেষ নোটিশ',
    description: 'পরীক্ষা ও অ্যাসোসিয়েশনের গুরুত্বপূর্ণ বিজ্ঞপ্তি এক জায়গায়।',
    path: '/notices',
    label: 'Explore notices'
  },
  {
    Icon: FileText,
    number: '02',
    title: 'অনলাইন আবেদন',
    description: 'প্রয়োজনীয় আবেদনপত্র অনলাইনে পূরণ ও PDF ডাউনলোড।',
    path: '/applications',
    label: 'Start application'
  },
  {
    Icon: Award,
    number: '03',
    title: 'পরীক্ষার ফলাফল',
    description: 'রোল নম্বর দিয়ে ফলাফল খোঁজা অথবা PDF ফলাফল দেখা।',
    path: '/results',
    label: 'View results'
  },
  {
    Icon: Download,
    number: '04',
    title: 'ডাউনলোড সেন্টার',
    description: 'সিলেবাস, ফর্ম ও প্রয়োজনীয় নথি সহজে সংগ্রহ করুন।',
    path: '/downloads',
    label: 'Browse downloads'
  }
]

function useScrollReveal() {
  useEffect(() => {
    const elements = document.querySelectorAll('[data-reveal]')

    if (!('IntersectionObserver' in window)) {
      elements.forEach(element => element.classList.add('is-visible'))
      return
    }

    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            observer.unobserve(entry.target)
          }
        })
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -35px 0px'
      }
    )

    elements.forEach(element => observer.observe(element))

    return () => observer.disconnect()
  }, [])
}

function formatDate(timestamp) {
  if (!timestamp?.toDate) return ''

  return timestamp.toDate().toLocaleDateString('bn-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  })
}

export default function Home() {
  const [notices, setNotices] = useState([])
  const [results, setResults] = useState([])

  const [noticeLoading, setNoticeLoading] = useState(true)
  const [resultLoading, setResultLoading] = useState(true)

  const [noticeError, setNoticeError] = useState(false)
  const [resultError, setResultError] = useState(false)

  useScrollReveal()

  // Live Published Notices - Public can read only published notices
  useEffect(() => {
    const noticesQuery = query(
      collection(db, 'notices'),
      where('published', '==', true)
    )

    const unsubscribe = onSnapshot(
      noticesQuery,
      snapshot => {
        const data = snapshot.docs.map(item => ({
          id: item.id,
          ...item.data()
        }))

        data.sort((a, b) => {
          const dateA =
            a.createdAt?.toMillis?.() ||
            a.date?.toMillis?.() ||
            0

          const dateB =
            b.createdAt?.toMillis?.() ||
            b.date?.toMillis?.() ||
            0

          return dateB - dateA
        })

        setNotices(data.slice(0, 2))
        setNoticeLoading(false)
        setNoticeError(false)
      },
      error => {
        console.error('Home notices loading error:', error)
        setNoticeLoading(false)
        setNoticeError(true)
      }
    )

    return () => unsubscribe()
  }, [])

  // Live Published Results
  useEffect(() => {
    const resultsQuery = query(
      collection(db, 'results'),
      where('published', '==', true)
    )

    const unsubscribe = onSnapshot(
      resultsQuery,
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

        setResults(data.slice(0, 2))
        setResultLoading(false)
        setResultError(false)
      },
      error => {
        console.error('Home results loading error:', error)
        setResultLoading(false)
        setResultError(true)
      }
    )

    return () => unsubscribe()
  }, [])

  return (
    <div className="home-page">

      {/* PREMIUM HERO */}
      <section className="home-hero">
        <div className="home-hero-glow home-glow-one" />
        <div className="home-hero-glow home-glow-two" />
        <div className="home-hero-grid-pattern" />

        <div className="container home-hero-inner">

          <div className="home-hero-copy" data-reveal>
            <div className="home-eyebrow">
              <span className="home-eyebrow-dot" />
              OFFICIAL DIGITAL INFORMATION PORTAL
            </div>

            <div className="home-hero-tag">
              <Sparkles size={14} />
              A smarter way to stay connected
            </div>

            <h1>
              প্রান্তিক
              <br />
              <span>অ্যাসোসিয়েশন</span>
            </h1>

            <h2>
              তথ্য, শিক্ষা ও সুযোগ
              <span> — এক জায়গায়।</span>
            </h2>

            <p className="home-hero-description">
              পরীক্ষার নোটিশ, আবেদনপত্র, ফলাফল এবং প্রয়োজনীয়
              নথি—সবকিছু এখন একটি আধুনিক ডিজিটাল প্ল্যাটফর্মে।
              সহজ, দ্রুত এবং নির্ভরযোগ্য তথ্যের জন্য।
            </p>

            <div className="home-hero-actions">
              <Link to="/notices" className="home-primary-btn">
                সর্বশেষ নোটিশ
                <ArrowUpRight size={18} />
              </Link>

              <Link to="/about" className="home-secondary-btn">
                আমাদের সম্পর্কে
                <ArrowRight size={17} />
              </Link>
            </div>

            <div className="home-trust-line">
              <ShieldCheck size={17} />
              <span>কর্তৃপক্ষ-অনুমোদিত তথ্য প্রকাশের জন্য তৈরি</span>
              <span className="home-trust-divider" />
              <span className="home-trust-status">
                <i />
                Digital Portal
              </span>
            </div>
          </div>

          {/* 3D VISUAL */}
          <div className="home-hero-art" data-reveal>
            <div className="home-art-orbit home-art-orbit-one" />
            <div className="home-art-orbit home-art-orbit-two" />
            <div className="home-art-orbit home-art-orbit-three" />

            <div className="home-art-center">
              <div className="home-art-center-inner">
                <div className="home-art-logo">
                  <GraduationCap size={42} strokeWidth={1.5} />
                </div>

                <span>PRANTIK ASSOCIATION</span>

                <strong>
                  একটি সংযুক্ত
                  <br />
                  তথ্যকেন্দ্র
                </strong>

                <small>LEARN · CONNECT · GROW</small>
              </div>
            </div>

            <div className="home-float-card home-float-notice">
              <div className="home-float-icon">
                <Bell size={19} />
              </div>
              <div>
                <small>INFORMATION</small>
                <strong>নোটিশ বোর্ড</strong>
                <span>সর্বশেষ বিজ্ঞপ্তি</span>
              </div>
              <ArrowUpRight size={16} />
            </div>

            <div className="home-float-card home-float-result">
              <div className="home-float-icon home-float-icon-gold">
                <Award size={19} />
              </div>
              <div>
                <small>EXAMINATION</small>
                <strong>পরীক্ষার ফলাফল</strong>
                <span>সহজে ফলাফল দেখুন</span>
              </div>
            </div>

            <div className="home-float-mini">
              <CheckCircle2 size={16} />
              <span>এক প্ল্যাটফর্মে সব তথ্য</span>
            </div>

            <div className="home-art-spark home-spark-one">✦</div>
            <div className="home-art-spark home-spark-two">✧</div>
          </div>

        </div>

        <div className="home-hero-bottom">
          <div className="container home-hero-bottom-inner">
            <span>SCROLL TO EXPLORE</span>
            <div className="home-scroll-line">
              <i />
            </div>
            <span>01 / 04</span>
          </div>
        </div>
      </section>

      {/* SERVICES */}
      <section className="home-services-section">
        <div className="container">

          <div className="home-section-heading" data-reveal>
            <div>
              <div className="home-section-kicker">
                <span />
                OUR SERVICES
              </div>

              <h2>
                আপনার প্রয়োজনীয় সবকিছু,
                <br />
                <span>একটি প্ল্যাটফর্মে।</span>
              </h2>

              <p>
                তথ্য খোঁজা থেকে আবেদন এবং ফলাফল দেখা—
                সবকিছু সহজ ও সুন্দরভাবে।
              </p>
            </div>

            <Link to="/about" className="home-section-link">
              আরও জানুন
              <ArrowUpRight size={17} />
            </Link>
          </div>

          <div className="home-feature-grid">
            {features.map(({ Icon, number, title, description, path, label }, index) => (
              <Link
                to={path}
                className="home-feature-card"
                key={title}
                data-reveal
                style={{ '--reveal-delay': `${index * 100}ms` }}
              >
                <div className="home-feature-top">
                  <span className="home-feature-number">{number}</span>
                  <div className="home-feature-icon">
                    <Icon size={23} strokeWidth={1.7} />
                  </div>
                  <ArrowUpRight className="home-feature-arrow" size={19} />
                </div>

                <h3>{title}</h3>
                <p>{description}</p>

                <div className="home-feature-bottom">
                  <span>{label}</span>
                  <ArrowRight size={16} />
                </div>
              </Link>
            ))}
          </div>

        </div>
      </section>

      {/* NOTICE BOARD */}
      <section className="home-updates-section">
        <div className="container">

          <div className="home-section-heading" data-reveal>
            <div>
              <div className="home-section-kicker">
                <span />
                NOTICE BOARD
              </div>

              <h2>
                সাম্প্রতিক
                <span> বিজ্ঞপ্তি</span>
              </h2>

              <p>
                অ্যাডমিন কর্তৃক প্রকাশিত সর্বশেষ বিজ্ঞপ্তিগুলো এখানে পাওয়া যাবে।
              </p>
            </div>

            <Link to="/notices" className="home-section-link">
              সব নোটিশ
              <ArrowUpRight size={17} />
            </Link>
          </div>

          {noticeLoading ? (
            <div className="home-loading-card">
              <div className="home-loader" />
              <p>নোটিশ লোড হচ্ছে...</p>
            </div>
          ) : noticeError ? (
            <div className="home-empty-card">
              <Bell size={28} />
              <h3>নোটিশ লোড করা যায়নি</h3>
              <p>কিছুক্ষণ পরে আবার চেষ্টা করুন।</p>
            </div>
          ) : notices.length > 0 ? (
            <div className="home-live-grid">
              {notices.map(notice => (
                <div className="home-live-card" key={notice.id} data-reveal>
                  <NoticeCard
                    notice={{
                      ...notice,
                      fileUrl: notice.pdfUrl || notice.fileUrl || ''
                    }}
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="home-empty-card">
              <Bell size={28} />
              <h3>এখনও কোনো বিজ্ঞপ্তি প্রকাশিত হয়নি</h3>
              <p>নতুন বিজ্ঞপ্তি প্রকাশিত হলে এখানে দেখা যাবে।</p>
            </div>
          )}

        </div>
      </section>

      {/* RESULTS */}
      <section className="home-results-section">
        <div className="container">

          <div className="home-section-heading" data-reveal>
            <div>
              <div className="home-section-kicker">
                <span />
                EXAMINATION RESULTS
              </div>

              <h2>
                সাম্প্রতিক পরীক্ষার
                <span> ফলাফল</span>
              </h2>

              <p>
                কর্তৃপক্ষ কর্তৃক প্রকাশিত পরীক্ষার ফলাফল এখানে পাওয়া যাবে।
              </p>
            </div>

            <Link to="/results" className="home-section-link">
              সব ফলাফল
              <ArrowUpRight size={17} />
            </Link>
          </div>

          {resultLoading ? (
            <div className="home-loading-card">
              <div className="home-loader" />
              <p>ফলাফল লোড হচ্ছে...</p>
            </div>
          ) : resultError ? (
            <div className="home-empty-card">
              <Award size={28} />
              <h3>ফলাফল লোড করা যায়নি</h3>
              <p>কিছুক্ষণ পরে আবার চেষ্টা করুন।</p>
            </div>
          ) : results.length > 0 ? (
            <div className="home-results-grid">
              {results.map((item, index) => (
                <article
                  className="home-result-card"
                  key={item.id}
                  data-reveal
                  style={{ '--reveal-delay': `${index * 100}ms` }}
                >
                  <div className="home-result-card-top">
                    <div className="home-result-icon">
                      <Award size={23} />
                    </div>

                    <span className="home-result-badge">
                      <i />
                      PUBLISHED
                    </span>
                  </div>

                  <div className="home-result-content">
                    <small>EXAMINATION RESULT</small>
                    <h3>{item.exam || 'পরীক্ষার ফলাফল'}</h3>

                    <p>
                      {item.description || 'প্রকাশিত পরীক্ষার ফলাফল।'}
                    </p>

                    {item.createdAt && (
                      <span className="home-result-date">
                        {formatDate(item.createdAt)}
                      </span>
                    )}
                  </div>

                  <div className="home-result-actions">
                    {item.pdfUrl ? (
                      <a
                        className="home-result-btn"
                        href={item.pdfUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        PDF দেখুন
                        <FileDown size={16} />
                      </a>
                    ) : (
                      <Link className="home-result-btn" to="/results">
                        ফলাফল দেখুন
                        <ArrowRight size={16} />
                      </Link>
                    )}
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="home-empty-card">
              <Award size={28} />
              <h3>এখনও কোনো ফলাফল প্রকাশিত হয়নি</h3>
              <p>ফলাফল প্রকাশিত হলে এখানে স্বয়ংক্রিয়ভাবে দেখা যাবে।</p>
              <Link to="/results" className="home-empty-link">
                ফলাফল বিভাগ দেখুন
                <ArrowRight size={16} />
              </Link>
            </div>
          )}

        </div>
      </section>

      {/* PREMIUM CTA */}
      <section className="home-cta-section">
        <div className="container">
          <div className="home-cta-card" data-reveal>
            <div className="home-cta-glow" />

            <div className="home-cta-content">
              <div className="home-section-kicker">
                <span />
                STAY INFORMED
              </div>

              <h2>
                প্রতিটি গুরুত্বপূর্ণ আপডেট,
                <br />
                <span>এখন আপনার হাতের মুঠোয়।</span>
              </h2>

              <p>
                নোটিশ, আবেদনপত্র ও ফলাফলের জন্য
                প্রান্তিক অ্যাসোসিয়েশনের ডিজিটাল প্ল্যাটফর্মে যুক্ত থাকুন।
              </p>

              <Link to="/notices" className="home-cta-btn">
                নোটিশ দেখুন
                <ArrowUpRight size={18} />
              </Link>
            </div>

            <div className="home-cta-art">
              <div className="home-cta-orbit" />
              <div className="home-cta-icon">
                <BookOpen size={52} strokeWidth={1.3} />
              </div>
              <div className="home-cta-mini-card">
                <ShieldCheck size={19} />
                <span>Trusted Information</span>
              </div>
              <div className="home-cta-spark">✦</div>
            </div>
          </div>
        </div>
      </section>

    </div>
  )
}
