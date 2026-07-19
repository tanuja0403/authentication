# Complete Authentication System

A full-stack authentication system built with React (frontend), Node.js + Express (backend), and MongoDB (database). Features include user registration, email/phone verification, JWT-based authentication, password reset, and a modern responsive UI.

## 🚀 Features

### Backend Features
- **User Registration** with email, password, and phone number
- **Password Hashing** using bcrypt with salt rounds
- **JWT Authentication** with access and refresh tokens
- **Email OTP Verification** with 5-minute expiration
- **Phone OTP Verification** via SMS (Twilio integration)
- **Password Reset** with OTP verification
- **Resend OTP** functionality
- **Rate Limiting** and security middleware
- **Input Validation** and sanitization
- **MongoDB** with Mongoose ODM

### Frontend Features
- **React Router** with protected routes
- **Authentication Context** for state management
- **Responsive Design** with modern UI components
- **Form Validation** with error handling
- **Toast Notifications** for user feedback
- **JWT Token Management** with automatic refresh
- **Dashboard** with profile management
- **Security Settings** and account status

### Homepage

![Homepage](assests/home.png)

## 🛠️ Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing
- **Nodemailer** - Email service
- **Twilio** - SMS service
- **Express Validator** - Input validation
- **Helmet** - Security headers
- **CORS** - Cross-origin resource sharing

### Frontend
- **React 18** - UI library
- **React Router DOM** - Client-side routing
- **Axios** - HTTP client
- **React Hot Toast** - Notifications
- **CSS3** - Styling with modern features

## 📋 Prerequisites

Before running this project, make sure you have the following installed:

- **Node.js** (v16 or higher)
- **MongoDB** (v4.4 or higher)
- **npm** or **yarn**

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone <repository-url>
cd authentication-system
```

### 2. Install Dependencies

```bash
# Install root dependencies
npm install

# Install all dependencies (backend + frontend)
npm run install-all
```

### 3. Environment Setup

#### Backend Environment Variables

Create a `.env` file in the `backend` directory:

```bash
cp backend/env.example backend/.env
```

Edit `backend/.env` with your configuration:

```env
# Database
MONGODB_URI=mongodb://localhost:27017/auth_system

# JWT Secrets (Generate strong secrets)
JWT_SECRET=your_super_secret_jwt_key_here_minimum_32_characters
JWT_REFRESH_SECRET=your_super_secret_refresh_key_here_minimum_32_characters

# JWT Expiration
JWT_EXPIRE=15m
JWT_REFRESH_EXPIRE=7d

# Email Configuration (Gmail example)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password

# Twilio Configuration (for SMS OTP)
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_PHONE_NUMBER=your_twilio_phone_number

# Server Configuration
PORT=5000
NODE_ENV=development

# Frontend URL
FRONTEND_URL=http://localhost:3000
```

#### Frontend Environment Variables

Create a `.env` file in the `frontend` directory:

```bash
cp frontend/env.example frontend/.env
```

Edit `frontend/.env`:

```env
# API Configuration
REACT_APP_API_URL=http://localhost:5000/api

# Environment
REACT_APP_ENV=development
```

### 4. Start MongoDB

Make sure MongoDB is running on your system:

```bash
# Using MongoDB service
sudo systemctl start mongod

# Or using MongoDB Compass/GUI
# Start MongoDB manually
```

### 5. Run the Application

#### Development Mode (Both Frontend and Backend)

```bash
npm run dev
```

This will start both the backend server (port 5000) and frontend development server (port 3000).

#### Individual Services

```bash
# Backend only
npm run server

