# Mini Lead Management System - Architecture & Design Presentation

This document contains slide-by-slide content ready for a 8-slide PPT presentation describing the system architecture, design decisions, database layout, and auto-assignment engine.

---

## Slide 1: Project Overview
* **Title**: Mini Lead Management System
* **Subtitle**: Lightweight CRM with Automated Lead Routing and Access Control
* **Key Bullet Points**:
  * **Objective**: A simplified web portal for Managers to input, audit, and trace incoming leads, with automatic distribution to active Agents.
  * **Role-Based Access**: Role scopes and capabilities strictly mapped to three levels of responsibility: Admin, Manager, Sales Agent.
  * **Primary Engines**: JWT Authentication, Round-Robin Auto-Assignment Routing, and Audit Activity logs.
  * **External Enchrichment**: Instant lead profile enrichment powered by RandomUser API profiles.

---

## Slide 2: Architecture Diagram
* **Title**: System Context & Architecture Diagram
* **Content / Visual Structure**:
  ```
  +-------------------------------------------------------------+
  |                   React Single-Page Client                  |
  |             (React Router / Context API / Axios)             |
  +-------------------------------------------------------------+
                                 |  JWT Bearer Tokens (HTTP)
                                 v
  +-------------------------------------------------------------+
  |              Node.js + Express.js API Gateway               |
  |         (protect/authorize RBAC & error middlewares)        |
  +-------------------------------------------------------------+
                 |                       |
                 v                       v
  +--------------------------+  +-------------------------------+
  |        PostgreSQL        |  |        RandomUser API         |
  | (pg Pool Connection Pool)|  | (External Person Enrichment)   |
  +--------------------------+  +-------------------------------+
  ```
* **Speaker Notes**:
  * Client app sends JWT Bearer Tokens in headers for all secured routes.
  * Express API resolves Authentication/Authorization before executing controllers.
  * Util Controller triggers outbound HTTP calls using Axios to load enrichment profiles.

---

## Slide 3: Folder Structure
* **Title**: Enterprise-Ready Project Structure
* **Bullet Points**:
  * **Unified Workspace**: Single checkout with root scripts to boot both front and back services using concurrently.
  * **Backend Structure**: Route definitions mapping requests to controller logic, abstracting database queries in SQL schema layers, and logging/assignment workflows in dedicated service classes.
  * **Frontend Structure**: Segregated reusable stateless UI layouts (Tables, Loaders, Paginations, SearchBars) from stateful core screen states (pages), maintaining auth sessions inside a top-level React Context Provider.

---

## Slide 4: Authentication Flow
* **Title**: JWT Authentication & Role-Based Authorization
* **Flow Description**:
  1. **Login Request**: User inputs credentials -> Hashed comparisons are evaluated via bcrypt.
  2. **Token Generation**: On match, sign a JWT containing basic metadata: user ID, email, name, and role.
  3. **Client Storage**: React receives token, saves inside localStorage, and commits to AuthContext.
  4. **API Requests**: Sent with `Authorization: Bearer <token>`.
  5. **RBAC middleware**: Verifies the signature, decodes properties, and enforces role access arrays (e.g., block Agents from deleting leads).

---

## Slide 5: Database Design
* **Title**: Relational Database Design
* **Content**:
  * **users**: Stores identifiers, credentials, and access roles (`Admin`, `Manager`, `Agent`).
  * **leads**: Core lead file linked via `assigned_to` referencing the `users` table.
  * **activity_logs**: Audit logs tracking history linked to `leads` and `users` (ON DELETE cascading).
  * **assignment_tracker**: Round-Robin cursor table updating the last assigned Agent ID.
  * **Indexes**: Applied to high-frequency filter paths to ensure sub-millisecond retrieval:
    * `users(email)` (Authentication queries)
    * `leads(status)` (Dashboard & Search listings filters)
    * `leads(source)` (Search listing filters)
    * `leads(assigned_to)` (Agent scope gating)

---

## Slide 6: Lead Assignment Logic
* **Title**: Round Robin Auto-Assignment Mechanism
* **Logic Execution Steps**:
  1. Manager/Admin creates a new lead.
  2. The database is queried for all sales agents (`WHERE role = 'Agent'`) ordered in ASC sequence.
  3. The cursor is resolved by reading the last assigned agent ID from `assignment_tracker`.
  4. The next agent index is calculated using modulo: `nextIndex = (lastIndex + 1) % totalAgents`.
  5. The lead record is updated with the selected agent ID, and the cursor record in `assignment_tracker` is overwritten.
  6. An activity log entry is written: `"Lead automatically assigned to agent [AgentName]"`.

---

## Slide 7: Scalability Considerations
* **Title**: Architecture Scalability Analysis
* **Key Considerations**:
  * **Round Robin Concurrency Risks**: Concurrent creation queries can read the same "last assigned agent" value, leading to race conditions.
    * *Fix*: Implement database-level locks (e.g. `SELECT ... FOR UPDATE` in transactions) to linearize assignment reads.
  * **Database Scaling**: High-volume leads ingestion will degrade performance.
    * *Fix*: Readying replica read pools for Agent listings, and database partitioning on leads by creation timestamps.
  * **Audit Logging Write Pressure**: High activity count will delay transaction completion.
    * *Fix*: Move activity logger from database insertions inside lead routes to fire-and-forget message queues (e.g. RabbitMQ/Kafka) executing asynchronously.

---

## Slide 8: Future Improvements
* **Title**: Post-MVP Roadmap & Enhancements
* **Bullet Points**:
  * **Advanced Routing Logic**: Transition from basic round-robin to load-balanced assignments (assessing agent availability, status checks, and current leads quota).
  * **API Documentation**: Integrate Swagger UI pages detailing payloads, codes, and schemas.
  * **State Management**: Scale Context API to Redux Toolkit for complex lead states tracking.
  * **Real-time Synchronization**: Use WebSockets/Socket.io to instantly push assignment notifications to Agents without requiring page refreshes.
  * **Distributed Caching**: Integrate Redis to cache dashboard counters, database listings, and agent lookup results.
