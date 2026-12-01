
import { useEffect, useState } from 'react'
import {
  FileText,
  Download,
  ExternalLink,
  Send,
  X,
  CheckCircle,
  ShieldCheck,
  ClipboardList,
  ArrowRight,
  Sparkles,
  Clock3,
  UserRound,
  Phone,
  Mail,
  MessageSquareText
} from 'lucide-react'

import { applications } from '../data/demoData'
import { addDoc, collection, serverTimestamp } from 'firebase/firestore'
import { db } from '../firebase'

import './Applications.css'

export default function Applications() {
  const [selectedApplication, setSelectedApplication] = useState(null)
  const [printApplication, setPrintApplication] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    details: ''
  })

  // Blank-form printing: render the print-only form for the chosen
  // application, then open the browser print dialog (Save as PDF works too).
  useEffect(() => {
    if (!printApplication) return

    const timer = setTimeout(() => window.print(), 80)
    const clear = () => setPrintApplication(null)

    window.addEventListener('afterprint', clear)

    return () => {
      clearTimeout(timer)
      window.removeEventListener('afterprint', clear)
    }
  }, [printApplication])

  function handlePrintForm(application) {
    setPrintApplication(application)
  }

  function handleChange(e) {
    const { name, value } = e.target
    setForm(prev => ({ ...prev, [name]: value }))
  }

  function openApplication(application) {
    setSelectedApplication(application)
    setSuccess(false)
    setError('')

    setForm({
      name: '',
      phone: '',
      email: '',
      details: ''
    })

    setTimeout(() => {
      document.getElementById('application-form-section')?.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      })
    }, 100)
  }

  function closeApplication() {
    if (submitting) return

    setSelectedApplication(null)
    setSuccess(false)
    setError('')
  }

  async function handleSubmit(e) {
    e.preventDefault()

    if (!selectedApplication) return

    const applicantName = form.name.trim()
    const phone = form.phone.trim()
    const email = form.email.trim()
    const details = form.details.trim()

    if (!applicantName || applicantName.length > 100) {
      setError('সঠিক আবেদনকারীর নাম লিখুন।')
      return
    }

    if (!/^[0-9]{10}$/.test(phone)) {
      setError('সঠিক ১০ সংখ্যার মোবাইল নম্বর দিন।')
      return
    }

    if (email.length > 150) {
      setError('ইমেল ১৫০ অক্ষরের মধ্যে লিখুন।')
      return
    }

    if (!details || details.length > 2000) {
      setError('আবেদনের বিবরণ লিখুন (সর্বোচ্চ ২০০০ অক্ষর)।')
      return
    }

    setSubmitting(true)
    setError('')
    setSuccess(false)

    try {
      await addDoc(collection(db, 'applications'), {
        applicationTitle: selectedApplication.title || '',
        applicationType: selectedApplication.type || '',
        applicantName,
        phone,
        email,
        details,
        status: 'Pending',
        createdAt: serverTimestamp()
      })

      setSuccess(true)

      setForm({
        name: '',
        phone: '',
        email: '',
        details: ''
      })
    } catch (err) {
      console.error('Application submission error:', err)

      setError(
        'আবেদন জমা করা যায়নি। ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।'
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="applications-page">

      {/* HERO SECTION */}
      <section className="applications-hero">
        <div className="applications-hero-decoration app-decoration-one" />
        <div className="applications-hero-decoration app-decoration-two" />

        <div className="container applications-hero-inner">

          <div className="applications-hero-content">
            <span className="applications-eyebrow">
              <Sparkles size={14} />
              APPLICATION CENTRE
            </span>

            <h1>
              আপনার প্রয়োজনীয়
              <span> আবেদনপত্র</span>
              <br />
              এখন অনলাইনেই
            </h1>

            <p>
              প্রান্তিক অ্যাসোসিয়েশনের বিভিন্ন আবেদনপত্র সহজেই
              নির্বাচন করুন এবং অনলাইনে আবেদন জমা দিন।
            </p>

            <div className="applications-hero-actions">
              <button
                className="app-hero-button"
                onClick={() => {
                  document.getElementById('application-list')?.scrollIntoView({
                    behavior: 'smooth'
                  })
                }}
              >
                আবেদন শুরু করুন
                <ArrowRight size={17} />
              </button>

              <div className="app-hero-trust">
                <ShieldCheck size={18} />
                সহজ ও নিরাপদ আবেদন প্রক্রিয়া
              </div>
            </div>

            <div className="applications-hero-stats">
              <div>
                <strong>{applications.length.toLocaleString('bn-BD')}</strong>
                <span>আবেদনের বিভাগ</span>
              </div>

              <div className="app-stat-divider" />

              <div>
                <strong>Online</strong>
                <span>আবেদন জমা</span>
              </div>

              <div className="app-stat-divider" />

              <div>
                <strong>Easy</strong>
                <span>সহজ প্রক্রিয়া</span>
              </div>
            </div>
          </div>

          <div className="applications-hero-visual">
            <div className="app-visual-orbit app-orbit-one" />
            <div className="app-visual-orbit app-orbit-two" />

            <div className="app-floating-icon app-floating-one">
              <FileText size={22} />
            </div>

            <div className="app-floating-icon app-floating-two">
              <CheckCircle size={22} />
            </div>

            <div className="app-floating-icon app-floating-three">
              <ClipboardList size={22} />
            </div>

            <div className="app-visual-card">
              <div className="app-visual-card-top">
                <div className="app-visual-logo">
                  <FileText size={25} />
                </div>
                <span>APPLICATION</span>
              </div>

              <div className="app-visual-document">
                <div className="app-document-heading" />
                <div className="app-document-line" />
                <div className="app-document-line short" />
                <div className="app-document-gap" />
                <div className="app-document-line" />
                <div className="app-document-line medium" />
                <div className="app-document-line short" />
              </div>

              <div className="app-visual-status">
                <CheckCircle size={17} />
                Online Application
              </div>
            </div>

            <div className="app-visual-caption">
              <ShieldCheck size={16} />
              সহজ আবেদন, স্বচ্ছ প্রক্রিয়া
            </div>
          </div>

        </div>
      </section>

      {/* APPLICATION LIST */}
      <section className="applications-list-section" id="application-list">
        <div className="container">

          <div className="applications-section-heading">
            <div>
              <span className="applications-section-label">
                <ClipboardList size={15} />
                OUR SERVICES
              </span>

              <h2>
                প্রয়োজনীয় <span>আবেদনপত্র</span>
              </h2>

              <p>
                আপনার প্রয়োজন অনুযায়ী আবেদনপত্র নির্বাচন করুন।
              </p>
            </div>

            <div className="app-heading-count">
              <FileText size={17} />
              {applications.length.toLocaleString('bn-BD')} টি বিভাগ
            </div>
          </div>

          {applications.length > 0 ? (
            <div className="applications-grid">
              {applications.map((application, index) => (
                <article
                  className="application-service-card"
                  key={application.id}
                  style={{ '--app-card-index': index }}
                >
                  <div className="app-card-top">
                    <div className="app-card-icon">
                      <FileText size={25} />
                    </div>

                    <span className="app-card-number">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                  </div>

                  <span className="app-category-tag">
                    {application.type}
                  </span>

                  <h3>{application.title}</h3>

                  <p>{application.detail}</p>

                  <div className="app-card-footer">
                    <button
                      type="button"
                      className="app-card-primary-button"
                      onClick={() => openApplication(application)}
                    >
                      <ExternalLink size={16} />
                      অনলাইন আবেদন
                      <ArrowRight size={16} />
                    </button>

                    <button
                      type="button"
                      className="app-card-download-button app-card-download-enabled"
                      onClick={() => handlePrintForm(application)}
                      title="PDF ফর্ম ডাউনলোড / প্রিন্ট"
                      aria-label="PDF ফর্ম ডাউনলোড / প্রিন্ট"
                    >
                      <Download size={17} />
                    </button>
                  </div>

                  <div className="app-card-bottom-line" />
                </article>
              ))}
            </div>
          ) : (
            <div className="app-empty-state">
              <FileText size={38} />
              <h3>কোনো আবেদনপত্র পাওয়া যায়নি</h3>
              <p>পরবর্তীতে আবেদনপত্র যুক্ত করা হবে।</p>
            </div>
          )}

        </div>
      </section>

      {/* APPLICATION FORM */}
      {selectedApplication && (
        <section
          className="application-form-section"
          id="application-form-section"
        >
          <div className="container">
            <div className="application-form-wrapper">

              <div className="application-form-header">
                <div className="app-form-heading-icon">
                  <ClipboardList size={25} />
                </div>

                <div className="app-form-heading-text">
                  <span>ONLINE APPLICATION</span>
                  <h2>{selectedApplication.title}</h2>
                  <p>{selectedApplication.type}</p>
                </div>

                <button
                  type="button"
                  className="app-form-close"
                  onClick={closeApplication}
                  disabled={submitting}
                  aria-label="Close application form"
                >
                  <X size={21} />
                </button>
              </div>

              {success ? (
                <div className="app-success-state">
                  <div className="app-success-icon">
                    <CheckCircle size={42} />
                  </div>

                  <span className="app-success-label">
                    SUBMISSION SUCCESSFUL
                  </span>

                  <h3>আবেদন সফলভাবে জমা হয়েছে!</h3>

                  <p>
                    আপনার আবেদন আমরা পেয়েছি। কর্তৃপক্ষের যাচাইয়ের
                    পর পরবর্তী পদক্ষেপ জানানো হবে।
                  </p>

                  <button
                    type="button"
                    className="app-success-button"
                    onClick={closeApplication}
                  >
                    সম্পন্ন করুন
                    <ArrowRight size={17} />
                  </button>
                </div>
              ) : (
                <form
                  className="application-form"
                  onSubmit={handleSubmit}
                >
                  <div className="app-form-intro">
                    <h3>আবেদনকারীর তথ্য</h3>
                    <p>
                      নিচের প্রয়োজনীয় তথ্যগুলি সঠিকভাবে পূরণ করুন।
                      (*) চিহ্নিত ঘরগুলি অবশ্যই পূরণ করতে হবে।
                    </p>
                  </div>

                  <div className="app-form-grid">

                    <div className="app-form-field">
                      <label htmlFor="applicant-name">
                        <UserRound size={16} />
                        আবেদনকারীর নাম *
                      </label>

                      <input
                        id="applicant-name"
                        type="text"
                        name="name"
                        value={form.name}
                        onChange={handleChange}
                        placeholder="আপনার সম্পূর্ণ নাম"
                        maxLength={100}
                        autoComplete="name"
                        required
                      />
                    </div>

                    <div className="app-form-field">
                      <label htmlFor="applicant-phone">
                        <Phone size={16} />
                        মোবাইল নম্বর *
                      </label>

                      <input
                        id="applicant-phone"
                        type="tel"
                        name="phone"
                        value={form.phone}
                        onChange={handleChange}
                        placeholder="১০ সংখ্যার মোবাইল নম্বর"
                        inputMode="numeric"
                        maxLength={10}
                        autoComplete="tel"
                        required
                      />
                    </div>

                    <div className="app-form-field app-form-full">
                      <label htmlFor="applicant-email">
                        <Mail size={16} />
                        ইমেল ঠিকানা (ঐচ্ছিক)
                      </label>

                      <input
                        id="applicant-email"
                        type="email"
                        name="email"
                        value={form.email}
                        onChange={handleChange}
                        placeholder="example@email.com"
                        maxLength={150}
                        autoComplete="email"
                      />
                    </div>

                    <div className="app-form-field app-form-full">
                      <label htmlFor="application-details">
                        <MessageSquareText size={16} />
                        আবেদনের বিস্তারিত বিবরণ *
                      </label>

                      <textarea
                        id="application-details"
                        name="details"
                        value={form.details}
                        onChange={handleChange}
                        placeholder="আপনার আবেদনের কারণ ও প্রয়োজনীয় বিবরণ লিখুন..."
                        rows={5}
                        maxLength={2000}
                        required
                      />

                      <span className="app-character-count">
                        {form.details.length.toLocaleString('bn-BD')} / ২০০০
                        অক্ষর
                      </span>
                    </div>

                  </div>

                  <div className="app-privacy-note">
                    <ShieldCheck size={19} />
                    <p>
                      আপনার দেওয়া তথ্য শুধুমাত্র এই আবেদনের
                      প্রয়োজনে ব্যবহার করা হবে।
                    </p>
                  </div>

                  {error && (
                    <div className="app-error-message" role="alert">
                      <X size={17} />
                      {error}
                    </div>
                  )}

                  <div className="app-form-actions">
                    <button
                      type="submit"
                      className="app-submit-button"
                      disabled={submitting}
                    >
                      <Send size={17} />
                      {submitting ? 'আবেদন জমা হচ্ছে...' : 'আবেদন জমা দিন'}
                    </button>

                    <button
                      type="button"
                      className="app-cancel-button"
                      onClick={closeApplication}
                      disabled={submitting}
                    >
                      বাতিল করুন
                    </button>
                  </div>
                </form>
              )}

            </div>
          </div>
        </section>
      )}

      {/* PRINT-ONLY BLANK APPLICATION FORM (hidden on screen) */}
      {printApplication && (
        <div className="print-only print-application-form" aria-hidden="true">
          <div className="paf-header">
            <h1>প্রান্তিক অ্যাসোসিয়েশন</h1>
            <p className="paf-subtitle">PRANTIK ASSOCIATION</p>
            <h2>আবেদনপত্র</h2>
            <p className="paf-type">
              {printApplication.title}
              {printApplication.type ? ` — ${printApplication.type}` : ''}
            </p>
          </div>

          <div className="paf-field">
            <span className="paf-label">আবেদনকারীর নাম *</span>
            <span className="paf-line" />
          </div>

          <div className="paf-field">
            <span className="paf-label">মোবাইল নম্বর *</span>
            <span className="paf-line" />
          </div>

          <div className="paf-field">
            <span className="paf-label">ইমেল ঠিকানা (ঐচ্ছিক)</span>
            <span className="paf-line" />
          </div>

          <div className="paf-field paf-field-block">
            <span className="paf-label">আবেদনের বিস্তারিত বিবরণ *</span>
            <div className="paf-lines">
              <span /><span /><span /><span /><span /><span />
            </div>
          </div>

          <div className="paf-footer">
            <div className="paf-sign">
              <span className="paf-line" />
              <span className="paf-sign-label">তারিখ</span>
            </div>

            <div className="paf-sign">
              <span className="paf-line" />
              <span className="paf-sign-label">আবেদনকারীর স্বাক্ষর</span>
            </div>
          </div>

          <p className="paf-note">
            দ্রষ্টব্য: এই ফর্মটি পূরণ করে অ্যাসোসিয়েশনের অফিসে জমা দিন,
            অথবা ওয়েবসাইট থেকেই অনলাইনে আবেদন করুন।
          </p>
        </div>
      )}

      {/* INFORMATION SECTION */}
      <section className="applications-info-section">
        <div className="container">
          <div className="applications-info-card">

            <div className="app-info-icon">
              <Clock3 size={27} />
            </div>

            <div className="app-info-content">
              <h3>আবেদন জমা দেওয়ার পর কী হবে?</h3>
              <p>
                আবেদন জমা দেওয়ার পর কর্তৃপক্ষ আবেদনটি যাচাই করবেন।
                যাচাই সাপেক্ষে পরবর্তী সিদ্ধান্ত জানানো হবে।
              </p>
            </div>

            <div className="app-info-shield">
              <ShieldCheck size={38} />
            </div>

          </div>
        </div>
      </section>

    </div>
  )
}
