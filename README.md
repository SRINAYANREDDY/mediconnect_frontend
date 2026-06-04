# MediConnect — Complete Frontend v2.0

## What's included

### Screens
- Home — news, 12 dept cards, hospitals, medicines, symptom checker, quick links
- Department detail — /dept/:id (all 12 departments)
- Upload report — all 8 report types with real file upload
- AI Result — full analysis, parameters, trend, recommendations
- My Reports — report history with status badges
- Find Doctors — browse, filter, view slots, full booking flow
- Medicine Checker — interaction checker with severity levels
- Health Trends — Chart.js line charts for Hb, HbA1c, Creatinine, TSH
- Vaccination Tracker — add, list, delete, due-date alerts
- Community — recovery stories, filter, post a story
- Profile — account, conditions, navigation to all features
- Login / Register — patient + hospital, with real JWT auth

### Infrastructure
- React Router v6 — all pages have real URLs
- Axios API layer — connected to Node.js backend (proxy: localhost:5000)
- Auth Context — JWT login, session restore, protected routes
- i18next — English, Hindi, Tamil with sidebar language switcher
- Chart.js — health trend line charts
- Lazy loading — all screens loaded on demand

## Setup

```bash
npm install
cp .env.example .env    # set REACT_APP_API_URL if needed
npm start               # runs on http://localhost:3000
```

## Backend
Make sure mediconnect-backend is running on http://localhost:5000
The React app proxies all /api calls to it automatically.

## Routes
/ or /home          Home dashboard
/dept/:id           Department detail (brain, heart, kidney, etc.)
/upload             Upload report
/result/:id         AI analysis result
/reports            My reports
/doctors            Find & book doctors
/medicines          Medicine interaction checker
/trends             Health trend charts
/vaccinations       Vaccination tracker
/community          Recovery stories
/profile            My profile
/login              Login / Register
