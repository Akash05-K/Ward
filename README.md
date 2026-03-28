# 🏛️ Ward Connect — Civic Governance App

A full-stack civic governance web application for area councillors to manage ward complaints and communicate with residents.

---

## 🚀 Quick Start (3 Steps)

### Step 1 — Install Dependencies

Open **two terminals** in VS Code:

**Terminal 1 (Backend):**
```bash
cd server
npm install
```

**Terminal 2 (Frontend):**
```bash
cd client
npm install
```

---

### Step 2 — Configure Environment Variables

#### Server (`server/.env`)
Copy `server/.env.example` to `server/.env` and fill in your values:

```env
PORT=5000
MONGO_URI=mongodb+srv://USERNAME:PASSWORD@cluster0.xxxxx.mongodb.net/wardconnect
JWT_SECRET=wardconnect_super_secret_jwt_key_2024
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
CLIENT_URL=http://localhost:5173
```

#### Client (`client/.env`)
Copy `client/.env.example` to `client/.env`:
```env
VITE_API_URL=http://localhost:5000
VITE_SOCKET_URL=http://localhost:5000
```

---

### Step 3 — Run the App

**Terminal 1 (Backend):**
```bash
cd server
npm run dev
```

**Terminal 2 (Frontend):**
```bash
cd client
npm run dev
```

Open **http://localhost:5173** in your browser. 🎉

---

## 🔑 Demo Login Credentials

| Role | Email | Password |
|------|-------|----------|
| 🏛️ Councillor | councillor@wardconnect.in | councillor123 |
| 👤 Resident | Register a new account | Any password |

The councillor account is **auto-seeded** when the server first connects to MongoDB.

---

## 🛠️ External Services Setup

### MongoDB Atlas (Free)
1. Go to [mongodb.com/atlas](https://www.mongodb.com/atlas)
2. Create a free cluster
3. Create a database user
4. Whitelist IP: `0.0.0.0/0` (Allow All)
5. Copy the connection string to `MONGO_URI`

### Cloudinary (Free — for photo uploads)
1. Go to [cloudinary.com](https://cloudinary.com)
2. Create a free account
3. Copy Cloud Name, API Key, API Secret to `.env`
> **Note:** Photo upload works only with valid Cloudinary credentials. All other features work without it.

---

## 📁 Project Structure

```
ward-connect/
├── client/                 # React + Vite frontend
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Landing.jsx         # Public landing page
│   │   │   ├── Login.jsx           # Login page
│   │   │   ├── Register.jsx        # Registration page
│   │   │   ├── Announcements.jsx   # Public announcements
│   │   │   ├── PublicComplaints.jsx# Public complaints + map
│   │   │   ├── resident/
│   │   │   │   ├── Dashboard.jsx   # Resident home
│   │   │   │   ├── NewComplaint.jsx# Submit complaint (3-step)
│   │   │   │   └── ComplaintDetail.jsx
│   │   │   └── councillor/
│   │   │       ├── Dashboard.jsx   # Stats + charts
│   │   │       ├── Complaints.jsx  # All complaints table
│   │   │       ├── ComplaintDetail.jsx # Update status
│   │   │       ├── Announcements.jsx   # CRUD announcements
│   │   │       ├── MapView.jsx     # Leaflet map
│   │   │       └── Profile.jsx     # Profile + PDF report
│   │   ├── components/             # Shared UI components
│   │   ├── context/AuthContext.jsx # Auth state
│   │   ├── api/axios.js            # Axios instance
│   │   └── i18n/                   # Tamil + English translations
│   └── package.json
│
└── server/                 # Node.js + Express backend
    ├── models/             # Mongoose schemas
    ├── routes/             # API route handlers
    ├── middleware/         # Auth + Role guards
    ├── config/             # Cloudinary config
    └── server.js           # Entry point
```

---

## ✨ Features

### For Residents
- ✅ Register / Login
- ✅ Submit complaints with photo upload + GPS location (3-step form)
- ✅ Track complaint status in real-time (Socket.io)
- ✅ View status history timeline
- ✅ Upvote/remove upvote on complaints
- ✅ Tamil / English language toggle

### For Councillor
- ✅ Dashboard with stats cards + Doughnut & Bar charts
- ✅ View all complaints in filterable/sortable table
- ✅ Update complaint status + add notes + forward to department
- ✅ Manage announcements (Create / Edit / Delete)
- ✅ Map view with all complaints plotted as colored pins
- ✅ Download PDF work report
- ✅ Real-time status broadcast via Socket.io

### Public (No Login)
- ✅ View landing page with live stats
- ✅ Browse all complaints with map + list view
- ✅ Read ward announcements

---

## 🌐 API Endpoints

| Method | Endpoint | Access |
|--------|----------|--------|
| POST | /api/auth/register | Public |
| POST | /api/auth/login | Public |
| GET | /api/auth/me | JWT |
| GET | /api/complaints | Public |
| POST | /api/complaints | Resident |
| PATCH | /api/complaints/:id/status | Councillor |
| POST | /api/complaints/:id/upvote | Resident |
| GET | /api/announcements | Public |
| POST | /api/announcements | Councillor |
| GET | /api/dashboard/stats | Councillor |
| GET | /api/dashboard/by-category | Councillor |
| GET | /api/dashboard/by-month | Councillor |
| GET | /api/profile/report/pdf | Councillor |
| POST | /api/upload/image | Resident |

---

## 🚀 Deployment

| Service | Purpose | Free |
|---------|---------|------|
| [MongoDB Atlas](https://mongodb.com/atlas) | Database | ✅ |
| [Cloudinary](https://cloudinary.com) | Image storage | ✅ |
| [Render.com](https://render.com) | Node.js backend | ✅ |
| [Vercel](https://vercel.com) | React frontend | ✅ |

---

## 🛠 Tech Stack

- **Frontend:** React 18, Vite, React Router v6, Chart.js, Leaflet.js, i18next, Bootstrap 5
- **Backend:** Node.js, Express.js, Socket.io, PDFKit, Multer, Cloudinary
- **Database:** MongoDB + Mongoose
- **Auth:** JWT + bcryptjs

---

*Built with ❤️ for Ward Connect — Empowering Local Governance*
