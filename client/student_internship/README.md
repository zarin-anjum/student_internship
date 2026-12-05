# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project

# Student Internship / SkillBridge

A full-stack student internship platform connecting students with internship opportunities. It includes role-based dashboards, job browsing, application tracking, and Firebase authentication.

## Tech Stack

### Frontend
- React
- Vite
- React Router
- Tailwind CSS
- Axios
- Firebase
- Recharts
- Lucide React

### Backend
- Node.js
- Express
- MongoDB with Mongoose
- Firebase Admin
- bcryptjs
- CORS
- dotenv

## Features

- Student and employer account support
- Firebase-based authentication
- Internship job listings
- Job application management
- User profile management
- Protected routes
- Role-specific interfaces
- Responsive dashboard views

## Project Structure

```text
student_internship/
├── client/
│   └── student_internship/
│       ├── src/
│       │   ├── components/
│       │   ├── context/
│       │   ├── pages/
│       │   ├── routes/
│       │   ├── assets/
│       │   ├── App.jsx
│       │   └── main.jsx
│       └── package.json
└── server/
    ├── config/
    ├── middleware/
    ├── models/
    ├── routes/
    ├── index.js
    └── package.json
```

## Prerequisites

- Node.js 18 or newer
- npm
- MongoDB database
- A Firebase project

## Installation

Clone the repository:

```bash
git clone https://github.com/zarin-anjum/student_internship.git
cd student_internship
```

### Backend Setup

```bash
cd server
npm install
```

Create a `.env` file inside `server/`:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
FIREBASE_PROJECT_ID=your_firebase_project_id
FIREBASE_CLIENT_EMAIL=your_firebase_client_email
FIREBASE_PRIVATE_KEY=your_firebase_private_key
```

Start the backend:


npm run dev


The API runs at `http://localhost:5000` by default.

### Frontend Setup

Open another terminal:

```bash
cd client/student_internship
npm install
```

Create `.env` in the frontend project if needed:

env
VITE_API_URL=http://localhost:5000


Configure Firebase in `src/firebase.js`, then start the frontend:

bash
npm run dev


Vite will provide a local development URL, normally `http://localhost:5173`.

## API Routes

| Base route | Purpose |
|---|---|
| `/api/users` | Registration, authentication, and user profiles |
| `/api/jobs` | Internship job listings and job management |
| `/api/applications` | Student applications and application tracking |

## Available Scripts

### Frontend

bash
npm run dev
npm run build
npm run lint
npm run preview


### Backend

```bash
npm start
npm run dev
```

## Environment Security

Do not commit:

- MongoDB credentials
- Firebase private keys
- Firebase service account files
- API keys
- `.env` files

Use environment variables or Firebase configuration values appropriate for the target deployment environment.

## License

No license has been specified for this repository.