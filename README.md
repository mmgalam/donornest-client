# DonorNest (Client)

DonorNest is a blood donation platform for Bangladesh. It connects donors with people who need blood, using district and upazila based search, donation requests and role based dashboards.

**Live site:** https://আপনার-client-url.vercel.app
**Server repository:** [https://github.com/mmgalam/donornest-server]

## Purpose

Finding a blood donor quickly is hard. DonorNest lets anyone search donors by blood group and location, lets people post donation requests, and lets donors respond, all in one place.

## Key features

- Registration and login with avatar upload (ImgBB), default role `donor`
- Role based access control: Admin, Volunteer and Donor
- Responsive dashboard with sidebar, profile page with edit and save flow
- Create, edit, delete and filter donation requests with pagination
- Status flow: pending, inprogress, done, canceled
- Public pending requests page, private details page and donate modal
- Admin: all users (block, unblock, make volunteer, make admin), all requests, statistics cards
- Volunteer: view all requests and update status only
- Funding page with Stripe payments and funding history
- Donor search by blood group, district and upazila, with download as PDF
- AI blood donation chatbot with a medical advice disclaimer
- Daily, weekly and monthly request charts and subtle animations

## Tech stack

Next.js (App Router), TypeScript, Tailwind CSS, daisyUI, Better Auth (MongoDB adapter), JWT, Express, MongoDB, Stripe.

## npm packages

next, react, react-dom, typescript, tailwindcss, daisyui, better-auth, @better-auth/mongo-adapter, mongodb, jose, axios, react-hot-toast, react-icons, sweetalert2, recharts, framer-motion

## Run locally

```bash
git clone <this repo>
cd donornest-client
npm install
cp .env.example .env.local   # then fill in the values
npm run dev
```

## Environment variables

See `.env.example`. Real values are never committed.

## Test accounts

Admin email: admin@donornest.com
Admin password: Admin@123

Stripe runs in test mode. Use card `4242 4242 4242 4242`, any future expiry date and any CVC.
