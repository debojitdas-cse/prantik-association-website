
import {
  Download,
  FileText,
  BookOpen,
  ClipboardList,
  FileCheck,
  FolderOpen,
  ShieldCheck,
  ArrowRight,
  Sparkles,
  FileDown
} from 'lucide-react'

import { Link } from 'react-router-dom'
import './Downloads.css'

const categories = [
  {
    icon: BookOpen,
    number: '01',
    title: 'সিলেবাস ও শিক্ষাসামগ্রী',
    description: 'অনুমোদিত সিলেবাস এবং প্রয়োজনীয় শিক্ষাসামগ্রী এখানে প্রকাশিত হবে।',
    type: 'EDUCATION'
  },
  {
    icon: ClipboardList,
    number: '02',
    title: 'আবেদনপত্র',
    description: 'বিভিন্ন আবেদন সংক্রান্ত প্রয়োজনীয় ফর্ম এখানে পাওয়া যাবে।',
    type: 'APPLICATIONS'
  },
  {
    icon: FileCheck,
    number: '03',
    title: 'নির্দেশিকা ও নথিপত্র',
    description: 'সংগঠনের অনুমোদিত নির্দেশিকা এবং প্রয়োজনীয় নথি এখানে থাকবে।',
    type: 'DOCUMENTS'
  },
  {
    icon: FileText,
    number: '04',
    title: 'অন্যান্য ডকুমেন্ট',
    description: 'অন্যান্য প্রয়োজনীয় PDF ও ডাউনলোডযোগ্য ফাইল এখানে যুক্ত হবে।',
    type: 'OTHERS'
  }
]

