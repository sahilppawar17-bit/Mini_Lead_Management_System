# Mini Lead Management System (Mini LMS)

A complete, working Mini Lead Management System with role-based access control, automatic round-robin assignment, activity logging, and lead enrichment. Built with Node.js/Express, PostgreSQL, and React.js styled using Bootstrap.

---

## Tech Stack
* **Backend**: Node.js + Express.js
* **Database**: PostgreSQL (via `pg` pool connections)
* **Frontend**: React.js (Vite template) + Bootstrap 5
* **Authentication**: JWT (JSON Web Tokens) with password hashing via `bcryptjs`

---

## Features
1. **JWT Authentication & Registration**: Secure register, login, and logout endpoints.
2. **Role-Based Access Control (RBAC)**:
   * **Admin / Manager**: Full CRUD permissions on all leads, manual agent reassignment, and access to all database analytics.
   * **Agent**: Restricted to viewing and editing leads assigned to them. Agents can *only* update lead status and write notes. They cannot delete leads or change assignments.
3. **Round-Robin Auto-Assignment**: When Admin or Manager creates a lead, it is automatically assigned to the next active Agent in sequence using a stateful cursor database tracker.
4. **Activity Logs Timeline**: Automatically records audit logs for lead creation, updates, manual reassignments, and status transitions, tracking which user performed each action.
5. **External Lead Enrichment**: Integrate with `https://randomuser.me/api/` via Axios. When creating a lead, users can click "Auto-fill fields" to populate details instantly.
6. **Unified Lead Listing**: Table supporting concurrent multi-criteria searches, sorting by column headers, status/source filtering, and pagination.

---

## Folder Structure

```
Mini Lead Management System/
├── package.json (Root scripts for concurrently running services)
├── README.md (Setup & docs details)
├── architecture.md (Slide deck overview contents)
├── ai-usage.md (AI disclosure declaration)
├── backend/
│   ├── package.json
│   ├── .env
│   ├── .env.example
│   └── src/
│       ├── config/
│       │   └── db.js (Pool & tables initialization/seeding script)
│       ├── controllers/
│       │   ├── authController.js (Register, login, agent listings)
│       │   ├── leadController.js (Leads CRUD & stats calculation)
│       │   └── utilController.js (Outbound API lead enrichment)
│       ├── middleware/
│       │   ├── authMiddleware.js (JWT protect & RBAC authorize handlers)
│       │   └── errorMiddleware.js (Global Express JSON exception formatter)
│       ├── routes/
│       │   ├── authRoutes.js
│       │   ├── leadRoutes.js
│       │   └── utilRoutes.js
│       ├── services/
│       │   ├── activityLogService.js (createActivityLog helper)
│       │   └── assignmentService.js (Round-Robin cursor logic)
│       ├── sql/
│       │   └── schema.sql (Tables, foreign keys, and indexes definitions)
│       ├── app.js
│       └── server.js
└── frontend/
    ├── package.json
    ├── index.html
    └── src/
        ├── App.css
        ├── App.jsx (Routing routes map)
        ├── index.css
        ├── main.jsx
        ├── components/
        │   ├── Loader.jsx (Stateless spinner spinner)
        │   ├── Navbar.jsx (Dynamic navigation client info header)
        │   ├── Pagination.jsx (Nav pagination index controller)
        │   ├── SearchBar.jsx (Search keyword submission)
        │   └── Table.jsx (Header clickable sortable table container)
        ├── context/
        │   └── AuthContext.jsx (Auth session state and tokens storage)
        ├── pages/
        │   ├── CreateLead.jsx
        │   ├── Dashboard.jsx (Role-scoped counts & charts)
        │   ├── EditLead.jsx (Fields dynamically disabled by role)
        │   ├── LeadDetails.jsx (Timeline audit log list)
        │   ├── LeadListing.jsx (Coordinating search/filter/sort parameters)
        │   └── Login.jsx
        ├── routes/
        │   └── ProtectedRoute.jsx (Route guards)
        └── services/
            └── api.js (Axios instance configured with JWT request interceptors)
```

---

## Setup Instructions

### 1. Database Setup
1. Open your PostgreSQL console and create a new database called `mini_lead_db`:
   ```sql
   CREATE DATABASE mini_lead_db;
   ```
2. Double check that your local PostgreSQL instance is running on port `5432` with user `postgres` and password `postgres`.
   *(Note: If your local setup differs, edit the variables inside the `backend/.env` file accordingly).*

