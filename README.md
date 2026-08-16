# CDF SDE Hackathon — Simple Expense & Reimbursement Tracker

A secure, full-stack web application built for the **CDF Software Development Engineering (SDE) Hackathon**. This platform streamlines manual, fragmented expense reporting into a transparent, audit-ready reimbursement workflow for organizations.

---

## 📌 Problem Overview & Context

Small and mid-sized organizations frequently manage employee expense reimbursements across informal channels—such as email threads, chat messages, physical receipts, and spreadsheets. This manual process causes significant operational pain points:
- **Lost & Missing Records**: Unstructured receipts get buried in emails or lost.
- **Unclear Status Tracking**: Requesters are left guessing whether their reimbursement has been approved or paid.
- **Security & Authorization Risks**: Lack of role enforcement allows unauthorized approvals or self-approvals.
- **Audit Delays**: Missing historical logs make financial reconciliation difficult.

This **Expense & Reimbursement Tracker** solves these challenges by providing a single, secure workflow that answers three fundamental questions for every submission:
1. **What was submitted?** (Item, amount, category, date, business justification, receipt file)
2. **What is the status?** (`Pending`, `Approved`, `Rejected`, or `Paid`)
3. **What happens next?** (Reviewer approval, mandatory rejection feedback, or direct disbursement)

---

## ✨ Implemented Features

### 🌟 Minimum Functional Requirements (Core Workflow)
- **Request Creation & Form Validation**:
  - Requesters can submit expense claims with Title, Amount ($ USD), Category, Transaction Date, Purpose, and Receipt Attachment.
  - Client-side & Server-side validation catches missing fields, non-positive amounts, invalid dates, and unauthorized file formats.
- **Receipt Management**:
  - Drag-and-drop receipt file upload supporting PDF, PNG, JPG, JPEG, and WEBP formats with a 5MB security size limit.
- **Role-Based Reviewer Queue**:
  - Designated Reviewers can view all submitted claims in a dedicated review queue.
  - One-click **Approve Request** action.
  - Mandatory **Rejection Feedback**: Rejecting a request strictly requires supplying a clear, written reason.
  - **Disburse Reimbursement**: Approved requests can be marked as `Paid`.
- **Search & Multi-Criteria Filtering**:
  - Real-time keyword search across claim titles, descriptions, categories, and requester names.
  - Multi-select dropdown filters for **Status** (`Pending`, `Approved`, `Paid`, `Rejected`) and **Category** (`Travel`, `Meals`, `Office supplies`, `Software`, `Events`, `Training`, `Other`).
- **Real-Time Financial Dashboard**:
  - Summary metrics: Total Requested ($), Total Pending ($), Total Approved ($), Total Paid ($), and Claim Counts.
  - Interactive visual progress bars for status distribution and category expenditure breakdowns.
- **Persistent Storage**:
  - Powered by Node.js native `node:sqlite` database with WAL (Write-Ahead Logging) mode, maintaining full data persistence across application restarts. Includes a seamless client-side LocalStorage fallback.
- **Role-Based Access Control (RBAC)**:
  - Strict security rules prevent Requesters from approving or rejecting claims.
  - Self-approval restriction prevents Reviewers from approving their own reimbursement claims.
- **Audit Trail & History**:
  - Every action (`CREATED`, `APPROVED`, `REJECTED`, `PAID`, `RESUBMITTED`) is logged with timestamps, actor IDs, roles, and comments.

### 🚀 Stretch Features
- **Resubmission After Rejection**: Requesters can update rejected requests with corrected information and resubmit them back to `Pending` review status.
- **Instant Demo Role Switcher**: Top navigation header bar allowing instant switching between demo Requester and Reviewer profiles for evaluation.

---

## 🛠️ Tech Stack & Rationale

| Layer | Technology | Rationale |
| :--- | :--- | :--- |
| **Frontend** | React 18 + Vite | High-performance component-based architecture with instant HMR and rapid rendering. |
| **Styling** | Tailwind CSS | Utility-first CSS framework ensuring responsive, modern dark-mode design system. |
| **Backend API** | Node.js v24 (HTTP REST API) | Lightweight, non-blocking asynchronous REST API with standard HTTP endpoints. |
| **Database** | SQLite (`node:sqlite`) | Built-in zero-dependency native SQLite database for persistent relational storage. |
| **Testing** | Vitest | Fast, unit and integration test runner for domain validation & RBAC security rules. |

---

## 🔑 Demo Credentials & Test Scenarios

The database is pre-seeded with 4 synthetic demo user accounts and 6 test scenarios covering all required hackathon evaluation cases:

### Demo Accounts (Use Top Role Switcher)

| User Name | Role | Department | Purpose |
| :--- | :--- | :--- | :--- |
| **Alex Morgan** | `Requester` | Software Engineering | Submits developer & travel expenses. |
| **Maria Santos** | `Requester` | Product & Design | Submits SaaS software & catering expenses. |
| **Sarah Jenkins** | `Reviewer` | Finance & Management | Manager role authorized to approve/reject/pay. |
| **David Chen** | `Reviewer` | Operations & IT | Reviewer role authorized to approve/reject/pay. |

