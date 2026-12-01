
import { useEffect, useState } from 'react'

import {
  Mail,
  Phone,
  MapPin,
  ArrowRight,
  MessageCircle,
  ShieldCheck,
  Clock,
  Headphones,
  Sparkles,
  Facebook,
  Instagram,
  Youtube,
  Globe
} from 'lucide-react'

import { Link } from 'react-router-dom'
import { doc, onSnapshot } from 'firebase/firestore'

import { db } from '../firebase'
import './Contact.css'

const supportItems = [
  {
    icon: MessageCircle,
    title: 'যোগাযোগের মাধ্যম',
    description: 'অনুমোদিত যোগাযোগের তথ্য প্রকাশিত হলে এই বিভাগে পাওয়া যাবে।'
  },
  {
    icon: Clock,
    title: 'যোগাযোগের সময়',
    description: 'অফিসের নির্ধারিত সময় কর্তৃপক্ষের অনুমোদন অনুযায়ী যুক্ত হবে।'
  },
  {
    icon: Headphones,
    title: 'সহায়তা',
    description: 'প্রয়োজনীয় তথ্য ও পরিষেবা সম্পর্কে ওয়েবসাইটের সংশ্লিষ্ট বিভাগ দেখুন।'
  }
]

export default function Contact() {
  const [settings, setSettings] = useState({
    email: '',
    phone: '',
    address: '',
    website: '',
    facebook: '',
    instagram: '',
    youtube: ''
  })

  // Live contact information from Firestore `settings/general`
  // (managed from Admin Panel → Settings). Whenever a field is
  // empty or the document cannot be read, the placeholder text
  // below stays visible so the page never looks broken.
  useEffect(() => {
    const settingsRef = doc(db, 'settings', 'general')

    const unsubscribe = onSnapshot(
      settingsRef,
      snapshot => {
        if (snapshot.exists()) {
          const data = snapshot.data()

          setSettings(previous => ({
            ...previous,
            email: data.email || '',
            phone: data.phone || '',
            address: data.address || '',
            website: data.website || '',
            facebook: data.facebook || '',
            instagram: data.instagram || '',
            youtube: data.youtube || ''
          }))
        }
      },
      () => {
        // Settings could not be read — keep the placeholder information.
      }
    )

    return () => unsubscribe()
  }, [])

  const email = settings.email.trim()
  const phone = settings.phone.trim()
  const address = settings.address.trim()

  const contactItems = [
    {
      icon: Mail,
      number: '01',
      title: 'ইমেল',
      subtitle: 'EMAIL ADDRESS',
      value: email,
      href: email ? `mailto:${email}` : '',
      description: 'অ্যাসোসিয়েশনের অনুমোদিত ইমেল ঠিকানা এখানে যুক্ত হবে।',
      status: 'ইমেল তথ্য শীঘ্রই প্রকাশিত হবে',
      activeStatus: 'ইমেল পাঠিয়ে যোগাযোগ করুন'
    },
    {
      icon: Phone,
      number: '02',
      title: 'ফোন',
      subtitle: 'PHONE NUMBER',
      value: phone,
      href: phone ? `tel:${phone.replace(/\s+/g, '')}` : '',
      description: 'অ্যাসোসিয়েশনের অনুমোদিত যোগাযোগ নম্বর এখানে যুক্ত হবে।',
      status: 'যোগাযোগ নম্বর শীঘ্রই প্রকাশিত হবে',
      activeStatus: 'ফোন করে যোগাযোগ করুন'
    },
    {
      icon: MapPin,
      number: '03',
      title: 'ঠিকানা',
      subtitle: 'OFFICE ADDRESS',
      value: address,
      href: '',
      description: 'অ্যাসোসিয়েশনের অনুমোদিত অফিসের ঠিকানা এখানে যুক্ত হবে।',
      status: 'অফিসের ঠিকানা শীঘ্রই প্রকাশিত হবে',
      activeStatus: 'অফিসে সরাসরি যোগাযোগ করুন'
    }
  ]

  const socialLinks = [
    { icon: Globe, label: 'Website', href: settings.website.trim() },
    { icon: Facebook, label: 'Facebook', href: settings.facebook.trim() },
    { icon: Instagram, label: 'Instagram', href: settings.instagram.trim() },
    { icon: Youtube, label: 'YouTube', href: settings.youtube.trim() }
  ].filter(link => link.href)

  const hasContactInfo = Boolean(email || phone || address)

  return (
    <div className="contact-page">

      {/* HERO SECTION */}

      <section className="contact-hero">

        <div className="contact-hero-decoration contact-hero-decoration-one" />
        <div className="contact-hero-decoration contact-hero-decoration-two" />

        <div className="contact-container contact-hero-layout">

          <div className="contact-hero-content">

            <div className="contact-eyebrow">
              <Sparkles size={15} />
              <span>GET IN TOUCH</span>
            </div>

            <h1>
              আমাদের সঙ্গে
              <span> যোগাযোগ</span>
            </h1>

            <p>
              প্রান্তিক অ্যাসোসিয়েশনের প্রয়োজনীয় যোগাযোগের তথ্য,
              সহায়তা এবং বিভিন্ন পরিষেবা সম্পর্কে জানতে এই পেজটি
              ব্যবহার করুন।
            </p>

            <div className="contact-hero-actions">

              <a href="#contact-information" className="contact-primary-btn">
                যোগাযোগের তথ্য
                <ArrowRight size={17} />
              </a>

              <Link to="/applications" className="contact-secondary-btn">
                আবেদন করুন
              </Link>

            </div>

            <div className="contact-hero-footer">
              <span>PRANTIK ASSOCIATION</span>
              <span className="contact-footer-line" />
              <span>WE ARE HERE TO HELP</span>
            </div>

          </div>

          <div className="contact-hero-visual">

            <div className="contact-orbit contact-orbit-one" />
            <div className="contact-orbit contact-orbit-two" />

            <div className="contact-visual-card">

              <div className="contact-visual-icon">
                <MessageCircle size={38} />
              </div>

              <span>STAY CONNECTED</span>

              <h2>যোগাযোগ রাখুন</h2>

              <div className="contact-visual-divider" />

              <p>
                একসাথে এগিয়ে চলি,
                সহযোগিতার বন্ধনে।
              </p>

              <div className="contact-visual-status">
                <span />
                PRANTIK ASSOCIATION
              </div>

            </div>

            <div className="contact-floating-icon contact-floating-one">
              <Mail size={21} />
            </div>

            <div className="contact-floating-icon contact-floating-two">
              <Phone size={21} />
            </div>

          </div>

        </div>

      </section>

      {/* CONTACT INFORMATION */}

      <section className="contact-information" id="contact-information">

        <div className="contact-container">

          <div className="contact-section-heading">

            <span>CONTACT INFORMATION</span>

            <h2>যোগাযোগের তথ্য</h2>

            <p>
              প্রান্তিক অ্যাসোসিয়েশনের সঙ্গে যোগাযোগের
              অনুমোদিত তথ্য এখানে পাওয়া যাবে।
            </p>

          </div>

          <div className="contact-information-grid">

            {contactItems.map((item) => {

              const Icon = item.icon

              return (
                <article className="contact-info-card" key={item.number}>

                  <div className="contact-info-top">

                    <div className="contact-info-icon">
                      <Icon size={27} />
                    </div>

                    <span className="contact-info-number">
                      {item.number}
                    </span>

                  </div>

                  <span className="contact-info-subtitle">
                    {item.subtitle}
                  </span>

                  <h3>{item.title}</h3>

                  {item.value ? (
                    <p>
                      {item.href ? (
                        <a href={item.href}>{item.value}</a>
                      ) : (
                        item.value
                      )}
                    </p>
                  ) : (
                    <p>{item.description}</p>
                  )}

                  <div className="contact-info-status">
                    <span />
                    {item.value ? item.activeStatus : item.status}
                  </div>

                  <div className="contact-info-bottom" />

                </article>
              )

            })}

          </div>

          {socialLinks.length > 0 && (

            <div className="contact-social-row">

              <span className="contact-social-label">
                সোশ্যাল মিডিয়ায় যুক্ত থাকুন
              </span>

              <div className="contact-social-links">

                {socialLinks.map((link) => {

                  const SocialIcon = link.icon

                  return (
                    <a
                      key={link.label}
                      href={link.href}
                      target="_blank"
                      rel="noreferrer"
                      className="contact-social-link"
                    >
                      <SocialIcon size={18} />
                      {link.label}
                    </a>
                  )

                })}

              </div>

            </div>

          )}

        </div>

      </section>

      {/* SUPPORT SECTION */}

      <section className="contact-support-section">

        <div className="contact-container">

          <div className="contact-section-heading">

            <span>HOW WE CAN HELP</span>

            <h2>আমাদের পরিষেবা</h2>

            <p>
              ওয়েবসাইটের বিভিন্ন বিভাগ থেকে প্রয়োজনীয়
              তথ্য ও পরিষেবা খুঁজে নিন।
            </p>

          </div>

          <div className="contact-support-grid">

            {supportItems.map((item, index) => {

              const Icon = item.icon

              return (
                <article className="contact-support-card" key={item.title}>

                  <div className="contact-support-number">
                    0{index + 1}
                  </div>

                  <div className="contact-support-icon">
                    <Icon size={25} />
                  </div>

                  <h3>{item.title}</h3>

                  <p>{item.description}</p>

                </article>
              )

            })}

          </div>

        </div>

      </section>

      {/* CTA SECTION */}

      <section className="contact-cta-section">

        <div className="contact-container">

          <div className="contact-cta-card">

            <div className="contact-cta-decoration" />

            <div className="contact-cta-icon">
              <ShieldCheck size={32} />
            </div>

            <span className="contact-cta-label">
              PRANTIK ASSOCIATION
            </span>

            <h2>
              প্রয়োজনীয় তথ্য খুঁজছেন?
            </h2>

            <p>
              আমাদের ওয়েবসাইটে প্রকাশিত বিজ্ঞপ্তি,
              ফলাফল এবং আবেদন সংক্রান্ত তথ্য দেখে নিন।
            </p>

            <div className="contact-cta-actions">

              <Link to="/notices" className="contact-cta-primary">
                বিজ্ঞপ্তি দেখুন
                <ArrowRight size={17} />
              </Link>

              <Link to="/results" className="contact-cta-secondary">
                ফলাফল দেখুন
              </Link>

            </div>

          </div>

        </div>

      </section>

      {/* DISCLAIMER */}

      <section className="contact-disclaimer">

        <div className="contact-container">

          <ShieldCheck size={18} />

          <p>
            {hasContactInfo
              ? 'এই পেজে প্রকাশিত যোগাযোগের তথ্য অ্যাসোসিয়েশন কর্তৃপক্ষের অনুমোদিত।'
              : 'যোগাযোগের ইমেল, ফোন নম্বর এবং অফিসের ঠিকানা কর্তৃপক্ষের অনুমোদনের পর প্রকাশ করা হবে।'}
          </p>

        </div>

      </section>

    </div>
  )
}