### 2. Standard Combined Startup (Recommended)
This workspace is designed to be booted with a single terminal command structure:
1. Open a terminal at the project root folder.
2. Run the installer command to install root, backend, and frontend dependencies:
   ```bash
   npm install
   ```
3. Run the start command to boot both backend (port 5000) and frontend (port 5173 via Vite) concurrently:
   ```bash
   npm run dev
   ```

*On startup, the backend will automatically initialize the database schema and insert default test accounts!*

---

## Default Accounts Info
You can log in to the system immediately using any of these test accounts (password is the same for all):

| Account Role | Email | Password | Scope Description |
|---|---|---|---|
| **Admin** | `admin@test.com` | `password123` | Can create, edit, reassign, delete, and view all leads. |
| **Manager** | `manager@test.com` | `password123` | Can create, edit, reassign, delete, and view all leads. |
| **Agent Alice** | `agent1@test.com` | `password123` | Restricted to Alice's assigned leads. Can only edit status and notes. |
| **Agent Bob** | `agent2@test.com` | `password123` | Restricted to Bob's assigned leads. Can only edit status and notes. |

---

## API Documentation

All secure endpoints require the HTTP Header: `Authorization: Bearer <JWT_TOKEN>`

### Authentication Module
* **POST `/api/auth/register`**: Creates a new user. Returns JWT and user details.
* **POST `/api/auth/login`**: Authenticates credentials. Returns JWT.
* **POST `/api/auth/logout`**: Stateless logout confirmation.
* **GET `/api/auth/agents`**: *(Secure: Admin/Manager)*. Returns all Sales Agents.

### Leads Module
* **POST `/api/leads`**: *(Secure: Admin/Manager)*. Creates a new lead and automatically assigns it to the next agent in round-robin sequence.
* **GET `/api/leads`**: *(Secure)*. Retrieves leads list. Supports parameters:
  * `page` & `limit` (Pagination, e.g. `?page=1&limit=10`)
  * `search` (Filters by name/email/phone/notes keywords, e.g. `?search=john`)
  * `status` & `source` (Exact filtering, e.g. `?status=New&source=Website`)
  * `sortBy` & `order` (Sorting, e.g. `?sortBy=created_at&order=desc`)
  * *Notes: Agents will only receive leads where `assigned_to` matches their ID.*
* **GET `/api/leads/dashboard`**: *(Secure)*. Returns dashboard summaries (total, assigned, and status distribution counts). Agents only get metrics for their assigned leads.
* **GET `/api/leads/:id`**: *(Secure)*. Returns details of a single lead, including a chronologically ordered `logs` array. Agents cannot view leads assigned to others.
* **PUT `/api/leads/:id`**: *(Secure)*. Updates lead info. If the user is an Agent, they can only edit `status` and `notes`. Writes activity audit logs.
* **DELETE `/api/leads/:id`**: *(Secure: Admin/Manager)*. Deletes lead record.

### Utility Module
* **GET `/api/utils/enrich-lead`**: *(Secure: Admin/Manager)*. Connects to `https://randomuser.me/api/` using Axios and formats it into lead fields (Name, Email, Phone, Source, Notes) for auto-filling the Create Lead form.

---

## Assumptions & Design Decisions
1. **Stateless Logouts**: Logout requests are stateless. The token is removed from browser `localStorage` on logout. The backend api endpoint exists for interface compatibility but is stateless.
2. **Agent Scopes**: Agents cannot create leads. The assessment states: "When a manager creates a lead, it should automatically assign to an agent." Therefore, only Managers and Admins can create leads, which are then auto-assigned to Agents.
3. **Database Seeding**: Automated check during start verifies if database tables are populated. If `users` are missing, it seeds standard user profiles immediately, making system evaluation instant.

---

## Tradeoffs & Future Scope
* **Concurrency in Round-Robin**: Standard SQL updates run without database locks. High-frequency concurrent creation requests might cause race conditions where two leads get routed to the same agent before the tracker updates. In production, this can be solved using transaction locks (`SELECT ... FOR UPDATE`) or a queue system.
* **Database Scaling**: High-volume audits logged inside the same database schema can lead to fast space degradation. In production, audit logs should be offloaded to an elastic analytical database or search engine like Elasticsearch via message streams.
* **Real-time Sync**: The current setup uses polling/re-fetching. WebSockets (Socket.io) could push assignments to agents' screens instantly.
