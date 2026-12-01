
import {
  ShieldCheck,
  Users,
  BookOpen,
  Target,
  Eye,
  HeartHandshake,
  GraduationCap,
  ArrowRight,
  Sparkles,
  Landmark
} from 'lucide-react'

import { Link } from 'react-router-dom'
import './About.css'

const values = [
  {
    icon: Users,
    number: '01',
    title: 'আমাদের পরিচয়',
    description:
      'প্রান্তিক অ্যাসোসিয়েশন একটি সংগঠিত উদ্যোগ, যার মাধ্যমে সদস্যদের মধ্যে যোগাযোগ, সহযোগিতা ও তথ্যের আদান-প্রদান সহজ করা আমাদের উদ্দেশ্য।'
  },
  {
    icon: Target,
    number: '02',
    title: 'আমাদের লক্ষ্য',
    description:
      'শিক্ষা, প্রয়োজনীয় তথ্য এবং সংগঠনের বিভিন্ন কার্যক্রমকে সহজ ও সবার কাছে পৌঁছে দেওয়ার জন্য একটি নির্ভরযোগ্য ডিজিটাল মাধ্যম তৈরি করা।'
  },
  {
    icon: Eye,
    number: '03',
    title: 'আমাদের দৃষ্টিভঙ্গি',
    description:
      'স্বচ্ছতা, সহযোগিতা এবং প্রযুক্তির সঠিক ব্যবহারের মাধ্যমে একটি সুন্দর ও সুসংগঠিত ভবিষ্যতের দিকে এগিয়ে যাওয়া।'
  }
]

const principles = [
  {
    icon: ShieldCheck,
    title: 'বিশ্বস্ত তথ্য',
    description: 'অনুমোদিত ও প্রয়োজনীয় তথ্য প্রকাশের উপর গুরুত্ব।'
  },
  {
    icon: HeartHandshake,
    title: 'পারস্পরিক সহযোগিতা',
    description: 'সদস্যদের মধ্যে যোগাযোগ ও সহযোগিতার পরিবেশ।'
  },
  {
    icon: GraduationCap,
    title: 'শিক্ষার প্রসার',
    description: 'শিক্ষা সংক্রান্ত তথ্য ও সুযোগ সহজে পৌঁছে দেওয়া।'
  },
  {
    icon: Landmark,
    title: 'সাংগঠনিক স্বচ্ছতা',
    description: 'সংগঠনের কার্যক্রমে দায়িত্বশীলতা ও স্বচ্ছতা।'
  }
]

