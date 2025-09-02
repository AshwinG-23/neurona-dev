# Neurona - AI-Powered Mental Health Platform

A Next.js application that combines AI-driven insights with human expertise to deliver personalized mental health care.

## 🚀 Features

- **Landing Page**: Public landing page with authentication-gated "Book a Session" functionality
- **Role-Based Authentication**: Separate registration flows for patients and doctors with email verification
- **Secure Dashboards**: Role-specific dashboards with proper access control and verification status
- **Firebase Integration**: Secure authentication and Firestore database with enhanced security rules
- **Modern UI**: Built with ShadCN UI components and Framer Motion animations
- **Email Verification**: Mandatory email verification before account activation
- **Doctor Verification**: Admin verification required for doctor accounts

## 🔐 Security Implementation

### Authentication & Authorization

- **Firebase Authentication**: Secure user authentication with email/password
- **Email Verification**: Mandatory email verification before account creation
- **Session Management**: Secure session cookies for server-side validation
- **Role Assignment**: User roles (patient/doctor) are assigned once at registration and cannot be modified
- **Route Protection**: Middleware-based route protection with server-side role and verification validation

### Email Verification Flow

#### Registration Process
1. **User Registration**: User fills out registration form with role selection
2. **Account Creation**: Firebase account created with email verification required
3. **Verification Email**: Verification link sent to user's email
4. **Email Verification**: User clicks link to verify email address
5. **Account Activation**: User completes registration and gains access to dashboard

#### Security Features
- **No Bypass**: Users cannot skip email verification via API calls or DevTools
- **Pending State**: Unverified users cannot access protected routes
- **Automatic Redirects**: Middleware enforces verification requirements
- **Data Protection**: Firestore rules prevent unverified users from accessing data

### Role-Based Access Control

#### Patient Users
- Can only access `/dashboard/patient/*` routes
- Can view their own profile and reports
- Can take assessments and surveys
- Can chat with AI assistant
- **Requires**: Email verification + completed registration

#### Doctor Users
- Can only access `/dashboard/doctor/*` routes
- Can view their own profile and patient data (when verified)
- Require admin verification before accessing patient data
- Can manage therapy sessions and patient reports
- **Requires**: Email verification + completed registration + admin verification

### Security Rules

#### Firestore Security Rules
- **Email Verification**: All operations require verified email
- **Registration Status**: Users must have completed registration
- **Users Collection**: Users can only read/update their own profiles
- **Doctors Collection**: Doctors can only access their own data
- **Patient Reports**: Only verified doctors can access patient reports
- **Role Immutability**: Roles cannot be modified after registration
- **Data Isolation**: Users cannot access other users' data

#### Middleware Protection
- **Server-Side Validation**: All dashboard routes are protected by middleware
- **Email Verification Check**: Middleware validates email verification status
- **Registration Status Check**: Middleware validates registration completion
- **Role Verification**: Middleware checks user roles from Firestore
- **Automatic Redirects**: Users are automatically redirected to appropriate pages
- **Session Validation**: Secure session cookie validation with Firebase Admin SDK

## 🏗️ Architecture

### Frontend Structure
```
src/
├── app/
│   ├── page.tsx              # Landing page (public)
│   ├── login/                # Authentication pages
│   ├── register/             # User registration with email verification
│   ├── email-verification/   # Email verification completion
│   └── dashboard/            # Protected dashboard routes
│       ├── patient/          # Patient-specific features
│       └── doctor/           # Doctor-specific features
├── components/               # Reusable UI components
├── context/                  # React context providers
└── lib/                      # Utility functions and Firebase config
```

### Backend Security
- **API Routes**: Session-based authentication for sensitive operations
- **Middleware**: Route protection and verification validation
- **Firebase Admin**: Server-side authentication verification
- **Firestore Rules**: Database-level security enforcement

## 🚦 Route Protection

### Public Routes
- `/` - Landing page
- `/login` - Authentication
- `/register` - User registration

### Protected Routes
- `/dashboard/*` - All dashboard routes require authentication + email verification + completed registration
- `/dashboard/patient/*` - Patient-only access
- `/dashboard/doctor/*` - Doctor-only access (requires admin verification)

### Verification Routes
- `/email-verification` - Email verification completion page

### Automatic Redirects
- Unauthenticated users → `/login`
- Unverified users → `/email-verification`
- Incomplete registration → `/email-verification`
- Authenticated users → Role-appropriate dashboard
- Wrong role access → Redirected to correct dashboard