### Pre-Seeded Test Scenarios

1. **Valid Office Supply Reimbursement** (`exp-101`):
   - *Status*: `Pending`
   - *Details*: $145.50 for ergonomic desk accessories submitted by Alex Morgan with PDF receipt attached.
2. **Travel Request Missing Receipt** (`exp-102`):
   - *Status*: `Pending`
   - *Details*: $480.00 flight ticket submitted by Alex Morgan (flagged for missing receipt check).
3. **Meal Expense Approved Awaiting Payment** (`exp-103`):
   - *Status*: `Approved`
   - *Details*: $128.75 client dinner submitted by Maria Santos, approved by Sarah Jenkins.
4. **Software Subscription Paid** (`exp-104`):
   - *Status*: `Paid`
   - *Details*: $360.00 Figma license renewal, fully approved and marked as Paid.
5. **Training Expense Rejected with Reason** (`exp-105`):
   - *Status*: `Rejected`
   - *Details*: $650.00 AWS course rejected by David Chen ("Exceeds $500 cap without written approval").
6. **Event Catering Receipt** (`exp-106`):
   - *Status*: `Pending`
   - *Details*: $210.30 hackathon snacks catering request awaiting reviewer evaluation.

---

## 🔒 Security & Access Control

1. **Role Enforcement**:
   - Only accounts with `role === 'reviewer'` are permitted to invoke approval, rejection, or payment status transitions.
   - Non-reviewer API requests to `/api/expenses/:id/status` return `403 Forbidden`.
2. **Self-Approval Prevention**:
   - A Reviewer cannot approve or reject a claim where `requester_id === actor.id`.
3. **Data & File Validation**:
   - Backend checks file extensions (`.pdf`, `.png`, `.jpg`, `.jpeg`, `.webp`) and enforces a 5MB size limit.
   - Input sanitization prevents SQL injection (parameterized SQLite queries) and non-numeric amounts.
4. **Environment Safety**:
   - All synthetic sample data uses fake email domains (`@example.org`) and fictitious amounts. No real financial or employee data is stored.

---

## 📐 Architecture & Data Flow

```mermaid
flowchart TD
    subgraph Frontend ["React 18 + Vite Frontend"]
        Navbar["Navbar & Demo Role Switcher"]
        Dash["Dashboard (Stats & Charts)"]
        List["Expense List (Filters & Search)"]
        Form["Expense Form (Validation)"]
        Modal["Expense Modal (RBAC Actions & Audit)"]
    end

    subgraph Service ["API Service Layer"]
        API["src/services/api.js (REST Client + LocalStorage Fallback)"]
    end

    subgraph Backend ["Node.js Backend Server"]
        HTTP["HTTP REST API (server/index.js)"]
        Val["Input & RBAC Validation Middleware"]
        Upload["File Upload Handler (server/uploads)"]
        DB[("SQLite Database (server/db.js)")]
    end

    Navbar --> Dash
    Dash --> List
    Form --> API
    List --> Modal
    Modal --> API
    API -->|HTTP REST| HTTP
    HTTP --> Val
    Val --> DB
    HTTP --> Upload
```

---

## ⚡ Quick Start & Setup Instructions

### Prerequisites
- **Node.js**: v20.0.0 or higher (v24.x recommended)
- **npm**: v10.x or higher

### Installation & Run Steps

1. **Clone & Install Dependencies**:
   ```bash
   git clone <repository-url>
   cd context-diff
   npm install
   ```

2. **Seed Synthetic Database**:
   ```bash
   npm run seed
   ```

3. **Start Full-Stack Development Application**:
   ```bash
   # Starts backend server (port 3001) and Vite dev server (port 3000) concurrently
   npm run start
   ```
   Open your browser to [http://localhost:3000](http://localhost:3000).

4. **Run Automated Test Suite**:
   ```bash
   npm run test
   ```

---

## 🧪 Testing Evidence

The project includes an automated Vitest test suite (`tests/expenses.test.js`) verifying:
- ✅ Expense input validation rules (positive amounts, required titles, category checks)
- ✅ Security & RBAC policies (blocking requester self-approval)
- ✅ Reviewer state transition rules (`Pending` -> `Approved` -> `Paid`)
- ✅ Mandatory rejection reason enforcement
- ✅ Multi-attribute search and filtering logic
- ✅ Dashboard financial statistics calculations

Run tests via:
```bash
npm run test
```

---

## 📝 Disclosure of AI Tools & Development Assistance

In accordance with the hackathon Code of Conduct:
- **AI Tool Used**: Antigravity Assistant (Gemini 3.6 Flash model).
- **Contribution**: AI was utilized to draft initial boilerplate setup, assist with SQLite schema definition, generated unit test coverage, and format documentation markdown.
- **Participant Ownership**: Architecture design, domain modeling, security RBAC rules, UI component layout, error handling, state management, and manual testing were directed, reviewed, and validated end-to-end by the participant.