export default function About() {
  return (
    <div className="about-page">

      <section className="about-hero">
        <div className="about-hero-decoration about-decoration-one" />
        <div className="about-hero-decoration about-decoration-two" />

        <div className="about-container about-hero-content">
          <div className="about-eyebrow">
            <Sparkles size={15} />
            <span>GET TO KNOW US</span>
          </div>

          <h1>
            আমাদের <span>সম্পর্কে</span>
          </h1>

          <p>
            প্রান্তিক অ্যাসোসিয়েশনের পরিচিতি, উদ্দেশ্য,
            মূল্যবোধ এবং আমাদের পথচলার কথা।
          </p>

          <div className="about-hero-actions">
            <Link to="/notices" className="about-primary-btn">
              বিজ্ঞপ্তি দেখুন
              <ArrowRight size={17} />
            </Link>

            <Link to="/applications" className="about-secondary-btn">
              যোগাযোগ ও আবেদন
            </Link>
          </div>

          <div className="about-hero-bottom">
            <span>PRANTIK ASSOCIATION</span>
            <span className="about-hero-line" />
            <span>UNITY · TRUST · PROGRESS</span>
          </div>
        </div>

        <div className="about-hero-art">
          <div className="about-art-ring ring-one" />
          <div className="about-art-ring ring-two" />

          <div className="about-art-card">
            <div className="about-art-icon">
              <Users size={34} />
            </div>
            <span>একসাথে এগিয়ে চলা</span>
            <strong>প্রান্তিক অ্যাসোসিয়েশন</strong>
            <div className="about-art-divider" />
            <small>একতা · সহযোগিতা · অগ্রগতি</small>
          </div>

          <div className="about-floating-icon floating-one">
            <BookOpen size={21} />
          </div>

          <div className="about-floating-icon floating-two">
            <ShieldCheck size={21} />
          </div>
        </div>
      </section>

      <section className="about-introduction">
        <div className="about-container">
          <div className="about-section-heading">
            <span>WHO WE ARE</span>
            <h2>প্রান্তিক অ্যাসোসিয়েশন</h2>
            <p>
              পরিচিতি থেকে উদ্দেশ্য—আমাদের সংগঠনের মূল ভাবনা।
            </p>
          </div>

          <div className="about-intro-layout">
            <div className="about-intro-visual">
              <div className="about-intro-symbol">
                <Users size={54} />
              </div>
              <span>একসাথে, আরও এগিয়ে</span>
              <strong>আমাদের পথচলা</strong>
              <div className="about-intro-decoration" />
            </div>

            <div className="about-intro-text">
              <div className="about-small-label">
                <span /> আমাদের পরিচিতি
              </div>

              <h3>
                সহযোগিতা ও
                <span> অগ্রগতির </span>
                একটি সম্মিলিত উদ্যোগ
              </h3>

              <p>
                প্রান্তিক অ্যাসোসিয়েশনের এই ওয়েবসাইটটি সংগঠনের
                প্রয়োজনীয় তথ্য, বিজ্ঞপ্তি, ফলাফল এবং বিভিন্ন
                পরিষেবা সহজে সবার কাছে পৌঁছে দেওয়ার একটি ডিজিটাল
                মাধ্যম হিসেবে তৈরি করা হয়েছে।
              </p>

              <p>
                সংগঠনের প্রকৃত ইতিহাস, প্রতিষ্ঠার তারিখ,
                সাংগঠনিক বিবরণ এবং অন্যান্য তথ্য কর্তৃপক্ষের
                অনুমোদন অনুযায়ী এখানে যুক্ত করা হবে।
              </p>

              <Link to="/notices" className="about-text-link">
                সর্বশেষ বিজ্ঞপ্তি দেখুন
                <ArrowRight size={17} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="about-values-section">
        <div className="about-container">
          <div className="about-section-heading">
            <span>OUR PURPOSE</span>
            <h2>আমাদের লক্ষ্য ও উদ্দেশ্য</h2>
            <p>
              যে বিষয়গুলো আমাদের কাজের মূল ভিত্তি।
            </p>
          </div>

          <div className="about-values-grid">
            {values.map((item) => {
              const Icon = item.icon

              return (
                <article className="about-value-card" key={item.number}>
                  <div className="about-value-top">
                    <div className="about-value-icon">
                      <Icon size={25} />
                    </div>
                    <span>{item.number}</span>
                  </div>

                  <h3>{item.title}</h3>
                  <p>{item.description}</p>

                  <div className="about-value-bottom">
                    <span />
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      <section className="about-principles-section">
        <div className="about-container">
          <div className="about-section-heading">
            <span>WHAT WE BELIEVE</span>
            <h2>আমাদের মূল মূল্যবোধ</h2>
            <p>
              আমাদের প্রতিটি উদ্যোগে যে বিষয়গুলোকে গুরুত্ব দেওয়া হয়।
            </p>
          </div>

          <div className="about-principles-grid">
            {principles.map((item, index) => {
              const Icon = item.icon

              return (
                <div className="about-principle-card" key={item.title}>
                  <div className="about-principle-number">
                    0{index + 1}
                  </div>

                  <div className="about-principle-icon">
                    <Icon size={25} />
                  </div>

                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <section className="about-journey-section">
        <div className="about-container">
          <div className="about-journey-card">
            <div className="about-journey-content">
              <span>OUR JOURNEY</span>
              <h2>আমাদের পথচলা অব্যাহত</h2>
              <p>
                সংগঠনের প্রতিষ্ঠা, গুরুত্বপূর্ণ মাইলফলক এবং
                কার্যক্রমের ইতিহাস কর্তৃপক্ষের অনুমোদিত তথ্য
                অনুযায়ী এখানে প্রকাশ করা হবে।
              </p>
            </div>

            <div className="about-journey-icon">
              <Sparkles size={43} />
            </div>
          </div>
        </div>
      </section>

      <section className="about-cta-section">
        <div className="about-container">
          <div className="about-cta-card">
            <div className="about-cta-decoration" />

            <div className="about-cta-icon">
              <HeartHandshake size={31} />
            </div>

            <h2>প্রান্তিক অ্যাসোসিয়েশনের সঙ্গে যুক্ত থাকুন</h2>

            <p>
              সর্বশেষ বিজ্ঞপ্তি, ফলাফল এবং প্রয়োজনীয় তথ্য জানতে
              আমাদের ওয়েবসাইটের বিভিন্ন বিভাগ ঘুরে দেখুন।
            </p>

            <div className="about-cta-actions">
              <Link to="/notices" className="about-cta-btn">
                বিজ্ঞপ্তি দেখুন
                <ArrowRight size={17} />
              </Link>

              <Link to="/results" className="about-cta-secondary">
                ফলাফল দেখুন
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="about-disclaimer">
        <div className="about-container">
          <ShieldCheck size={17} />
          <p>
            সংগঠনের প্রকৃত ইতিহাস, ঠিকানা, সদস্যদের নাম ও
            অন্যান্য সাংগঠনিক তথ্য কর্তৃপক্ষের অনুমোদন অনুযায়ী
            প্রকাশ করা উচিত।
          </p>
        </div>
      </div>

    </div>
  )
}
