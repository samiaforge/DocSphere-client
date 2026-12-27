# DocSphere — Healthcare & Doctor Appointment Platform

DocSphere is a web-based healthcare platform that simplifies doctor discovery, appointment booking, online payments, and consultation management. It provides dedicated dashboards for patients, doctors, and administrators to manage healthcare services efficiently.

## Live Deployment

- **Live Website:** https://doc-sphere-client.vercel.app
- **Backend API:** https://doc-sphere-server.vercel.app
- **Client Repository:** https://github.com/samiaforge/DocSphere-client
- **Server Repository:** https://github.com/samiaforge/DocSphere-server

## Test Credentials

Use the following accounts to explore the platform.

| Role | Email | Password |
|---|---|---|
| Admin | admin@doc.com | admin@doc.com |
| Doctor / Operator | alinarahman@example.com | alinarahman@example.com |
| Patient | arsen@lupin.com | arsen@lupin.com |


## Key Features

### Patient
- Secure registration and login.
- Search and browse verified doctors.
- Filter doctors by specialty, location, and consultation fee.
- View doctor profiles and reviews.
- Book available appointment slots.
- Manage and track appointments.
- Online payment through SSLCommerz sandbox.
- Payment history and transaction details.
- Save favorite doctors.
- View digital prescriptions and consultation advice.
- Manage personal profile.

### Doctor (Operator)
- Manage professional profiles and medical credentials.
- Manage availability and appointment schedules.
- View patient queues and appointment details.
- Access patient symptoms and available medical history.
- Update consultation progress and attendance.
- Record clinical diagnoses and consultation notes.
- Issue digital prescriptions.
- View consultation and revenue analytics.

### Administrator
- Manage platform users and roles.
- Review and verify doctor profiles.
- Manage doctor account status.
- Oversee appointments and bookings.
- Monitor payment transactions.
- View platform analytics.

### Additional Features
- Role-based dashboard access.
- Better Auth authentication.
- JWT-based API authorization.
- Google authentication.
- Responsive user interface.
- Doctor reviews and ratings.
- Online meeting integration for eligible appointments.
- AI Health Assistant.

## Technology Stack

- **Framework:** Next.js 16
- **Library:** React 19
- **Language:** TypeScript
- **Styling:** Tailwind CSS v4
- **UI Components:** shadcn/ui, Base UI
- **Authentication:** Better Auth
- **Charts:** Recharts
- **Animations:** GSAP
- **Carousel:** Embla Carousel
- **Icons:** Lucide React
- **Notifications:** Sonner

## Local Installation

### Prerequisites
- Node.js (LTS)
- npm
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/samiaforge/DocSphere-client.git
cd DocSphere-client
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env.local` file in the project root.

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api

# Better Auth
BETTER_AUTH_URL=http://localhost:3000
BETTER_AUTH_SECRET=your_better_auth_secret
BETTER_AUTH_DB_URI=your_mongodb_connection_string

# Google Authentication
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

# Image Upload
IMGBB_API_KEY=your_imgbb_api_key

# AI Integration
GEMINI_API_KEY=your_gemini_api_key
```

> Check the actual project configuration for all required variables. Remove or add variables according to the implemented integrations.

### 4. Start the Development Server

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

### 5. Production Build

```bash
npm run build
npm run start
```

## Project Structure

```text
web/
├── app/
│   ├── about/
│   ├── contact/
│   ├── dashboard/
│   │   ├── admin/
│   │   ├── operator/
│   │   └── patient/
│   ├── find-specialists/
│   ├── login/
│   ├── register/
│   └── payment/
├── components/
├── hooks/
├── lib/
├── types/
├── public/
└── package.json
```

## Environment Security

Sensitive configuration must remain in environment variables.

- Never commit `.env` or `.env.local`.
- Never expose database credentials or authentication secrets.
- Keep API keys private.
- Configure production variables in Vercel.
- Use separate development and production configurations.

## Deployment

The frontend is deployed on Vercel.

**Production URL:** https://doc-sphere-client.vercel.app

The frontend communicates with the separately deployed Express backend.

## Disclaimer

DocSphere is a healthcare appointment and management platform. Its information and features are not a substitute for professional medical diagnosis, treatment, or emergency medical care.
