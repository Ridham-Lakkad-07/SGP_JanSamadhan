# JanSamadhan Backend (Phase 1: Auth + OTP)

This phase includes:
- User registration with OTP (send, verify, resend)
- Account creation only after OTP verification
- Citizen login
- Admin login
- JWT generation

## Folder Structure

```
Backend/
  migrations/
  sql/
    schema.sql
  src/
    config/
      database.js
      env.js
      mailer.js
      multer.js
    controllers/
      auth.controller.js
    middleware/
      auth.middleware.js
      errorHandler.js
      notFound.js
    models/
      index.js
      otpVerification.model.js
      user.model.js
    routes/
      auth.routes.js
    services/
      email.service.js
      otp.service.js
    utils/
      apiError.js
      apiResponse.js
      asyncHandler.js
      jwt.js
      password.js
    app.js
    server.js
  .env.example
  package.json
```

## Environment Setup

1. Copy `.env.example` to `.env`
2. Fill MySQL and JWT credentials
3. Optional: set SMTP credentials for real email

## Install & Run

```bash
cd Backend
npm install
npm run dev
```

Server runs on `http://localhost:5000` by default.

## Auth APIs (Current Phase)

Base URL: `/api/auth`

1) `POST /signup/send-otp`
```json
{
  "name": "Rahul",
  "email": "rahul@example.com"
}
```

2) `POST /signup/resend-otp`
```json
{
  "name": "Rahul",
  "email": "rahul@example.com"
}
```

3) `POST /signup/verify-otp`
```json
{
  "email": "rahul@example.com",
  "otp": "123456"
}
```

4) `POST /signup/create-account`
```json
{
  "name": "Rahul",
  "email": "rahul@example.com",
  "password": "Pass@123"
}
```

5) `POST /citizen/login`
```json
{
  "identifier": "rahul@example.com",
  "password": "Pass@123"
}
```

6) `POST /admin/login`
```json
{
  "email": "admin@jansamadhan.com",
  "password": "Admin@123"
}
```

## Standard API Response

```json
{
  "success": true,
  "message": "...",
  "data": {}
}
```

## Notes

- In development, `send-otp` returns `data.debugOtp` for easy testing.
- `DEFAULT_ADMIN_*` env variables are used to auto-create an admin at startup.
- `multer.js` is added for complaint image upload in Phase 2.
