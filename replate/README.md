# RePlate – Smart Food Rescue & Redistribution Platform

> **"Saving Food, Serving Lives."**

A full-stack MERN web application developed as a Web Development 3 Capstone Project at **K.R. Mangalam University**.

RePlate connects food donors (restaurants, hotels, cafes, event organizers) with NGOs and volunteers to redistribute surplus food instead of wasting it.

---

## Table of Contents

- [Project Overview](#project-overview)
- [Tech Stack](#tech-stack)
- [Folder Structure](#folder-structure)
- [User Roles](#user-roles)
- [Features](#features)
- [Environment Variables](#environment-variables)
- [Installation & Setup](#installation--setup)
- [API Reference](#api-reference)
- [Deployment](#deployment)

---

## Project Overview

| Field | Detail |
|-------|--------|
| Project Name | RePlate |
| Type | Full-Stack MERN Web Application |
| Course | Web Development 3 – Capstone Project |
| University | K.R. Mangalam University |
| Tagline | Saving Food, Serving Lives |

---

## Tech Stack

### Frontend
- React.js + Vite
- Tailwind CSS
- React Router DOM v6
- Axios
- React Hook Form + Zod
- Recharts
- Lucide React
- Sonner (toasts)
- Context API

### Backend
- Node.js + Express.js
- MongoDB + Mongoose
- JWT Authentication
- bcryptjs
- Multer + Cloudinary
- Nodemailer
- Socket.IO
- Helmet, CORS, express-rate-limit

### Infrastructure
- MongoDB Atlas (Database)
- Cloudinary (Image Storage)
- Vercel (Frontend)
- Render (Backend)

---

## Folder Structure

```
replate/
├── client/          # React + Vite frontend
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── utils/
│   │   └── main.jsx
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
└── server/          # Node.js + Express backend
    ├── config/
    ├── controllers/
    ├── middleware/
    ├── models/
    ├── routes/
    ├── services/
    ├── utils/
    ├── app.js
    ├── server.js
    └── package.json
```

---

## User Roles

| Role | Description |
|------|-------------|
| **Donor** | Restaurants, hotels, cafes — post surplus food listings |
| **NGO** | Charitable organizations — browse and request food |
| **Volunteer** | Accept pickup and delivery assignments |
| **Admin** | Verify accounts, manage platform, view analytics |

---

## Features

- JWT-based authentication & role-based access control
- Food donation listings with images, quantity, expiry, and category
- NGO request flow with donor approval/rejection
- Volunteer pickup assignment and status tracking
- Real-time notifications via Socket.IO
- Email notifications via Nodemailer
- Impact analytics dashboard (food rescued, meals served)
- Admin panel for account verification and platform management
- Cloudinary image uploads
- Mobile-responsive Tailwind UI

---

## Environment Variables

### Server (`server/.env`)

```env
PORT=5000
NODE_ENV=development
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRES_IN=7d
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_email_app_password
CLIENT_URL=http://localhost:5173
```

### Client (`client/.env`)

```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

---

## Installation & Setup

### Prerequisites
- Node.js v18+
- npm v9+
- MongoDB Atlas account
- Cloudinary account
- Gmail account (for email notifications)

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/replate.git
cd replate
```

### 2. Install Backend Dependencies

```bash
cd server
npm install
```

### 3. Install Frontend Dependencies

```bash
cd ../client
npm install
```

### 4. Configure Environment Variables

Create `server/.env` and `client/.env` from the examples above.

### 5. Run Development Servers

```bash
# Terminal 1 – Backend
cd server
npm run dev

# Terminal 2 – Frontend
cd client
npm run dev
```

Frontend runs at `http://localhost:5173`  
Backend runs at `http://localhost:5000`

---

## API Reference

Base URL: `/api`

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/auth/register` | Register new user | Public |
| POST | `/auth/login` | Login | Public |
| GET | `/auth/me` | Get current user | Required |
| GET | `/donations` | List all donations | Public |
| POST | `/donations` | Create donation | Donor |
| PATCH | `/donations/:id` | Update donation | Donor |
| DELETE | `/donations/:id` | Delete donation | Donor |
| GET | `/requests` | List requests | NGO/Donor |
| POST | `/requests` | Create request | NGO |
| PATCH | `/requests/:id/approve` | Approve request | Donor |
| PATCH | `/requests/:id/reject` | Reject request | Donor |
| GET | `/pickups` | List pickups | Volunteer |
| PATCH | `/pickups/:id/accept` | Accept pickup | Volunteer |
| PATCH | `/pickups/:id/complete` | Complete pickup | Volunteer |
| GET | `/admin/users` | List all users | Admin |
| PATCH | `/admin/users/:id/verify` | Verify user | Admin |
| GET | `/analytics/impact` | Impact stats | Admin |

---

## Deployment

### Frontend (Vercel)
1. Push `client/` to GitHub
2. Import repo in Vercel
3. Set `VITE_API_URL` and `VITE_SOCKET_URL` environment variables
4. Deploy

### Backend (Render)
1. Push `server/` to GitHub
2. Create new Web Service in Render
3. Set all environment variables
4. Deploy

---

## License

MIT © 2024 — K.R. Mangalam University Capstone Project
