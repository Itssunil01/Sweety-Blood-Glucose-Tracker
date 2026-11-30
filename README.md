# Sweety – Blood Glucose Tracker

Sweety is a full-stack blood glucose tracking application that allows users to securely record, manage, and monitor their daily blood glucose readings.

Users can track readings across different daily time slots and view reports to understand their glucose trends.

## Features

### Authentication
- User registration and login.
- Password hashing using bcrypt.
- JWT-based authentication.
- Protected APIs and user-specific data access.

### Blood Glucose Management
- Add, view, update, and delete glucose readings.
- Record readings for four daily slots:
  - Morning (fasting)
  - After breakfast
  - After lunch
  - After dinner
- Glucose values must be between 40 and 600 mg/dL.
- Prevent duplicate readings for the same slot and date.
- Prevent future-date entries.

### Reports and Statistics
- Daily report.
- Month-to-date report.
- Previous-month report.
- Total number of readings.
- Highest and lowest glucose values.
- Average glucose value.
- Reading history with date and time slot.

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React, TypeScript |
| Styling | CSS / Tailwind CSS (as used in the project) |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| Authentication | JWT |
| Password Security | bcryptjs |
| API Communication | REST API |

## Project Structure

```text
Sweety/
├── client/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── services/
│       ├── types/
│       ├── utils/
│       ├── App.tsx
│       └── main.tsx
│
├── server/
│   ├── config/
│   ├── controller/
│   ├── middleware/
│   ├── routes/
│   ├── server.js
│   └── package.json
│
├── README.md
└── .gitignore
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd Sweety
```

### 2. Set up the PostgreSQL database

Create a PostgreSQL database named:

```sql
CREATE DATABASE sweety_db;
```

Create the required `users` and `readings` tables using the database schema included in the project setup.

### 3. Configure the backend

```bash
cd server
npm install
```

Create a `.env` file using `.env.example` as a reference and configure your PostgreSQL credentials and JWT secret.

Start the backend:

```bash
npm run dev
```

The backend runs on port 5000 by default.

### 4. Configure the frontend

Open another terminal:

```bash
cd client
npm install
npm run dev
```

Open the frontend URL displayed in the terminal.

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Login a user |

### Blood Glucose Readings

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/readings` | Add a reading |
| GET | `/api/readings` | Get user's readings |
| PUT | `/api/readings/:id` | Update a reading |
| DELETE | `/api/readings/:id` | Delete a reading |

### Reports

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/reports/daily?date=YYYY-MM-DD` | Daily report |
| GET | `/api/reports/mtd?date=YYYY-MM-DD` | Month-to-date report |
| GET | `/api/reports/previous-month?date=YYYY-MM-DD` | Previous-month report |

Protected endpoints require a valid JWT Bearer token.

## Validation Rules

- Glucose readings must be integers.
- Allowed glucose range: 40–600 mg/dL.
- Only one reading per time slot per day.
- Maximum four readings per day.
- Future dates are not allowed.
- Users can only access their own readings.

## Environment Variables

Refer to `server/.env.example` for the required backend environment variables.

Never commit your actual `.env` file or expose database credentials and JWT secrets.

## Future Improvements

- Data visualization using charts.
- Pagination for reading history.
- Docker-based deployment.
- Automated frontend and backend tests.

## Author

Developed as a full-stack web application project using React, TypeScript, Node.js, Express.js, and PostgreSQL.