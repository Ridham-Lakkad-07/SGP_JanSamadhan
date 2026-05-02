# JanSamadhan Frontend Architecture

## Recommended Scalable Folder Structure

```bash
frontend/
├─ src/
│  ├─ components/
│  │  └─ common/
│  ├─ constants/
│  ├─ context/
│  ├─ hooks/
│  ├─ layouts/
│  ├─ pages/
│  │  ├─ admin/
│  │  └─ citizen/
│  ├─ routes/
│  ├─ services/
│  │  └─ api/
│  ├─ App.jsx
│  ├─ main.jsx
│  └─ index.css
├─ index.html
├─ tailwind.config.js
└─ package.json
```

## Component Hierarchy

- `main.jsx`
  - `BrowserRouter`
    - `AuthProvider`
      - `App`
        - `AppRouter`
          - Public Routes (`Login`, `Signup`, `OTP`, `AdminLogin`)
          - `ProtectedRoute` (citizen/admin guard)
            - `DashboardLayout`
              - Feature Pages
                - Reusable Common Components (`Button`, `FormField`, `Spinner`, `StatusTimeline`, etc.)

## Routing Setup (React Router)

- Public:
  - `/login`
  - `/signup`
  - `/signup/verify-otp`
  - `/admin/login`
- Citizen protected:
  - `/citizen/register-complaint`
  - `/citizen/my-complaints`
  - `/citizen/track/:complaintId`
  - `/citizen/feedback`
- Admin protected:
  - `/admin/dashboard`
  - `/admin/complaints`
  - `/admin/assign`
  - `/admin/update-status`

## Axios API Service Configuration

- Centralized `apiClient` in `src/services/api/client.js`
- Base URL: `/api`
- Request interceptor injects auth token from local storage
- Feature-level API modules:
  - `authApi.js`
  - `complaintApi.js`

## Auth State Handling Recommendation

Recommended approach: **Context API**

Why:
- Project is medium-sized and suitable for final-year implementation
- Less boilerplate than Redux
- Easy role-based auth + protected routes handling
- Easy migration to Redux later if app scale grows significantly

Current implementation uses:
- `AuthContext` for user + role + auth actions
- `localStorage` for auth persistence
- `sessionStorage` for temporary OTP signup payload

## Mandatory OTP Registration Flow

1. User fills signup form (`/signup`)
2. OTP send API called (`/api/auth/signup/send-otp`)
3. Pending registration stored in session
4. User enters OTP on `/signup/verify-otp`
5. OTP verify API called (`/api/auth/signup/verify-otp`)
6. Account creation API called (`/api/auth/signup/create-account`) only after successful OTP validation

This ensures account creation cannot happen before OTP verification.