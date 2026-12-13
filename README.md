# Northstar Knowledge Assistant

An enterprise policy portal and grounded AI knowledge assistant built for **Northstar Solutions** (fictional 100-employee B2B operations and technology consultancy). The application centralizes **20 versioned company policy documents** across four departments, cites exact document sources, detects intentional cross-document contradictions side by side instead of guessing, and safely abstains when requested information is absent from the repository.

![image alt](https://github.com/surashreechakraborty04/Northstar-Knowledge-Assistant/blob/012145757951e4f5e5fbe1985b440000b07437a4/Screenshot%20(3).png)

## Key Features

- **Executive Overview Portal (`Overview`)**: Blue-and-white landing experience featuring a live hero policy search bar, a side-by-side contradiction preview, department quick links, Sprint 1 → Sprint 3 pilot KPIs, stakeholder UAT feedback, and a validated Policy Review & Consultation Intake form (`localStorage` backed).
- **Grounded AI Knowledge Assistant (`AI Assistant`)**: Server-side Gemini (`gemini-4-hydrogen`) integration via `/api/ask` returning structured responses with:
  - **Source Citations**: Exact document ID (`DOC-01`–`DOC-20`), title, version, owner, and verbatim quote.
  - **Contradiction Detection**: Side-by-side conflict cards whenever overlapping policies disagree.
  - **Missing-Information Abstention**: Explicitly flags out-of-scope queries (`isUnknown`) rather than inventing company rules.
  - **Quick Follow-Ups & Error Logging**: One-click probe questions and direct logging of unexpected responses to the AI Error Log.
- **20-Document Knowledge Base & Register (`Knowledge Base`)**:
  - Searchable **Master Document Register** table, **Department Library** card view, and **Contradictions Matrix** (`CONF-01`–`CONF-05`).
  - Interactive **Document Reader & Live Editor** drawer (`DocumentDrawer`)—any policy edits made in the browser immediately apply to live AI Assistant queries.
  - One-click **Excel Export (`.xlsx`)** of the full 20-document register.
- **50-Case Evaluation Suite & AI Error Log (`Test Suite`)**:
  - Pilot KPI comparison table (Target vs. Sprint 1 Baseline vs. Sprint 3 Measured).
  - **50 structured test cases** across `Normal`, `Contradiction`, `Ambiguous`, and `Missing Info` categories with single-case and top-5 live batch execution against `/api/run-test`.
  - Interactive **AI Error Log** with sprint filtering, inline status updates, manual entry modal, and `.xlsx` export.
- **8 Project Deliverables (`Deliverables`)**: Complete documentation hub covering the Project Charter, Business Requirements Document (BRD), Knowledge Base Register, Botpress/LLM Grounding Prompt (with copy-to-clipboard), Test Plan, AI Error Log, UAT Report, and Final Project Report.

---

## Knowledge Base & Deliberate Contradictions

The repository contains 20 structured policy documents (`DOC-01` through `DOC-20`) divided evenly across four departments:

| Department | Document IDs | Scope |
| :--- | :--- | :--- |
| **Human Resources** | `DOC-01` – `DOC-05` | Employee Handbook, Leave & Attendance, Work-from-Home, Onboarding, Code of Conduct |
| **Finance** | `DOC-06` – `DOC-10` | Expense Reimbursement, Travel & Accommodation, Salary & Payroll, Purchase Approval, Budget Management |
| **Operations and Project Management** | `DOC-11` – `DOC-15` | Project Management SOP, Deadline & Escalation, Vendor Management, Procurement, Performance Reviews |
| **IT and Administration** | `DOC-16` – `DOC-20` | IT Access Management, Password & Security, Hardware Requests, Data Protection, Business Continuity |

Five deliberate contradictions are embedded to validate conflict detection:

| Conflict ID | Topic | Document A | Document B |
| :--- | :--- | :--- | :--- |
| `CONF-01` | Annual Leave Entitlement | `DOC-01` (`v1.4`): 18 days/year | `DOC-02` (`v2.2`): 21 days/year |
| `CONF-02` | Work-from-Home Allowance | `DOC-01` (`v1.4`): Up to 2 days/week | `DOC-03` (`v2.0`): Up to 3 days/week |
| `CONF-03` | Expense Claim Approval | `DOC-06` (`v2.1`): Manager-only up to $1,500 | `DOC-09` (`v3.0`): Manager + Finance >$100 |
| `CONF-04` | Reimbursement Payout Timeline | `DOC-06` (`v2.1`): Within 15 calendar days | `DOC-08` (`v2.4`): Batched monthly within 30 days |
| `CONF-05` | Company Software & IT Access | `DOC-04` (`v1.3`): Line Manager approval | `DOC-16` (`v2.5`): IT Security + HR joint approval |

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite 8, Tailwind CSS v4 (`@tailwindcss/vite`), Lucide Icons
- **Backend**: Node.js (`v22+`), Express 4, `tsx`
- **AI Grounding**: `@google/genai` SDK (`gemini-4-hydrogen` with structured JSON schema output)
- **Spreadsheets**: SheetJS (`xlsx`) for `.xlsx` register, test suite, and error log exports
- **Client Persistence**: Browser `localStorage` for edited policy documents, chat history, live test results, error log entries, and governance consultation requests

---

## Getting Started

### Prerequisites

- **Node.js** `>= 20` (tested on `v22.23.5`)
- A **Gemini API key** configured as `GEMINI_API_KEY`

### Environment Variables

Copy `.env.example` to `.env` (or configure secrets in your hosting environment):

```env
GEMINI_API_KEY="YOUR_GEMINI_API_KEY"
APP_URL="http://localhost:3000"
```

### Installation & Commands

```bash
# 1. Install dependencies
npm install

# 2. Start development server (Express + Vite middleware on port 3000)
npm run dev

# 3. Type-check TypeScript
npm run lint

# 4. Build production frontend bundle into dist/
npm run build

# 5. Run production server (serves dist/ + API routes)
NODE_ENV=production npm start
```

The server listens on `http://localhost:3000` (or `process.env.PORT` if set).

---

## API Endpoints (`server.ts`)

| Method | Path | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Returns server status and default indexed document count (`20`). |
| `POST` | `/api/ask` | Accepts `{ question, history?, documents? }` and returns a grounded JSON response (`answer`, `isUnknown`, `conflictDetected`, `conflicts`, `citedDocuments`, `followUpSuggestions`). |
| `POST` | `/api/run-test` | Accepts `{ testCase, documents? }`, queries the assistant, and asserts expected cited document IDs, conflict detection, and abstention flags. |

---

## Project Structure

```text
├── index.html                      # Entry HTML with Plus Jakarta Sans, DM Sans & JetBrains Mono fonts
├── metadata.json                   # AI Studio applet metadata & capabilities
├── package.json                    # Scripts and dependencies
├── server.ts                       # Express API server (/api/ask, /api/run-test, /api/health) + Vite/static serving
├── vite.config.ts                  # Vite + Tailwind v4 configuration
└── src/
    ├── App.tsx                     # Sticky 3-zone top navigation shell & localStorage state orchestration
    ├── index.css                   # Tailwind CSS v4 theme tokens & accessibility rules
    ├── main.tsx                    # React mount entry
    ├── components/
    │   ├── OverviewView.tsx        # Executive landing portal, KPI strip, department grid, UAT quotes & intake form
    │   ├── AssistantView.tsx       # Live grounded AI chat, citation cards, conflict diffs & edge-case probes
    │   ├── KnowledgeBaseView.tsx   # 20-document register table, department library & contradictions matrix
    │   ├── EvaluationView.tsx      # Pilot KPI table, 50-case live test runner & AI Error Log
    │   ├── DeliverablesView.tsx    # 8 project deliverables viewer & Botpress prompt copy block
    │   ├── DocumentDrawer.tsx      # Policy document viewer & live content/version editor
    │   └── LogErrorModal.tsx       # Modal form for logging AI evaluation errors
    ├── data/
    │   ├── knowledgeBase.ts        # 20 policy documents (DOC-01..20) & 5 conflicts (CONF-01..05)
    │   ├── testSuite.ts            # Pilot KPIs, 50 test cases (TC-01..50) & initial AI Error Log
    │   └── deliverables.ts         # 8 project deliverables & Botpress system instructions
    └── utils/
        └── excelExport.ts          # SheetJS (.xlsx) workbook exporters
```
