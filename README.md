# DocSphere — Doctor Appointment & Healthcare Management Platform

DocSphere is a web-based healthcare management platform designed to simplify doctor discovery, appointment booking, online consultations, and prescription management. It provides dedicated dashboards for patients, doctors, and administrators to manage healthcare-related activities efficiently.

## Live Application

- **Frontend:** [DocSphere Live](https://doc-sphere-client.vercel.app)
- **Backend API:** [DocSphere Server](https://doc-sphere-server.vercel.app)
- **Client Repository:** [GitHub Repository](https://github.com/samiaforge/DocSphere-client)
- **Server Repository:** [GitHub Repository](https://github.com/samiaforge/DocSphere-server)

## Features

### Patient
- Register and securely log in.
- Browse and search doctors by specialty.
- View doctor profiles and consultation information.
- Book available appointment slots.
- Manage appointments and track appointment status.
- Complete online payments through SSLCommerz sandbox.
- View payment history.
- Save favorite doctors.
- Submit doctor reviews.
- Access digital prescriptions and consultation advice.
- Manage personal profile information.

### Doctor (Operator)
- Manage professional profiles.
- Upload medical license/certificate information.
- Manage consultation availability and appointment slots.
- View and manage patient queues.
- Access patient symptoms and available medical history.
- Manage consultation progress and attendance.
- Record clinical diagnoses and consultation notes.
- Issue digital prescriptions with medicine, dosage, frequency, and duration.
- View dashboard analytics.

### Administrator
- Manage users and platform roles.
- Review and verify doctor profiles.
- Manage doctor account status.
- Oversee appointments and bookings.
- Monitor transactions and payment information.
- View platform analytics.

### Additional Features
- Role-based dashboard access.
- Secure authentication using Better Auth.
- JWT-based API authentication.
- Responsive user interface.
- Doctor reviews and ratings.
- Online meeting integration for eligible appointments.
- Dynamic appointment status management.

## Technology Stack

### Frontend
- Next.js 16
- React 19
- TypeScript
- Tailwind CSS v4
- shadcn/ui
- Base UI
- Better Auth
- Recharts
- GSAP
- Embla Carousel
- Lucide React

### Backend
- Node.js
- Express.js 5
- TypeScript
- MongoDB Native Driver
- Better Auth JWT verification
- SSLCommerz Payment Gateway

### Deployment
- Vercel — Frontend
- Vercel — Backend
- MongoDB Atlas — Database
- ImgBB — Image Hosting

## Project Architecture

DocSphere uses a separate frontend and backend architecture.

```text
DocSphere/
├── docsphere-client/
│   └── web/
│       ├── app/
│       ├── components/
│       ├── hooks/
│       ├── lib/
│       ├── types/
│       └── public/
│
└── docsphere-server/
    └── src/
        ├── modules/
        │   ├── appointments/
        │   ├── doctors/
        │   ├── payments/
        │   ├── prescriptions/
        │   ├── reviews/
        │   └── users/
        ├── middleware/
        ├── routes/
        └── server.ts
```

## Authentication & Authorization

DocSphere uses Better Auth for authentication and JWT-based authorization.

The platform supports three roles:

- **User:** Patient access.
- **Operator:** Doctor dashboard access.
- **Admin:** Administrative access.

Protected routes and API endpoints enforce role-based permissions.

## Payment Integration

DocSphere integrates SSLCommerz in sandbox mode for testing the online payment workflow.

- Payment initialization.
- Payment success, failure, and cancellation handling.
- Transaction verification.
- Appointment payment status tracking.

**Note:** The current integration uses sandbox credentials and does not process real payments.

## Getting Started

### Prerequisites

Make sure you have installed:

- Node.js (LTS)
- npm
- Git
- MongoDB Atlas account

### 1. Clone the Repositories

Clone the frontend and backend repositories separately.

```bash
git clone YOUR_CLIENT_REPOSITORY_URL
git clone YOUR_SERVER_REPOSITORY_URL
```

### 2. Backend Setup

Navigate to the server project:

```bash
cd docsphere-server
npm install
```


Add any other variables required by the backend configuration.

Run the backend:

```bash
npm run dev
```

### 3. Frontend Setup

Navigate to the frontend project:

```bash
cd docsphere-client/web
npm install
```


Configure any additional Better Auth and image-upload environment variables required by the project.

Run the frontend:

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```


## Security

- Role-based access control.
- Protected API endpoints.
- Server-side request validation.
- Patient and doctor ownership verification.
- Secure payment verification.
- Environment-based secret management.

## Future Improvements

- Enhanced healthcare analytics.
- Additional consultation management capabilities.
- Further improvements to the patient and doctor experience.

## Disclaimer

DocSphere is a healthcare appointment and management platform. Information displayed through the platform is not a substitute for professional medical diagnosis or emergency medical care.

## License

This project is developed as part of an academic web development assignment.

[Add your chosen license here if you intend to distribute the source code under an open-source license.]
