# Store Rating App

 This full-stack project features a Node.js/Express backend and a React/Vite frontend. It allows users to browse stores, submit ratings, and includes a comprehensive admin dashboard to manage everything.

## Getting Started

To get the app up and running on your local machine, follow these simple steps:

### 1. Backend Setup

Open a terminal and navigate to the `backend` directory:
```bash
cd backend
npm install
```

Make sure your PostgreSQL database is running, configure your `.env` file, and then run the migrations and seed the database to get some initial data:
```bash
npx prisma migrate dev
npx prisma db seed
npm run dev
```

### 2. Frontend Setup

In a new terminal, navigate to the `frontend` directory:
```bash
cd frontend
npm install
npm run dev
```
The frontend should now be accessible at `http://localhost:5173`.

## 🛡️ Admin Access

If you're exploring the project or evaluating it, you'll want to check out the admin features! I've included a pre-configured admin account in the database seed so you can immediately see how everything works from the administrator's perspective.

Use these credentials to log in:
- **Email:** `admin@admin.com`
- **Password:** `Admin@123`

With this account, you can manage users, oversee stores, and view all system activity.

Enjoy exploring the app, and feel free to reach out if you have any questions!
