# প্রান্তিক অ্যাসোসিয়েশন — Prantik Association

প্রান্তিক অ্যাসোসিয়েশনের অফিসিয়াল ওয়েবসাইট — নোটিশ, অনলাইন আবেদন, পরীক্ষার ফলাফল, নোটিফিকেশন ও ডাউনলোডের জন্য একটি সম্পূর্ণ ওয়েব প্ল্যাটফর্ম।

**Tech Stack:** React 18 · Vite · React Router · Tailwind CSS · Firebase (Firestore, Authentication, Storage) · Lucide Icons

## Run Locally

Requirements: Node.js LTS

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (usually http://localhost:5173).

Production build:

```bash
npm run build
npm run preview
```

## Public Website

- **হোম (Home)** — অ্যাসোসিয়েশনের পরিচিতি, সার্ভিসসমূহ ও Firestore থেকে আসা সর্বশেষ নোটিশ ও ফলাফল
- **নোটিশ বোর্ড (Notices)** — Firestore থেকে লাইভ নোটিশ; search ও category filter সহ (ডেটা না থাকলে demo নোটিশ fallback হিসেবে দেখায়)
- **আবেদনপত্র (Applications)** — অনলাইনে আবেদন জমা (Firestore `applications` collection-এ সংরক্ষিত হয়) এবং প্রতিটি আবেদনের **খালি ফর্ম PDF ডাউনলোড / প্রিন্ট** করার সুবিধা
- **পরীক্ষার ফলাফল (Results)** — রোল নম্বর দিয়ে প্রকাশিত ফলাফল খোঁজা, ফলাফল কার্ড **PDF হিসেবে প্রিন্ট / সেভ** করা, এবং কর্তৃপক্ষের প্রকাশিত PDF ফলাফলের তালিকা
- **নোটিফিকেশন (Notifications)** — নোটিশ, ফলাফল ও নোটিফিকেশন মিলিয়ে সম্মিলিত আপডেট ফিড
- **ডাউনলোড সেন্টার (Downloads)** — সিলেবাস, আবেদনপত্র, নির্দেশিকা ও অন্যান্য ডকুমেন্টের বিভাগভিত্তিক তালিকা
- **আমাদের সম্পর্কে (About)**
- **যোগাযোগ (Contact)** — Admin Settings-এ সেট করা ইমেল, ফোন, অফিসের ঠিকানা ও সোশ্যাল লিংক (Website / Facebook / Instagram / YouTube) Firestore থেকে **লাইভ** দেখায়; কোনো তথ্য সেট করা না থাকলে placeholder লেখা দেখায়

যোগাযোগের তথ্য — ইমেল, ফোন নম্বর, অফিসের ঠিকানা, ওয়েবসাইট ও সোশ্যাল লিংক — **Admin Panel → Settings** থেকে পরিচালনা করা হয় এবং Firestore-এর `settings/general` ডকুমেন্টে সংরক্ষিত থাকে।

## Admin Panel (`/admin`)

Admin Panel শুধুমাত্র কর্তৃপক্ষের জন্য। Public bundle ছোট রাখতে এটি আলাদা code-split chunk হিসেবে lazy-load হয়।

**Admin access:** Firebase Console → Authentication-এ তৈরি করা **email/password account** দিয়ে লগইন করতে হয়। নতুন admin account ওয়েবসাইট থেকে তৈরি করা যায় না — Firebase Console থেকেই তৈরি করতে হবে।

Admin Panel থেকে যা পরিচালনা করা যায়:

- **Dashboard Analytics** — নোটিশ, আবেদন, ফলাফল ইত্যাদির সারসংক্ষেপ পরিসংখ্যান
- **Notice Management** — নোটিশ যোগ, সম্পাদনা ও মুছে ফেলা
- **Notification Management** — নোটিফিকেশন যোগ, সম্পাদনা ও মুছে ফেলা
- **Results Management** — ফলাফল যোগ, সম্পাদনা, publish/unpublish
- **Application Management** — জমা পড়া আবেদনের status পরিবর্তন (Pending / Approved / Rejected)
- **Users Management** — সদস্যদের (members) তথ্য পরিচালনা
- **Settings** — অ্যাসোসিয়েশনের নাম, লোগো, যোগাযোগের তথ্য ও সোশ্যাল লিংক

## Firebase

Firebase client configuration `src/firebase.js`-এ রয়েছে (Firestore, Authentication ও Storage ব্যবহৃত হয়)।

ব্যবহৃত Firestore collections:

| Collection | কাজ |
|---|---|
| `notices` | নোটিশ বোর্ডের বিজ্ঞপ্তি |
| `notifications` | নোটিফিকেশন ফিড |
| `results` | পরীক্ষার ফলাফল (`published: true` হলেই public পেজে দেখায়) |
| `applications` | অনলাইনে জমা পড়া আবেদন |
| `members` | সদস্যদের তথ্য |
| `settings/general` | অ্যাসোসিয়েশনের সাধারণ সেটিংস ও যোগাযোগের তথ্য |

> Production-এ যাওয়ার আগে Firebase Console-এ উপযুক্ত Firestore Security Rules ও Authentication সেটিংস যাচাই করে নিন।

## Print / PDF Features

কোনো অতিরিক্ত লাইব্রেরি ছাড়াই browser-এর print সুবিধা ব্যবহার করা হয়েছে:

- **Applications** পেজে প্রতিটি আবেদনের পাশের ডাউনলোড বোতামে ক্লিক করলে খালি আবেদন ফর্মটি প্রিন্ট হয় — প্রিন্ট ডায়ালগ থেকে "Save as PDF" দিয়ে PDF হিসেবেও সেভ করা যায়। প্রিন্টে শুধু ফর্মটিই আসে, ওয়েবসাইটের বাকি অংশ আসে না।
- **Results** পেজে ফলাফল খুঁজে পেলে ফলাফল কার্ডটি একইভাবে PDF হিসেবে প্রিন্ট / সেভ করা যায়।

## Project Structure

```
src/
  firebase.js          Firebase configuration (Firestore / Auth / Storage)
  App.jsx              Routing (Admin route lazy-loaded)
  components/          Layout, NoticeCard
  pages/               Home, Notices, Applications, Results, Downloads,
                       About, Contact, Notifications, Admin + admin components
  data/demoData.js     আবেদনের বিভাগ ও fallback demo নোটিশ
```
