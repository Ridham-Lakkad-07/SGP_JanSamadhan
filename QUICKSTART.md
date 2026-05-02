# JanSamadhan - Quick Start Guide

## ✅ Initial Setup (Do Once)

### 1. Start MySQL (XAMPP)
- Open XAMPP Control Panel
- Click "Start" for MySQL
- Click "Admin" for MySQL → opens phpMyAdmin
- Create database: `jansamadhan`

### 2. Configure Backend
- File: `Backend/.env` should have:
```
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=jansamadhan
```

### 3. Install Dependencies (if not done)
```powershell
# Backend
cd E:\SGP_JanSamadhan\Backend
npm install

# Frontend
cd E:\SGP_JanSamadhan\frontend
npm install
```

---

## 🚀 Run the Application (Every Time)

### Option 1: Separate Terminals (Recommended)

**Terminal 1 - Backend:**
```powershell
cd E:\SGP_JanSamadhan\Backend
npm run dev
```
Wait for: `Server running at http://localhost:5000`

**Terminal 2 - Frontend:**
```powershell
cd E:\SGP_JanSamadhan\frontend
npm run dev
```
Wait for: `Local: http://localhost:5173/`

### Option 2: Single Command (from project root)
```powershell
cd E:\SGP_JanSamadhan
npm install
npm run dev
```

---

## 🧪 Test the Application

### 1. Open Frontend
- Go to: `http://localhost:5173`
- You should see the JanSamadhan landing page

### 2. Test Health API
- Go to: `http://localhost:5000/api/health`
- Should return: `{"success":true,"message":"JanSamadhan backend is running"}`

### 3. Test Signup Flow
1. Click "Register" or "Create account"
2. Fill form:
   - Name: `Test User`
   - Email: `test@example.com`
   - Password: `Test@123`
   - Confirm Password: `Test@123`
3. Click "Send OTP"
4. **Check backend terminal** - you'll see: `🔐 OTP for test@example.com: 123456`
5. Enter that OTP in the form
6. Click "Verify OTP & Create Account"
7. You'll be logged in and redirected to complaint registration

### 4. Test Admin Login
- Go to Admin Login
- Use the values configured in `Backend/.env`
- Example:
  - `DEFAULT_ADMIN_EMAIL=admin@jansamadhan.gov.in`
  - `DEFAULT_ADMIN_PASSWORD=ChangeMe@123`

---

## 🐛 Troubleshooting

### Backend won't start
- **Check MySQL**: Is XAMPP MySQL running?
- **Check database**: Does `jansamadhan` database exist in phpMyAdmin?
- **Check .env**: Are DB credentials correct?

### Frontend won't start
- Try: `cd frontend && npm install && npm run dev`

### "Can't reach backend" or CORS errors
- Make sure backend is running on port 5000
- Check: `http://localhost:5000/api/health`

### OTP not visible
- Look for `🔐 OTP for ...` in backend terminal
- Or check browser DevTools → Network → Response should have `debugOtp`

---

## 📝 Default Admin Account

Created automatically on first backend startup only if these values are set in `Backend/.env`.

Change in `Backend/.env`:
```
DEFAULT_ADMIN_EMAIL=admin@jansamadhan.gov.in
DEFAULT_ADMIN_PASSWORD=ChangeMe@123
```

---

## ⚙️ Environment Files

### Backend/.env
Already created with defaults. Modify as needed:
- `DB_PASSWORD` - if you set MySQL root password
- `EMAIL_USER` / `EMAIL_PASS` - for real email OTP (optional)
- `JWT_SECRET` - required and must be changed for production
- `DEFAULT_ADMIN_PASSWORD` - use a strong password before deployment

### frontend/.env (optional)
Create if you want custom API URL:
```
VITE_API_BASE_URL=/api
```

---

## 🎯 Next Steps

Once Phase 1 (Login/Signup) works perfectly:
- ✅ Test citizen registration
- ✅ Test citizen login
- ✅ Test admin login
- ✅ Verify protected routes work

Then we can proceed to **Phase 2**:
- Complaint APIs (create, list, assign, update status)
- File upload (Multer)
- Feedback APIs
- Admin dashboard stats

---

**Need help?** Share the exact error from terminal and I'll fix it immediately.