export default function Downloads() {
  return (
    <div className="downloads-page">

      {/* HERO SECTION */}

      <section className="downloads-hero">

        <div className="downloads-hero-decoration downloads-decoration-one" />
        <div className="downloads-hero-decoration downloads-decoration-two" />

        <div className="downloads-container downloads-hero-layout">

          <div className="downloads-hero-content">

            <div className="downloads-eyebrow">
              <Sparkles size={15} />
              <span>DOWNLOAD CENTRE</span>
            </div>

            <h1>
              ডাউনলোড
              <span> সেন্টার</span>
            </h1>

            <p>
              সিলেবাস, আবেদনপত্র, নির্দেশিকা এবং অন্যান্য
              প্রয়োজনীয় নথি এক জায়গায় খুঁজে নিন।
            </p>

            <a href="#download-categories" className="downloads-primary-btn">
              ডকুমেন্ট বিভাগ দেখুন
              <ArrowRight size={17} />
            </a>

            <div className="downloads-hero-footer">
              <span>PRANTIK ASSOCIATION</span>
              <span className="downloads-footer-line" />
              <span>DOCUMENT RESOURCE CENTRE</span>
            </div>

          </div>

          <div className="downloads-hero-visual">

            <div className="downloads-orbit downloads-orbit-one" />
            <div className="downloads-orbit downloads-orbit-two" />

            <div className="downloads-visual-card">

              <div className="downloads-visual-icon">
                <FolderOpen size={39} />
              </div>

              <span>YOUR DOCUMENT HUB</span>

              <h2>এক জায়গায় প্রয়োজনীয় নথি</h2>

              <div className="downloads-visual-divider" />

              <div className="downloads-visual-file">
                <FileText size={19} />
                <span>PDF Documents</span>
              </div>

              <div className="downloads-visual-file">
                <FileCheck size={19} />
                <span>Official Resources</span>
              </div>

            </div>

            <div className="downloads-floating-icon downloads-floating-one">
              <Download size={21} />
            </div>

            <div className="downloads-floating-icon downloads-floating-two">
              <FileText size={21} />
            </div>

          </div>

        </div>

      </section>

      {/* CATEGORY SECTION */}

      <section className="downloads-categories" id="download-categories">

        <div className="downloads-container">

          <div className="downloads-section-heading">

            <span>EXPLORE RESOURCES</span>

            <h2>ডকুমেন্ট বিভাগ</h2>

            <p>
              প্রয়োজন অনুযায়ী বিভিন্ন ধরনের ডকুমেন্টের বিভাগ বেছে নিন।
            </p>

          </div>

          <div className="downloads-category-grid">

            {categories.map((item) => {

              const Icon = item.icon

              return (
                <article className="downloads-category-card" key={item.number}>

                  <div className="downloads-category-top">

                    <div className="downloads-category-icon">
                      <Icon size={26} />
                    </div>

                    <span className="downloads-category-number">
                      {item.number}
                    </span>

                  </div>

                  <span className="downloads-category-type">
                    {item.type}
                  </span>

                  <h3>{item.title}</h3>

                  <p>{item.description}</p>

                  <div className="downloads-category-bottom">
                    <span className="downloads-category-dot" />
                    <span>ডকুমেন্ট শীঘ্রই প্রকাশিত হবে</span>
                  </div>

                  <div className="downloads-category-line" />

                </article>
              )

            })}

          </div>

        </div>

      </section>

      {/* EMPTY STATE */}

      <section className="downloads-empty-section">

        <div className="downloads-container">

          <div className="downloads-empty-card">

            <div className="downloads-empty-decoration" />

            <div className="downloads-empty-icon">
              <FolderOpen size={39} />
              <span>
                <Download size={17} />
              </span>
            </div>

            <span className="downloads-empty-label">
              DOWNLOAD LIBRARY
            </span>

            <h2>এখনও কোনো ফাইল প্রকাশিত হয়নি</h2>

            <p>
              অনুমোদিত PDF, আবেদনপত্র এবং প্রয়োজনীয় ডকুমেন্ট
              প্রকাশিত হলে সেগুলি এখানে দেখা ও ডাউনলোড করা যাবে।
            </p>

            <div className="downloads-empty-status">
              <span />
              নতুন ডকুমেন্টের জন্য অপেক্ষা করুন
            </div>

          </div>

        </div>

      </section>

      {/* QUICK LINKS */}

      <section className="downloads-quick-section">

        <div className="downloads-container">

          <div className="downloads-section-heading">
            <span>QUICK ACCESS</span>
            <h2>অন্যান্য প্রয়োজনীয় বিভাগ</h2>
            <p>ওয়েবসাইটের অন্যান্য পরিষেবা সরাসরি ব্যবহার করুন।</p>
          </div>

          <div className="downloads-quick-grid">

            <Link to="/notices" className="downloads-quick-card">
              <div className="downloads-quick-icon">
                <FileText size={23} />
              </div>

              <div>
                <h3>বিজ্ঞপ্তি</h3>
                <p>সর্বশেষ বিজ্ঞপ্তি দেখুন</p>
              </div>

              <ArrowRight size={19} />
            </Link>

            <Link to="/results" className="downloads-quick-card">
              <div className="downloads-quick-icon">
                <FileCheck size={23} />
              </div>

              <div>
                <h3>ফলাফল</h3>
                <p>প্রকাশিত ফলাফল দেখুন</p>
              </div>

              <ArrowRight size={19} />
            </Link>

            <Link to="/applications" className="downloads-quick-card">
              <div className="downloads-quick-icon">
                <FileDown size={23} />
              </div>

              <div>
                <h3>আবেদন</h3>
                <p>অনলাইন আবেদন করুন</p>
              </div>

              <ArrowRight size={19} />
            </Link>

          </div>

        </div>

      </section>

      {/* DISCLAIMER */}

      <section className="downloads-disclaimer">

        <div className="downloads-container">

          <ShieldCheck size={18} />

          <p>
            শুধুমাত্র কর্তৃপক্ষের অনুমোদিত ও যাচাইকৃত ডকুমেন্ট
            এই ডাউনলোড সেন্টারে প্রকাশ করা হবে।
          </p>

        </div>

      </section>

    </div>
  )
}
