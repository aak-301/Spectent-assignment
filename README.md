# Work Order Management System (Spectent Services)

A modern, responsive, and secure **Work Order Management System** designed for industrial machinery maintenance. This application enables engineers to create, update, assign, and complete machinery repairs while providing analytics and workload summaries.

Built with a premium dark CRM theme matching the official **Spectent Services** corporate palette (Cyan & Deep Blue gradient theme).

---

## 🏗️ Tech Stack

*   **Frontend**: React (Vite) + TypeScript + Material UI (MUI v6/v9)
*   **Backend**: Node.js + Express.js + Sequelize ORM
*   **Database**: PostgreSQL (v12+)
*   **Testing**: Integration test suite (native Fetch client)

---

## 📁 Directory Structure

```
Spectent/
├── backend/                  # Node.js + Express Backend Service
│   ├── src/
│   │   ├── config/           # Database configuration & Sequelize setup
│   │   ├── controllers/      # Request routers & controllers
│   │   ├── middlewares/      # Validations, async wrapper, & error handlers
│   │   ├── models/           # Sequelize model entities (Machine, Engineer, WorkOrder)
│   │   └── services/         # Decoupled database query queries (SOLID)
│   ├── scripts/
│   │   ├── seed.js           # Recreates database schemas & populates mock data
│   │   └── test-apis.js      # Runs 43/43 automated API integration assertions
│   └── .env                  # Environment configurations (Port, DB credentials)
│
└── frontend/                 # React Client Application
    ├── src/
    │   ├── components/       # UI panels (Dashboard, Analytics, WorkOrderModal)
    │   ├── types/            # TypeScript type schemas
    │   ├── utils/            # Fetch client helper methods
    │   ├── theme.ts          # Custom Spectent Dark Theme settings
    │   └── App.tsx           # Navigation Drawer layout & main client entry
    └── package.json          # Vite + React dependencies & scripts
```

---

## 🚀 Setup & Execution Guide

### 1. Database Configuration
Ensure your PostgreSQL instance is running locally on port `5432` (or your configured port).
*   Create a `.env` file inside the `backend/` folder (a default configured template is already provided).
*   Verify your database credentials match:
    ```env
    PORT=5000
    NODE_ENV=development
    DB_HOST=localhost
    DB_PORT=5432
    DB_USER=postgres
    DB_PASSWORD=301301       # Replace with your local Postgres password
    DB_NAME=spectent_db
    ```

---

### 2. Backend Installation & Startup
Open a terminal inside the project root:

```bash
cd backend

# 1. Install dependencies
npm install

# 2. Reset and seed database (automatically creates database "spectent_db" if missing)
node scripts/seed.js

# 3. Start the server
npm start
```
*The server will boot on `http://localhost:5000`.*

---

### 3. Frontend Installation & Startup
Open a second terminal inside the project root:

```bash
cd frontend

# 1. Install dependencies
npm install

# 2. Start Vite development server
npm run dev
```
*The React client will launch on `http://localhost:5173`. Open this URL in your web browser.*

---

## 🧪 Integration Testing

The backend includes a comprehensive, automated verification test suite to validate database operations, schema validations, and business logic constraints.

With the backend running, run the following command in the `backend/` directory:

```bash
npm run test:api
```

This runs **43 custom integration assertions** validating:
*   Machine endpoint retrievals and creations.
*   Engineer assignments.
*   Work order validations (blocking past dates, positive estimated hours, and preventing modifications to cancelled orders).
*   Work order completions (completion dates required if status is `Completed`).
*   Reports and status calculations.

---

## 💡 Key Business Logic Implemented
*   **Unique Auto-Increment IDs**: Custom identifiers are generated strictly as standard sequential numbers (`1`, `2`, `3`...) matching the chronological database order.
*   **Validation Rules**: Scheduled dates cannot be in the past; estimated hours must be greater than `0`.
*   **Editable Rules**: Reassigning engineers or adding actual hours works dynamically. Cancelled work orders are read-only.
*   **Status Management**: Completion dates are automatically required and saved when status updates to `Completed`.
