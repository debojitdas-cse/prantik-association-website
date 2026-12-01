import { CalendarDays, FileDown, ArrowUpRight } from 'lucide-react'
export default function NoticeCard({ notice }) {
  return <article className="notice-card">
    <div className="notice-meta"><span className="tag">{notice.category}</span>{notice.important && <span className="important">গুরুত্বপূর্ণ</span>}<span className="notice-date"><CalendarDays size={14}/>{notice.date}</span></div>
    <h3>{notice.title}</h3><p>{notice.description}</p>
    {notice.fileUrl ? <a className="text-link" href={notice.fileUrl} target="_blank" rel="noreferrer">বিজ্ঞপ্তি দেখুন <FileDown size={16}/></a> : <span className="muted-link">ডকুমেন্ট শিগগিরই যুক্ত হবে <ArrowUpRight size={15}/></span>}
  </article>
}