# Frontend only
npm run client
```

### 6. Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000/api
- **Health Check**: http://localhost:5000/api/health

## 📧 Email Setup (Gmail)

1. Enable 2-Factor Authentication on your Gmail account
2. Generate an App Password:
   - Go to Google Account settings
   - Security → 2-Step Verification → App passwords
   - Generate a password for "Mail"
3. Use the generated password in `EMAIL_PASS`

## 📱 SMS Setup (Twilio)

1. Create a Twilio account at https://www.twilio.com
2. Get your Account SID and Auth Token from the console
3. Purchase a phone number for sending SMS
4. Add the credentials to your `.env` file

## 🔧 API Endpoints

### Authentication Routes

| Method | Endpoint | Description | Access |
|--------|----------|-------------|---------|
| POST | `/api/auth/signup` | Register new user | Public |
| POST | `/api/auth/verify-email` | Verify email with OTP | Public |
| POST | `/api/auth/resend-email-otp` | Resend email OTP | Public |
| POST | `/api/auth/verify-phone` | Verify phone with OTP | Public |
| POST | `/api/auth/send-phone-otp` | Send phone OTP | Public |
| POST | `/api/auth/login` | User login | Public |
| POST | `/api/auth/refresh` | Refresh access token | Public |
| POST | `/api/auth/logout` | User logout | Private |
| POST | `/api/auth/forgot-password` | Send reset OTP | Public |
| POST | `/api/auth/reset-password` | Reset password with OTP | Public |

### User Routes

| Method | Endpoint | Description | Access |
|--------|----------|-------------|---------|
| GET | `/api/user/profile` | Get user profile | Private |
| PUT | `/api/user/profile` | Update user profile | Private |
| POST | `/api/user/change-password` | Change password | Private |
| DELETE | `/api/user/account` | Delete account | Private |

## 🔒 Security Features

- **Password Hashing**: bcrypt with salt rounds
- **JWT Tokens**: Access (15min) + Refresh (7days) tokens
- **Rate Limiting**: 100 requests per 15 minutes per IP
- **Input Validation**: Server-side validation with express-validator
- **Data Sanitization**: MongoDB injection prevention
- **CORS**: Configured for frontend origin
- **Helmet**: Security headers
- **OTP Expiration**: 5-minute expiration for all OTPs
- **Token Refresh**: Automatic token refresh on frontend

## 📱 Frontend Pages

- **Signup** (`/signup`) - User registration
- **Login** (`/login`) - User authentication
- **Email Verification** (`/verify-email`) - Email OTP verification
- **Phone Verification** (`/verify-phone`) - Phone OTP verification
- **Forgot Password** (`/forgot-password`) - Password reset flow
- **Dashboard** (`/dashboard`) - Protected user dashboard

## 🎨 UI Features

- **Responsive Design**: Mobile-first approach
- **Modern UI**: Clean, professional interface
- **Form Validation**: Real-time client-side validation
- **Loading States**: Spinner indicators during async operations
- **Toast Notifications**: Success/error feedback
- **Protected Routes**: Automatic redirects based on auth state
- **Status Indicators**: Visual verification status

## 🧪 Testing the Application

### 1. User Registration Flow

1. Go to http://localhost:3000/signup
2. Fill in email, password, and phone number
3. Check your email for OTP
4. Verify email with 6-digit code
5. Verify phone with SMS OTP (optional)
6. Login with credentials

### 2. Password Reset Flow

1. Go to http://localhost:3000/forgot-password
2. Enter your email address
3. Check email for reset OTP
4. Enter OTP and new password
5. Login with new password

### 3. Dashboard Features

1. Login and access dashboard
2. Update profile information
3. Change password
4. View security settings
5. Logout functionality

## 🚀 Production Deployment

### Environment Variables for Production

```env
NODE_ENV=production
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/auth_system
JWT_SECRET=your_production_jwt_secret
JWT_REFRESH_SECRET=your_production_refresh_secret
FRONTEND_URL=https://yourdomain.com
```

### Build Commands

```bash
# Build frontend for production
cd frontend
npm run build

# Start backend in production
cd backend
npm start
```

## 🐛 Troubleshooting

### Common Issues

1. **MongoDB Connection Error**
   - Ensure MongoDB is running
   - Check connection string in `.env`

2. **Email Not Sending**
   - Verify Gmail app password
   - Check email credentials in `.env`

3. **SMS Not Sending**
   - Verify Twilio credentials
   - Check phone number format

4. **CORS Errors**
   - Ensure `FRONTEND_URL` matches your frontend URL
   - Check CORS configuration in server.js

5. **JWT Errors**
   - Verify JWT secrets are set
   - Check token expiration settings

## 📝 Development Notes

- All passwords are hashed using bcrypt with 12 salt rounds
- OTPs expire after 5 minutes
- Refresh tokens are stored in database and cleaned up automatically
- Rate limiting prevents brute force attacks
- Input validation prevents injection attacks
- CORS is configured for security

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

If you encounter any issues or have questions:

1. Check the troubleshooting section
2. Review the API documentation
3. Check the console for error messages
4. Ensure all environment variables are set correctly

---

**Happy Coding! 🚀**

