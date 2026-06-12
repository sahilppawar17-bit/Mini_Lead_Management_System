# AI Usage Disclosure

This document lists the tools, capabilities, and workflows used to create the Mini Lead Management System, distinguishing between machine-assisted scaffolding and manual developer auditing/adjustments.

---

## 1. AI Tools Used
* **Antigravity**: Primary AI pair programming engine used to manage project workspace scaffolding, create structured components, write route handlers, and structure configuration schemas.
* **ChatGPT**: Used for generating structural boilerplates, designing base HTML components, and drafting outline templates for documentation.

---

## 2. Tasks Performed by AI
* **Folder Scaffolding**: Initial structure creation for both the backend and frontend components.
* **Boilerplate Code**: Standard setup files like Express configurations (`app.js`, `server.js`), basic React context layouts, and template database schemas.
* **Documentation Scaffolding**: Drafting templates for project readmes, presentation outlines, and verification scripts.

---

## 3. Manual Work, Audits & Verification
Despite utilizing AI for acceleration, a senior engineering audit was performed to address the following:
* **Business Logic & Security Auditing**:
  * Reviewed all Express routes to ensure the JWT verify middleware (`protect`) is correctly executed before access controllers.
  * Verified role scopes inside the `PUT /leads/:id` endpoint, ensuring that Sales Agents are strictly forbidden from modifying lead names, emails, sources, or assigned reps (only allowing Status and Notes modifications).
* **Database & Query Sanitization**:
  * Audited listing SQL queries to ensure user search input strings are sanitized via parameterized values (`$1`, `$2`) to eliminate SQL injection vulnerabilities.
  * Corrected cursor mapping parameters inside the assignment engine service.
* **Error Gating**:
  * Validated that the global Express error handling middleware successfully catches database exceptions (like duplicate email registrations) and translates them into appropriate user-facing JSON formats.
* **Vite layout configurations**:
  * Cleaned default Vite CSS declarations that cause centering and sizing issues when importing Bootstrap.
