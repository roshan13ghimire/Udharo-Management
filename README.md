# Udhar Management System

A full-stack web application for managing customer credit, repayments, supplier purchases, and business financial records.

The **Udhar Management System** digitizes the traditional shop credit-book process, helping small businesses maintain customer balances, track transactions, manage suppliers, and monitor financial activity through a centralized platform.

<p align="center">
  <img src="https://img.shields.io/badge/Frontend-React-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React"/>
  <img src="https://img.shields.io/badge/Backend-Django-092E20?style=for-the-badge&logo=django" alt="Django"/>
  <img src="https://img.shields.io/badge/Database-PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL"/>
  <img src="https://img.shields.io/badge/Deployment-Vercel-black?style=for-the-badge&logo=vercel" alt="Vercel"/>
</p>

<p align="center">
  <a href="https://udharo-management.vercel.app/">Live Application</a> •
  <a href="https://github.com/roshan13ghimire/Udharo-Management">GitHub Repository</a>
</p>

---

## Table of Contents

- [Overview](#overview)
- [Application Screenshots](#application-screenshots)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [Application Architecture](#application-architecture)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Running the Application](#running-the-application)
- [API Endpoints](#api-endpoints)
- [Deployment](#deployment)
- [Security Considerations](#security-considerations)
- [Future Improvements](#future-improvements)
- [Author](#author)

---

## Overview

Small businesses often rely on handwritten notebooks to record customer credit and repayments. Managing these records manually can make it difficult to track outstanding balances, review transaction history, and maintain accurate financial information.

The Udhar Management System provides a digital alternative.

The application allows authorized users to:

- Maintain customer information.
- Record credit transactions and repayments.
- Track outstanding customer balances.
- Manage suppliers and purchases.
- Record supplier payments.
- Review transaction histories and business summaries.

The system is built with a React frontend and Django REST Framework backend, using PostgreSQL for persistent data storage.

## Application Screenshots

Screenshots below demonstrate the main application workflows.

> Add your actual application screenshots to the `docs/screenshots/` directory using the filenames shown below.

### Dashboard

![Dashboard](docs/screenshots/dashboard.png)

*Business overview and financial summaries.*

### Customer Management

![Customer Management](docs/screenshots/customers.png)

*Manage customer records and monitor outstanding balances.*

### Customer Ledger

![Customer Ledger](docs/screenshots/customer-ledger.png)

*Review individual customer credit and repayment histories.*

### Transaction Management

![Transactions](docs/screenshots/transactions.png)

*Record and review customer financial transactions.*

### Supplier Management

![Suppliers](docs/screenshots/suppliers.png)

*Manage supplier records, purchases, and payments.*

### Reports

![Reports](docs/screenshots/reports.png)

*Review business transaction information and financial activity.*

---

## Features

### 1. Customer Management

- Create and manage customer records.
- View customer details.
- Monitor outstanding customer balances.
- Access individual customer ledgers.
- Review customer transaction histories.

### 2. Credit and Repayment Management

- Record customer credit.
- Record customer repayments.
- Track outstanding balances.
- Maintain transaction histories.
- Apply financial validation to transaction operations.

### 3. Supplier Management

- Maintain supplier information.
- Record purchases.
- Record supplier payments.
- Track outstanding supplier balances.
- Review supplier transaction histories.

### 4. Dashboard and Reporting

- View business activity.
- Monitor customer and supplier balances.
- Review transaction summaries.
- Access financial information from a centralized dashboard.

### 5. Authentication and Access Control

- JWT-based authentication.
- Protected API endpoints.
- Authenticated access to business information.
- Token refresh support.

---

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React |
| Build Tool | Vite |
| Programming Language | JavaScript |
| Backend | Python |
| Backend Framework | Django |
| API Framework | Django REST Framework |
| Authentication | Simple JWT |
| Database | PostgreSQL |
| HTTP Client | Axios |
| Database Hosting | Neon |
| Backend Hosting | Render |
| Frontend Hosting | Vercel |
| Version Control | Git and GitHub |

---

## Application Architecture

The application follows a client-server architecture.

```text
              User
               |
               v
       React Frontend
          (Vercel)
               |
          HTTP / REST
               |
               v
       Django REST API
           (Render)
               |
               v
          PostgreSQL
            (Neon)
```

### Architecture Responsibilities

**React Frontend**
- Displays application pages and forms.
- Handles user interactions.
- Sends API requests using Axios.
- Stores and sends JWT authentication tokens.

**Django Backend**
- Handles business logic.
- Validates incoming requests.
- Enforces authentication and permissions.
- Processes customer and supplier transactions.
- Communicates with PostgreSQL.

**PostgreSQL Database**
- Stores application users.
- Stores customer and supplier records.
- Maintains financial transactions and related business information.

---

## Project Structure

```text
Udharo-Management/
│
├── backend/
│   ├── config/
│   │   ├── settings.py
│   │   ├── urls.py
│   │   └── wsgi.py
│   │
│   ├── accounts/
│   ├── customers/
│   ├── transactions/
│   ├── suppliers/
│   ├── dashboard/
│   │
│   ├── manage.py
│   ├── requirements.txt
│   └── Procfile
│
├── frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── vite.config.js
│
├── docs/
│   └── screenshots/
│
├── .gitignore
└── README.md
```

---

## Getting Started

Follow these steps to run the application locally.

### Prerequisites

Install the following:

- Python 3.11 or a version compatible with the project's Django dependencies.
- Node.js and npm.
- PostgreSQL or a compatible PostgreSQL database.
- Git.

### 1. Clone the Repository

```bash
git clone https://github.com/roshan13ghimire/Udharo-Management.git

cd Udharo-Management
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv venv
```

Activate the environment on Windows:

```powershell
venv\Scripts\activate
```

Install the dependencies:

```bash
pip install -r requirements.txt
```

### 3. Configure Backend Environment Variables

Create a `.env` file inside the `backend/` directory.

```env
DEBUG=True

SECRET_KEY=your-django-secret-key

DB_NAME=your-database-name
DB_USER=your-database-user
DB_PASSWORD=your-database-password
DB_HOST=localhost
DB_PORT=5432

ALLOWED_HOSTS=localhost,127.0.0.1

CORS_ALLOWED_ORIGINS=http://localhost:5173
CSRF_TRUSTED_ORIGINS=http://localhost:5173
```

Replace the example values with your own database credentials and Django secret key.

**Important:** Never commit `.env` files or publish database credentials.

### 4. Apply Database Migrations

```bash
python manage.py migrate
```

Create an administrator account:

```bash
python manage.py createsuperuser
```

### 5. Start the Django Backend

```bash
python manage.py runserver
```

Backend:

`http://127.0.0.1:8000/`

Django Admin:

`http://127.0.0.1:8000/admin/`

### 6. Frontend Setup

Open another terminal and navigate to the project root:

```bash
cd frontend
```

Install frontend dependencies:

```bash
npm install
```

Create a `.env` file inside the `frontend/` directory:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api
```

### 7. Start the React Frontend

```bash
npm run dev
```

Frontend:

`http://localhost:5173/`

The frontend communicates with the Django backend using the configured API base URL.

---

## Environment Variables

### Backend

| Variable | Description |
|---|---|
| `DEBUG` | Enables or disables Django debug mode |
| `SECRET_KEY` | Django secret key |
| `DB_NAME` | PostgreSQL database name |
| `DB_USER` | PostgreSQL database username |
| `DB_PASSWORD` | PostgreSQL database password |
| `DB_HOST` | PostgreSQL database host |
| `DB_PORT` | PostgreSQL database port |
| `ALLOWED_HOSTS` | Allowed backend hostnames |
| `CORS_ALLOWED_ORIGINS` | Permitted frontend origins |
| `CSRF_TRUSTED_ORIGINS` | Trusted origins for Django CSRF protection |

### Frontend

| Variable | Description |
|---|---|
| `VITE_API_BASE_URL` | Base URL of the Django REST API |

---

## API Endpoints

The backend exposes REST API endpoints for application functionality.

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/token/` | Obtain access and refresh tokens |
| POST | `/api/token/refresh/` | Refresh an access token |

### Application Modules

The API includes functionality for:

- Accounts and authentication.
- Customer management.
- Customer transactions.
- Supplier management.
- Dashboard information.

The exact routes for these modules are defined in the backend URL configuration.

### Authentication Flow

1. The user submits login credentials.
2. Django validates the credentials.
3. The API returns JWT access and refresh tokens.
4. Axios attaches the access token to authenticated requests.
5. When an access token expires, the frontend attempts to refresh it using the refresh token.

---

## Deployment

The application is deployed using three separate services.

| Component | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| PostgreSQL Database | Neon |

### Frontend Deployment

The React frontend is deployed on Vercel.

Production environment variable:

```env
VITE_API_BASE_URL=https://your-render-domain.onrender.com/api
```

Build command:

```bash
npm run build
```

Output directory:

```text
dist
```

### Backend Deployment

The Django backend is deployed on Render.

Build command:

```bash
pip install -r requirements.txt && python manage.py collectstatic --noinput
```

Start command:

```bash
gunicorn config.wsgi:application
```

Production configuration should include:

- `DEBUG=False`
- A secure Django secret key.
- Correct `ALLOWED_HOSTS`.
- Neon PostgreSQL credentials.
- Correct `CORS_ALLOWED_ORIGINS`.
- Appropriate `CSRF_TRUSTED_ORIGINS`.

### Database Deployment

PostgreSQL is hosted on Neon.

The Django backend connects to the Neon database using environment variables and an SSL-enabled PostgreSQL connection.

### Live Application

**Frontend:** https://udharo-management.vercel.app/

**Backend Admin:** https://udharo-management.onrender.com/admin/

---

## Security Considerations

The application incorporates several security-related practices:

- Environment-based configuration for sensitive values.
- JWT authentication.
- Protected API endpoints.
- Django permission checks.
- Database-backed persistence.
- Financial transaction validation.

Before using the application for important business records, additional production checks should include:

- Testing authorization for every sensitive API operation.
- Verifying users cannot access another user's or business's records without permission.
- Testing concurrent financial transactions.
- Establishing automated database backups.
- Testing database restoration.
- Using a reliable hosting plan for business-critical availability.

Free hosting services may have sleep periods, usage limits, and availability constraints. They should not be assumed to provide production-grade reliability.

---

## Future Improvements

Potential improvements include:

- Automated customer payment reminders.
- Advanced financial reporting.
- Exportable customer and supplier statements.
- Improved audit logging.
- Automated backup and recovery workflows.
- Enhanced account and permission management.

---

## Author

**Roshan Ghimire**

Software Developer

- GitHub: [roshan13ghimire](https://github.com/roshan13ghimire)
- Project Repository: [Udhar Management System](https://github.com/roshan13ghimire/Udharo-Management)
- Live Application: [udharo-management.vercel.app](https://udharo-management.vercel.app/)

---

<p align="center">
  Built with Django, React, and PostgreSQL.
</p>