
import { useEffect, useRef, lazy, Suspense } from 'react'
import { Routes, Route, Link } from 'react-router-dom'

import Layout from './components/Layout'
import Home from './pages/Home'
import Notices from './pages/Notices'
import Applications from './pages/Applications'
import Results from './pages/Results'
import Downloads from './pages/Downloads'
import About from './pages/About'
import Contact from './pages/Contact'
import Notifications from './pages/Notifications'

// Admin panel is code-split: it (and Firebase Auth/Firestore admin code)
// loads only when someone visits /admin, keeping the public bundle smaller.
const Admin = lazy(() => import('./pages/Admin'))

function PageTransition({ children }) {
  const pageRef = useRef(null)

  useEffect(() => {
    const root = pageRef.current

    if (!root) return

    const selector = [
      '[data-reveal]',
      '.section-heading',
      '.feature-card',
      '.notice-item',
      '.notice-card',
      '.application-card',
      '.result-card',
      '.download-card',
      '.admin-stat-card',
      '.admin-panel-card',
      '.page-hero',
      '.page-content'
    ].join(',')

    let observer

    function scanElements() {
      const elements = root.querySelectorAll(selector)

      elements.forEach(element => {
        if (element.dataset.prantikObserved === 'true') return

        element.dataset.prantikObserved = 'true'
        element.classList.add('prantik-scroll-reveal')

        if (observer) {
          observer.observe(element)
        } else {
          element.classList.add('prantik-scroll-visible')
        }
      })
    }

    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        entries => {
          entries.forEach(entry => {
            if (entry.isIntersecting) {
              entry.target.classList.add('prantik-scroll-visible')
              observer.unobserve(entry.target)
            }
          })
        },
        {
          threshold: 0.08,
          rootMargin: '0px 0px -45px 0px'
        }
      )
    }

    scanElements()

    // Observe newly added Firestore-loaded content
    const mutationObserver = new MutationObserver(() => {
      scanElements()
    })

    mutationObserver.observe(root, {
      childList: true,
      subtree: true
    })

    return () => {
      mutationObserver.disconnect()

      if (observer) {
        observer.disconnect()
      }
    }
  }, [])

  return (
    <div
      ref={pageRef}
      className="prantik-page-transition"
    >
      {children}
    </div>
  )
}

function NotFound() {
  return (
    <div className="container page-content">
      <h1>পৃষ্ঠা পাওয়া যায়নি</h1>

      <p>
        আপনি যে পৃষ্ঠাটি খুঁজছেন সেটি পাওয়া যাচ্ছে না।
      </p>

      <Link className="text-link" to="/">
        হোম পেজে ফিরে যান
      </Link>
    </div>
  )
}

export default function App() {
  return (
    <Routes>
      {/* Admin Panel */}
      <Route
        path="/admin"
        element={
          <PageTransition>
            <Suspense
              fallback={
                <div className="container page-content">
                  <p>অ্যাডমিন প্যানেল লোড হচ্ছে...</p>
                </div>
              }
            >
              <Admin />
            </Suspense>
          </PageTransition>
        }
      />

      {/* Public Website */}
      <Route path="/" element={<Layout />}>
        <Route
          index
          element={
            <PageTransition>
              <Home />
            </PageTransition>
          }
        />

        <Route
          path="notices"
          element={
            <PageTransition>
              <Notices />
            </PageTransition>
          }
        />

        <Route
          path="applications"
          element={
            <PageTransition>
              <Applications />
            </PageTransition>
          }
        />

        <Route
          path="results"
          element={
            <PageTransition>
              <Results />
            </PageTransition>
          }
        />

        <Route
          path="notifications"
          element={
            <PageTransition>
              <Notifications />
            </PageTransition>
          }
        />

        <Route
          path="downloads"
          element={
            <PageTransition>
              <Downloads />
            </PageTransition>
          }
        />

        <Route
          path="about"
          element={
            <PageTransition>
              <About />
            </PageTransition>
          }
        />

        <Route
          path="contact"
          element={
            <PageTransition>
              <Contact />
            </PageTransition>
          }
        />

        <Route
          path="*"
          element={
            <PageTransition>
              <NotFound />
            </PageTransition>
          }
        />
      </Route>
    </Routes>
  )
}