## 🔧 Setup & Configuration

### Prerequisites
- Node.js 18+
- Firebase project with Authentication and Firestore enabled
- Firebase Admin SDK credentials

### Environment Variables
```env
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_auth_domain
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_storage_bucket
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
FIREBASE_ADMIN_PROJECT_ID=your_project_id
FIREBASE_ADMIN_PRIVATE_KEY=your_private_key
FIREBASE_ADMIN_CLIENT_EMAIL=your_client_email
```

### Installation
```bash
npm install
npm run dev
```

### Firebase Setup
1. Enable Authentication with Email/Password
2. Enable Email verification in Firebase Console
3. Create Firestore database
4. Deploy security rules: `firebase deploy --only firestore:rules`
5. Set up Firebase Admin SDK credentials

## 🛡️ Security Best Practices

### Client-Side Security
- Role information is stored in Firestore, not client-side
- No sensitive data exposed in localStorage or sessionStorage
- Client-side redirects are backed by server-side validation
- Email verification status checked on every request

### Server-Side Security
- All dashboard routes protected by middleware
- Email verification status validated server-side
- Registration completion status validated server-side
- Session validation using Firebase Admin SDK
- Role verification from Firestore database
- Automatic role-based redirects

### Database Security
- Firestore security rules enforce access control
- Email verification required for all operations
- Registration status validation at database level
- Users can only access their own data
- Role assignments are immutable after registration
- Admin verification required for doctor access to patient data

## 🧪 Testing Security

### Manual Testing
1. **Email Verification**: Test registration flow without email verification
2. **Role Switching**: Try to access different role dashboards
3. **URL Manipulation**: Attempt to access unauthorized routes
4. **DevTools**: Check if role can be modified in browser
5. **Session Expiry**: Test behavior with expired sessions
6. **Verification Bypass**: Attempt to skip email verification

### Security Validation
- ✅ Unauthenticated users cannot access dashboards
- ✅ Unverified users cannot access dashboards
- ✅ Users cannot access other role dashboards
- ✅ Role cannot be modified after registration
- ✅ Email verification cannot be bypassed
- ✅ Middleware enforces server-side protection
- ✅ Firestore rules prevent unauthorized access

## 🚨 Security Features

- **Multi-layer protection**: Client-side + Server-side + Database-level
- **Email verification**: Mandatory email verification before account activation
- **Session management**: Secure session cookies with Firebase Admin
- **Role immutability**: Roles cannot be modified after registration
- **Verification status**: Clear indication of account verification status
- **Automatic redirects**: Users always land in correct location
- **Data isolation**: Users cannot access other users' data
- **Middleware validation**: All protected routes validated server-side

## 📊 Security Metrics

- **Authentication Coverage**: 100% of protected routes
- **Email Verification**: Required for all user accounts
- **Role Validation**: Server-side + Client-side + Database
- **Data Access Control**: Firestore security rules enforced
- **Session Security**: Firebase Admin SDK validation
- **Route Protection**: Middleware-based enforcement

## 🔒 Additional Security Recommendations

1. **Rate Limiting**: Implement rate limiting on authentication endpoints
2. **Input Validation**: Add comprehensive input validation and sanitization
3. **HTTPS Enforcement**: Ensure HTTPS is enforced in production
4. **Security Headers**: Implement security headers (CSP, HSTS, etc.)
5. **Regular Audits**: Schedule regular security audits and penetration testing
6. **Monitoring**: Implement security event monitoring and alerting
7. **Backup Security**: Ensure backup data is also protected by security rules

## 📚 Additional Resources

- [Firebase Security Rules Documentation](https://firebase.google.com/docs/firestore/security/get-started)
- [Next.js Middleware Documentation](https://nextjs.org/docs/app/building-your-application/routing/middleware)
- [Firebase Admin SDK](https://firebase.google.com/docs/admin/setup)
- [Firebase Email Verification](https://firebase.google.com/docs/auth/web/manage-users#send_a_user_a_verification_email)

## 🤝 Contributing

When contributing to this project, please ensure:
1. All new routes implement proper authentication and verification
2. Database operations follow security rules
3. Client-side security is not relied upon
4. Security tests are included for new features
5. Email verification flow is maintained for new user types

## 📄 License

This project is licensed under the MIT License.
