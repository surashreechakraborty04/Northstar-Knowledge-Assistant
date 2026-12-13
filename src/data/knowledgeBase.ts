export type Department =
  | 'Human Resources'
  | 'Finance'
  | 'Operations and Project Management'
  | 'IT and Administration';

export interface PolicyDocument {
  id: string;
  title: string;
  department: Department;
  version: string;
  lastUpdated: string;
  owner: string;
  ownerRole: string;
  status: 'Current' | 'Outdated Reference' | 'Under Review';
  summary: string;
  content: string;
  conflictIds?: string[];
}

export interface PolicyConflict {
  id: string;
  topic: string;
  severity: 'High' | 'Medium';
  docAId: string;
  docAClaim: string;
  docBId: string;
  docBClaim: string;
  recommendedResolution: string;
}

export const DEPARTMENTS: Department[] = [
  'Human Resources',
  'Finance',
  'Operations and Project Management',
  'IT and Administration',
];

export const POLICY_CONFLICTS: PolicyConflict[] = [
  {
    id: 'CONF-01',
    topic: 'Annual Leave Entitlement',
    severity: 'High',
    docAId: 'DOC-01',
    docAClaim: '18 days of paid annual leave per calendar year (1.5 days/month).',
    docBId: 'DOC-02',
    docBClaim: '21 days of paid annual leave per calendar year (1.75 days/month).',
    recommendedResolution:
      'Update DOC-01 (Employee Handbook v1.4) to align with DOC-02 (Leave and Attendance Policy v2.2) confirming 21 days.',
  },
  {
    id: 'CONF-02',
    topic: 'Work-from-Home Allowance',
    severity: 'High',
    docAId: 'DOC-01',
    docAClaim: 'Up to 2 days per week working from home.',
    docBId: 'DOC-03',
    docBClaim: 'Up to 3 days per week working from home.',
    recommendedResolution:
      'Retire the legacy 2-day cap in DOC-01 v1.4 and point employees solely to DOC-03 v2.0 (3 days/week).',
  },
  {
    id: 'CONF-03',
    topic: 'Expense Claim Approval Authority',
    severity: 'High',
    docAId: 'DOC-06',
    docAClaim: 'Manager approval only for standard expenses up to $1,500.',
    docBId: 'DOC-09',
    docBClaim: 'Manager + Finance dual approval required for any reimbursement over $100.',
    recommendedResolution:
      'Harmonize approval thresholds between DOC-06 (Finance Controller) and DOC-09 (CFO) and publish a unified approval matrix.',
  },
  {
    id: 'CONF-04',
    topic: 'Reimbursement Payout Timeline',
    severity: 'Medium',
    docAId: 'DOC-06',
    docAClaim: 'Paid via direct deposit within 15 calendar days of approval.',
    docBId: 'DOC-08',
    docBClaim: 'Batched into monthly payroll and paid within 30 days of approval.',
    recommendedResolution:
      'Clarify whether off-cycle 15-day payouts are deprecated in favor of the 30-day monthly payroll batching in DOC-08 v2.4.',
  },
  {
    id: 'CONF-05',
    topic: 'Company Software & IT Access Approval',
    severity: 'High',
    docAId: 'DOC-04',
    docAClaim: 'Line Manager approval via IT Service Desk ticket.',
    docBId: 'DOC-16',
    docBClaim: 'IT Security + HR joint approval required for all software access requests.',
    recommendedResolution:
      'Revise DOC-04 (Onboarding Procedure v1.3) to include mandatory IT + HR sign-off workflow required by DOC-16 v2.5.',
  },
];

export const KNOWLEDGE_BASE_DOCUMENTS: PolicyDocument[] = [
  // Department 1: Human Resources (DOC-01 to DOC-05)
  {
    id: 'DOC-01',
    title: 'Employee Handbook',
    department: 'Human Resources',
    version: 'v1.4',
    lastUpdated: '2025-03-10',
    owner: 'Priya Nair',
    ownerRole: 'VP of People',
    status: 'Outdated Reference',
    conflictIds: ['CONF-01', 'CONF-02'],
    summary:
      'Foundational guide covering Northstar Solutions mission, core working hours, legacy leave and hybrid work summaries, and workplace standards.',
    content: `NORTHSTAR SOLUTIONS — EMPLOYEE HANDBOOK (DOC-01, v1.4)
Last Updated: 2025-03-10 | Owner: Priya Nair, VP of People | Headcount Scope: 100 Full-Time & Part-Time Staff

1. Welcome & Company Overview
Northstar Solutions is a 100-person B2B operations and technology consultancy headquartered in Austin, Texas. Standard core collaboration hours are 9:30 AM to 4:00 PM local time, Monday through Friday, with a standard 40-hour workweek.

2. Employment Classification & Benefits Summary
Full-time employees are eligible for health, dental, and vision insurance starting on the first day of the month following their start date, plus a 4% 401(k) employer match after 90 days of service.

3. Annual Leave Overview
Under Northstar Solutions' standard benefits baseline, full-time employees receive 18 days of paid annual leave per calendar year, accrued monthly at 1.5 days per completed month. Employees may carry over up to 5 unused days into Q1 of the following year.

4. Hybrid Work Overview
Northstar Solutions supports flexible hybrid arrangements following completion of the 90-day probationary period. Eligible employees are permitted to work from home up to 2 days per week with prior agreement from their direct manager.

5. Workplace Respect & Grievance Channels
Harassment, discrimination, or retaliation of any kind is strictly prohibited. Concerns may be reported directly to HR Operations or anonymously via the Ethics Intake Portal.`,
  },
  {
    id: 'DOC-02',
    title: 'Leave and Attendance Policy',
    department: 'Human Resources',
    version: 'v2.2',
    lastUpdated: '2026-08-15',
    owner: 'Marcus Vance',
    ownerRole: 'HR Operations Lead',
    status: 'Current',
    conflictIds: ['CONF-01'],
    summary:
      'Detailed PTO, annual leave entitlement (21 days), sick leave, parental leave, bereavement, and attendance reporting rules.',
    content: `NORTHSTAR SOLUTIONS — LEAVE AND ATTENDANCE POLICY (DOC-02, v2.2)
Last Updated: 2026-08-15 | Owner: Marcus Vance, HR Operations Lead

1. Paid Annual Leave Entitlement
Effective with the 2026 benefits refresh, all full-time employees receive 21 days of paid annual leave per calendar year, accrued at 1.75 days per month. Part-time employees accrue leave on a pro-rata basis. Leave requests of 3 or more consecutive days must be submitted in the HRIS at least 10 business days in advance.

2. Sick & Wellness Leave
Employees receive 10 paid sick days per year (non-accruing, granted January 1). A medical certificate is required for absences exceeding 3 consecutive working days.

3. Parental & Family Leave
Primary caregivers receive 14 weeks of 100% paid parental leave; secondary caregivers receive 6 weeks of 100% paid parental leave within 12 months of birth or adoption.

4. Public Holidays & Bereavement
Northstar observes 11 company-wide paid holidays annually. Employees are granted up to 5 days of paid bereavement leave for immediate family members.

5. Unscheduled Absence Notification
Employees must notify their direct manager and update their Slack status before 9:00 AM on any unscheduled absence day. Three consecutive unnotified absences constitute job abandonment.`,
  },
  {
    id: 'DOC-03',
    title: 'Work-from-Home Policy',
    department: 'Human Resources',
    version: 'v2.0',
    lastUpdated: '2026-07-01',
    owner: 'Priya Nair',
    ownerRole: 'VP of People',
    status: 'Current',
    conflictIds: ['CONF-02'],
    summary:
      'Updated hybrid work eligibility, 3 days/week remote allowance, home-office ergonomics, and core availability rules.',
    content: `NORTHSTAR SOLUTIONS — WORK-FROM-HOME POLICY (DOC-03, v2.0)
Last Updated: 2026-07-01 | Owner: Priya Nair, VP of People

1. Hybrid Schedule Allowance
Under the updated 2026 Hybrid Operating Model, eligible employees may work from home up to 3 days per week. Tuesdays and Wednesdays are designated anchor in-office collaboration days for all Austin-based staff unless an exception is approved by a Department Head.

2. Eligibility & Workspace Standards
Employees must maintain a quiet, ergonomic workspace with reliable broadband internet (minimum 50 Mbps download / 10 Mbps upload) and must remain reachable on Slack and Google Meet during core hours (9:30 AM – 4:00 PM).

3. Home Office Stipend
Upon passing probation, employees may claim a one-time $500 home-office ergonomic stipend for desk, chair, or external monitor accessories, subject to Finance reimbursement documentation.

4. Working from Out-of-State or Abroad
Temporary remote work outside the employee's primary tax jurisdiction requires written HR and Legal approval at least 21 days prior to travel and is capped at 15 business days per calendar year.`,
  },
  {
    id: 'DOC-04',
    title: 'Employee Onboarding Procedure',
    department: 'Human Resources',
    version: 'v1.3',
    lastUpdated: '2025-11-20',
    owner: 'Elena Rostova',
    ownerRole: 'Talent & Onboarding Manager',
    status: 'Under Review',
    conflictIds: ['CONF-05'],
    summary:
      'Step-by-step pre-boarding, Day 1 orientation, buddy assignment, software access requests, and 30/60/90-day checkpoints.',
    content: `NORTHSTAR SOLUTIONS — EMPLOYEE ONBOARDING PROCEDURE (DOC-04, v1.3)
Last Updated: 2025-11-20 | Owner: Elena Rostova, Talent & Onboarding Manager

1. Pre-Boarding (T-10 to T-1 Business Days)
Once an offer letter is signed, Talent Operations triggers the onboarding checklist: background verification, tax & payroll forms, and corporate email provisioning. Hiring managers must assign a peer Onboarding Buddy at least 5 days before the start date.

2. Software & Tool Access Provisioning
To request access to company software (CRM, Jira, Figma, analytics dashboards, or finance tools), the hiring manager or employee submits an IT Service Desk ticket. Standard and departmental software access requires Line Manager approval directly in the ticket before IT configures the account.

3. Week 1 Orientation Schedule
- Day 1: HR Welcome & Handbook Review (10:00 AM), IT Laptop & MFA Setup (1:30 PM).
- Day 2–3: Department Overview, Product Architecture Walkthrough, and Security Awareness Training.
- Day 5: First-week check-in with Hiring Manager and Onboarding Buddy.

4. 30 / 60 / 90-Day Milestones
New hires complete a formal 30-day pulse check with HR, a 60-day role calibration with their manager, and a 90-day probation sign-off review.`,
  },
  {
    id: 'DOC-05',
    title: 'Code of Conduct',
    department: 'Human Resources',
    version: 'v3.0',
    lastUpdated: '2026-01-15',
    owner: 'Priya Nair',
    ownerRole: 'VP of People',
    status: 'Current',
    summary:
      'Ethical standards, conflicts of interest, anti-bribery, confidentiality, gift limits, and disciplinary escalation.',
    content: `NORTHSTAR SOLUTIONS — CODE OF CONDUCT (DOC-05, v3.0)
Last Updated: 2026-01-15 | Owner: Priya Nair, VP of People

1. Purpose & Scope
This Code of Conduct applies to all 100 employees, officers, contractors, and interns of Northstar Solutions across all offices and remote environments.

2. Conflicts of Interest & Outside Employment
Employees must disclose any financial interest in a competitor, customer, or vendor, as well as any outside employment or board advisory role, to HR and Legal within 10 business days via the Annual Disclosure Form.

3. Gifts & Hospitality
Employees may not accept gifts, meals, or entertainment from vendors or clients valued above $75 USD per occurrence (or $150 aggregate per year from a single entity). Cash or cash equivalents are strictly prohibited.

4. Confidentiality & Insider Information
Non-public client data, pricing models, source code, and strategic plans remain confidential during and after employment.

5. Reporting & Non-Retaliation
Violations can be reported to VP of People, Legal Counsel, or the anonymous Whistleblower Hotline. Northstar enforces zero tolerance for retaliation against good-faith reporters.`,
  },

  // Department 2: Finance (DOC-06 to DOC-10)
  {
    id: 'DOC-06',
    title: 'Expense Reimbursement Policy',
    department: 'Finance',
    version: 'v1.8',
    lastUpdated: '2025-09-05',
    owner: 'Daniel Cho',
    ownerRole: 'Corporate Controller',
    status: 'Outdated Reference',
    conflictIds: ['CONF-03', 'CONF-04'],
    summary:
      'Rules for submitting out-of-pocket business expenses, itemized receipt rules, manager approval, and 15-day payout SLA.',
    content: `NORTHSTAR SOLUTIONS — EXPENSE REIMBURSEMENT POLICY (DOC-06, v1.8)
Last Updated: 2025-09-05 | Owner: Daniel Cho, Corporate Controller

1. Eligible Business Expenses
Employees may claim reimbursement for pre-approved client meals, business travel incidentals, conference fees, and emergency office supplies incurred while performing company duties. Personal entertainment, alcohol outside client dinners, and traffic fines are non-reimbursable.

2. Submission & Receipt Requirements
Claims must be submitted in the Expensify portal within 30 days of the transaction date. Itemized receipts are mandatory for any single expense exceeding $25 USD.

3. Approval Workflow
Standard employee expense claims up to $1,500 require Direct Manager approval only inside the expense portal. Expenses above $1,500 require Department Head sign-off.

4. Reimbursement Timeline
Once an expense report receives final approval, Finance processes payment via direct deposit to the employee's bank account on file within 15 calendar days.`,
  },
  {
    id: 'DOC-07',
    title: 'Travel and Accommodation Policy',
    department: 'Finance',
    version: 'v2.1',
    lastUpdated: '2026-05-12',
    owner: 'Rachel Kim',
    ownerRole: 'Finance Operations Manager',
    status: 'Current',
    summary:
      'Flight booking classes, hotel nightly caps, per-diem meal allowances, and pre-trip authorization requirements.',
    content: `NORTHSTAR SOLUTIONS — TRAVEL AND ACCOMMODATION POLICY (DOC-07, v2.1)
Last Updated: 2026-05-12 | Owner: Rachel Kim, Finance Operations Manager

1. Pre-Trip Authorization
All domestic business travel exceeding $600 total estimated cost and all international travel must be approved in Navan (corporate travel portal) at least 14 days prior to departure.

2. Air & Rail Travel
Employees must book Economy / Standard class for flights under 6 hours. Premium Economy may be approved by a VP for single-leg international flights exceeding 8 hours. Rail travel is preferred for trips under 300 miles.

3. Hotel Accommodation Caps
Standard hotel nightly rate caps (excluding taxes) are $220/night in Tier-2 cities and $310/night in Tier-1 metro areas (New York, San Francisco, London, Chicago).

4. Daily Meal Per Diem
Employees receive a meal allowance of up to $75/day on travel days (breakfast $15, lunch $25, dinner $35). Receipts must still be attached for audit compliance.`,
  },
  {
    id: 'DOC-08',
    title: 'Salary and Payroll Guidelines',
    department: 'Finance',
    version: 'v2.4',
    lastUpdated: '2026-09-01',
    owner: 'Daniel Cho',
    ownerRole: 'Corporate Controller',
    status: 'Current',
    conflictIds: ['CONF-04'],
    summary:
      'Pay cycles, direct deposit cutoff dates, overtime rules for non-exempt staff, bonus payouts, and 30-day reimbursement batching.',
    content: `NORTHSTAR SOLUTIONS — SALARY AND PAYROLL GUIDELINES (DOC-08, v2.4)
Last Updated: 2026-09-01 | Owner: Daniel Cho, Corporate Controller

1. Pay Schedule
Salaried (exempt) employees are paid semi-monthly on the 15th and last business day of each month. Hourly (non-exempt) employees are paid bi-weekly on alternating Fridays.

2. Payroll Cutoff & Direct Deposit Changes
Bank account or tax withholding updates in Gusto/Workday must be finalized at least 5 business days before the pay date to take effect in that cycle.

3. Expense Reimbursement Disbursement
Effective Q3 2026, to streamline treasury operations, all approved employee expense reimbursements are consolidated into the monthly payroll run and disbursed within 30 days of final approval.

4. Overtime & Shift Differentials
Non-exempt employees receive 1.5x base hourly rate for hours worked beyond 40 hours per week, provided overtime was pre-approved in writing by their manager.

5. Annual Bonus Cycle
Performance-linked annual bonuses are calculated post-fiscal close and paid out on March 15 each year to active employees in good standing.`,
  },
  {
    id: 'DOC-09',
    title: 'Purchase Approval Process',
    department: 'Finance',
    version: 'v2.0',
    lastUpdated: '2026-06-18',
    owner: 'Victor Sterling',
    ownerRole: 'Chief Financial Officer',
    status: 'Current',
    conflictIds: ['CONF-03'],
    summary:
      'Spend authorization tiers, dual Manager + Finance sign-off for claims over $100, PO requirements, and executive thresholds.',
    content: `NORTHSTAR SOLUTIONS — PURCHASE APPROVAL PROCESS (DOC-09, v2.0)
Last Updated: 2026-06-18 | Owner: Victor Sterling, CFO

1. Purpose
This policy establishes mandatory financial controls for all company purchases, SaaS subscriptions, and employee expense reimbursements.

2. Mandatory Approval Matrix
- $0 – $100 (low-value incidental): Direct Manager approval.
- $101 – $2,500 (including employee expense claims and reimbursements): Requires BOTH Direct Manager approval AND Finance team approval prior to payment or card settlement.
- $2,501 – $15,000: Department Head + Finance Controller approval + formal Purchase Order (PO).
- Over $15,000: CFO + CEO executive sign-off and Legal contract review.

3. Splitting Purchases Prohibited
Breaking a single purchase or reimbursement into multiple sub-$100 transactions to bypass Finance review is a serious policy violation subject to disciplinary action.

4. Retroactive Purchase Orders
Invoices submitted without a pre-approved PO where required will be delayed for audit review and escalated to the Department Head.`,
  },
  {
    id: 'DOC-10',
    title: 'Budget Management Guidelines',
    department: 'Finance',
    version: 'v1.5',
    lastUpdated: '2026-02-28',
    owner: 'Victor Sterling',
    ownerRole: 'Chief Financial Officer',
    status: 'Current',
    summary:
      'Annual department budget planning, quarterly variance reviews, +/-10% variance threshold, and headcount freeze rules.',
    content: `NORTHSTAR SOLUTIONS — BUDGET MANAGEMENT GUIDELINES (DOC-10, v1.5)
Last Updated: 2026-02-28 | Owner: Victor Sterling, CFO

1. Fiscal Calendar & Annual Planning
Northstar Solutions operates on a January 1 – December 31 fiscal year. Department Heads submit zero-based annual budget proposals by October 15 for Board approval in November.

2. Monthly Variance Monitoring
Finance distributes budget-vs-actual reports on the 5th business day of each month. Any department exceeding budgeted spend by more than 10% or $5,000 in a quarter must submit a written Variance Remediation Plan within 5 business days.

3. Budget Reallocation
Unused discretionary funds (travel, training) may be reallocated within the same cost center with Finance Controller sign-off, but cannot be converted into permanent headcount without CFO approval.

4. Unbudgeted Initiatives
Any new mid-year initiative exceeding $10,000 requires an ROI Business Case presented at the monthly Finance Steering Committee.`,
  },

  // Department 3: Operations and Project Management (DOC-11 to DOC-15)
  {
    id: 'DOC-11',
    title: 'Project Management SOP',
    department: 'Operations and Project Management',
    version: 'v2.3',
    lastUpdated: '2026-04-10',
    owner: 'Hannah Abbott',
    ownerRole: 'Director of Operations',
    status: 'Current',
    summary:
      'Standard Agile/hybrid delivery lifecycle, project charter requirements, weekly status cadence, and sprint retrospectives.',
    content: `NORTHSTAR SOLUTIONS — PROJECT MANAGEMENT SOP (DOC-11, v2.3)
Last Updated: 2026-04-10 | Owner: Hannah Abbott, Director of Operations

1. Project Intake & Chartering
Every client or internal initiative requiring more than 40 hours of cross-functional effort must have a signed Project Charter defining scope, RACI matrix, milestones, and success KPIs before kickoff.

2. Agile & Iterative Cadence
Northstar delivery teams operate in 1-week or 2-week sprint cycles tracked in Jira. Teams hold daily 15-minute standups, sprint planning at cycle start, and a formal retrospective at sprint close.

3. Status Reporting (RAG)
Project Managers publish a weekly Red/Amber/Green (RAG) status update every Friday by 2:00 PM in the PMO workspace, highlighting completed deliverables, active blockers, and budget burn.

4. Change Requests
Any scope addition impacting timeline by >3 days or budget by >5% requires a formal Change Request signed by the Project Sponsor.`,
  },
  {
    id: 'DOC-12',
    title: 'Project Deadline and Escalation Policy',
    department: 'Operations and Project Management',
    version: 'v1.9',
    lastUpdated: '2026-06-02',
    owner: 'Liam O\'Connor',
    ownerRole: 'PMO Lead',
    status: 'Current',
    summary:
      'What happens when a project deadline is at risk or missed: 48-hour early warning, Severity-1 escalation ladder, and post-mortem.',
    content: `NORTHSTAR SOLUTIONS — PROJECT DEADLINE AND ESCALATION POLICY (DOC-12, v1.9)
Last Updated: 2026-06-02 | Owner: Liam O'Connor, PMO Lead

1. Early Warning Rule (48-Hour Notice)
If an owner identifies risk of missing a committed milestone or project deadline, they must flag the task as "At Risk" in Jira and notify the Project Manager at least 48 hours prior to the due date.

2. Missed Deadline Escalation Procedure
When a deadline is missed without prior approved extension:
- Tier 1 (0–24 hours overdue): Project Manager logs a Schedule Slippage Ticket, conducts an immediate root-cause triage with the assignee, and sets a recovery ETA.
- Tier 2 (24–72 hours overdue or client-impacting): Escalated to the Department Head and PMO Lead; status moves to RED in weekly reporting and daily recovery check-ins are mandated.
- Tier 3 (>72 hours overdue on Tier-1 client deliverables): Escalated to Director of Operations and Executive Sponsor; a formal client communication plan is issued within 12 hours.

3. Blameless Post-Mortem & Accountability
Any missed external milestone requires a written 1-page Post-Mortem within 5 business days of delivery. Repeated uncommunicated deadline misses (3 or more in a quarter) are documented in the employee's performance record under DOC-15.`,
  },
  {
    id: 'DOC-13',
    title: 'Vendor Management Procedure',
    department: 'Operations and Project Management',
    version: 'v1.6',
    lastUpdated: '2025-12-14',
    owner: 'Hannah Abbott',
    ownerRole: 'Director of Operations',
    status: 'Current',
    summary:
      'Vendor onboarding, security & compliance questionnaires, SLA tracking, and annual vendor performance scorecards.',
    content: `NORTHSTAR SOLUTIONS — VENDOR MANAGEMENT PROCEDURE (DOC-13, v1.6)
Last Updated: 2025-12-14 | Owner: Hannah Abbott, Director of Operations

1. Vendor Tiering
All external suppliers are classified into Tier 1 (mission-critical or handling customer/PII data), Tier 2 (operational SaaS/services >$10k/year), or Tier 3 (ad-hoc low-risk vendors).

2. Onboarding & Due Diligence
Before signing an MSA, Tier 1 and Tier 2 vendors must complete the Vendor Security Questionnaire (SOC 2 Type II or ISO 27001 evidence), W-9/tax registration, and Conflict-of-Interest screening.

3. SLA Monitoring & Quarterly Business Reviews
Tier 1 vendors undergo formal Quarterly Business Reviews (QBRs) measuring uptime, ticket response SLA, and invoice accuracy.

4. Offboarding & Termination
Upon contract non-renewal, the Vendor Owner must notify IT within 5 business days to revoke API keys, SSO integrations, and data access, and obtain written confirmation of data deletion.`,
  },
  {
    id: 'DOC-14',
    title: 'Procurement Process',
    department: 'Operations and Project Management',
    version: 'v2.1',
    lastUpdated: '2026-08-03',
    owner: 'Sofia Alvarez',
    ownerRole: 'Procurement Lead',
    status: 'Current',
    summary:
      'Competitive bidding rules (3 quotes over $5,000), RFP workflows, contract redlines, and PO issuance.',
    content: `NORTHSTAR SOLUTIONS — PROCUREMENT PROCESS (DOC-14, v2.1)
Last Updated: 2026-08-03 | Owner: Sofia Alvarez, Procurement Lead

1. Intake & Competitive Bidding Thresholds
- Under $5,000: Single vendor quote acceptable if aligned with approved budget.
- $5,000 – $25,000: Minimum of 3 written competitive quotes required unless a Sole-Source Justification Form is approved by Finance and Procurement.
- Above $25,000: Formal RFP managed by Procurement with Legal and IT Security participation.

2. Contract & Legal Review
All non-standard vendor terms and conditions must be submitted to Legal via the Contract Intake Queue at least 10 business days before target signature.

3. Three-Way Invoice Matching
Accounts Payable releases vendor payment only after matching (1) approved Purchase Order, (2) signed receipt/delivery confirmation from the project owner, and (3) vendor invoice.`,
  },
  {
    id: 'DOC-15',
    title: 'Performance Review Guidelines',
    department: 'Operations and Project Management',
    version: 'v2.0',
    lastUpdated: '2026-03-22',
    owner: 'Priya Nair',
    ownerRole: 'VP of People & Ops',
    status: 'Current',
    summary:
      'Semi-annual review cycles, 360-degree peer feedback, 5-point rating rubric, calibration, and Performance Improvement Plans.',
    content: `NORTHSTAR SOLUTIONS — PERFORMANCE REVIEW GUIDELINES (DOC-15, v2.0)
Last Updated: 2026-03-22 | Owner: Priya Nair, VP of People & Ops

1. Review Cadence
Northstar conducts formal performance evaluations twice yearly: Mid-Year Check-in (July) and Annual Comprehensive Review (January).

2. Evaluation Components
Annual reviews consist of (a) Self-Assessment, (b) 2–3 Peer Feedback nominations, (c) Manager Evaluation against OKRs and Core Values, and (d) Cross-Department Calibration.

3. 5-Point Rating Scale
1 = Needs Immediate Improvement | 2 = Developing / Inconsistent | 3 = Meets Expectations | 4 = Exceeds Expectations | 5 = Exceptional Impact.

4. Performance Improvement Plans (PIP)
Employees rated 1 (or two consecutive 2 ratings) are placed on a structured 60-day Performance Improvement Plan co-designed by the Manager and HR Operations with bi-weekly milestone check-ins.`,
  },

  // Department 4: IT and Administration (DOC-16 to DOC-20)
  {
    id: 'DOC-16',
    title: 'IT Access Management Policy',
    department: 'IT and Administration',
    version: 'v2.5',
    lastUpdated: '2026-09-10',
    owner: 'Arjun Patel',
    ownerRole: 'Head of IT & Security',
    status: 'Current',
    conflictIds: ['CONF-05'],
    summary:
      'Least-privilege provisioning, dual IT + HR approval for software access, quarterly access audits, and offboarding revocation.',
    content: `NORTHSTAR SOLUTIONS — IT ACCESS MANAGEMENT POLICY (DOC-16, v2.5)
Last Updated: 2026-09-10 | Owner: Arjun Patel, Head of IT & Security

1. Principle of Least Privilege
Employees are granted access only to systems, repositories, and customer environments strictly required for their documented job function.

2. Software & System Access Approval Workflow
All requests for company software, SaaS licenses, production environments, or internal admin portals must be submitted via the IT Access Portal and require BOTH IT Security approval AND HR verification approval before provisioning. Manager endorsement alone does not authorize system provisioning under SOC 2 controls.

3. Elevated & Admin Privileges
Production database or cloud root access is restricted to named SRE/Security engineers via time-bound Just-In-Time (JIT) elevation (max 4 hours).

4. Quarterly Access Reviews & Offboarding
Department Heads certify user access lists every quarter. Upon employee termination, HR triggers automated SSO revocation within 1 hour of separation notice.`,
  },
  {
    id: 'DOC-17',
    title: 'Password and Security Guidelines',
    department: 'IT and Administration',
    version: 'v3.1',
    lastUpdated: '2026-10-01',
    owner: 'Arjun Patel',
    ownerRole: 'Head of IT & Security',
    status: 'Current',
    summary:
      'Minimum 14-character passphrases, mandatory hardware/app MFA, 1Password enterprise usage, and phishing reporting.',
    content: `NORTHSTAR SOLUTIONS — PASSWORD AND SECURITY GUIDELINES (DOC-17, v3.1)
Last Updated: 2026-10-01 | Owner: Arjun Patel, Head of IT & Security

1. Password Complexity & Manager Usage
All non-SSO accounts must use unique, randomly generated passwords of at least 14 characters stored exclusively in the company-issued 1Password vault. Reusing work passwords on personal websites is prohibited.

2. Multi-Factor Authentication (MFA)
Hardware security keys (YubiKey) or authenticator apps (Okta Verify) are mandatory for Google Workspace, Slack, GitHub, AWS, and HR/Finance portals. SMS-based 2FA is disabled for all corporate accounts.

3. Endpoint Locking & Clean Desk
Workstations must auto-lock after 5 minutes of inactivity. Employees must lock screens (Win+L / Ctrl+Cmd+Q) whenever stepping away from their desk.

4. Phishing & Incident Reporting
Suspected phishing emails or lost devices must be reported to security@northstar-internal.example or via the Slack #security-alerts channel within 30 minutes of discovery.`,
  },
  {
    id: 'DOC-18',
    title: 'Hardware Request Procedure',
    department: 'IT and Administration',
    version: 'v1.7',
    lastUpdated: '2026-04-25',
    owner: 'Nadia Brooks',
    ownerRole: 'IT Support Manager',
    status: 'Current',
    summary:
      'Standard laptop tiers, 3-year refresh cycle, peripheral requests, damaged hardware replacement, and return-on-exit.',
    content: `NORTHSTAR SOLUTIONS — HARDWARE REQUEST PROCEDURE (DOC-18, v1.7)
Last Updated: 2026-04-25 | Owner: Nadia Brooks, IT Support Manager

1. Standard Hardware Packages
- Corporate / Operations / Sales: 14" MacBook Air (M3, 16GB RAM) or Dell Latitude equivalent.
- Engineering / Data / Design: 16" MacBook Pro (32GB+ RAM) approved by Engineering VP.

2. Submitting a Request
New or replacement hardware requests are logged in the IT Service Portal. Standard lead time for stocked hardware is 3 business days; custom-configured machines require 10 business days.

3. Refresh Cycle & Repairs
Company laptops follow a 36-month refresh cycle. Accidental damage must be reported to IT Support within 24 hours; employees must not use unauthorized third-party repair shops due to disk-encryption and warranty policies.

4. Asset Return
All company-owned laptops, monitors, YubiKeys, and badges must be returned via prepaid courier or in person on the employee's final day.`,
  },
  {
    id: 'DOC-19',
    title: 'Data Protection Policy',
    department: 'IT and Administration',
    version: 'v2.2',
    lastUpdated: '2026-07-19',
    owner: 'Arjun Patel',
    ownerRole: 'Head of IT & Security',
    status: 'Current',
    summary:
      'Data classification tiers (Public, Internal, Confidential, Restricted PII), encryption standards, AI tool data rules, and breach notification.',
    content: `NORTHSTAR SOLUTIONS — DATA PROTECTION POLICY (DOC-19, v2.2)
Last Updated: 2026-07-19 | Owner: Arjun Patel, Head of IT & Security

1. Data Classification
- Public: Approved marketing material and published job postings.
- Internal: Operational SOPs, internal memos, org charts.
- Confidential: Client contracts, financial forecasts, proprietary product roadmaps.
- Restricted / PII: Employee SSNs, payroll records, customer personal data, credentials.

2. Encryption & Storage Rules
All laptops must run full-disk encryption (FileVault / BitLocker). Restricted data may never be stored on unapproved personal USB drives, personal cloud storage, or unencrypted local spreadsheets.

3. Public AI Tool Restrictions
Employees must NEVER paste Restricted PII, client source data, or Confidential financials into unapproved public consumer AI chatbots. Only enterprise-approved tools with zero-data-retention agreements may process Internal or Confidential text.

4. Data Breach Response
Any confirmed or suspected exposure of Restricted data must be escalated to the Data Protection Officer within 1 hour to meet GDPR/CCPA 72-hour regulatory notification windows.`,
  },
  {
    id: 'DOC-20',
    title: 'Business Continuity Guidelines',
    department: 'IT and Administration',
    version: 'v1.4',
    lastUpdated: '2026-01-30',
    owner: 'Hannah Abbott',
    ownerRole: 'Director of Operations',
    status: 'Current',
    summary:
      'Disaster recovery objectives (RTO 4h, RPO 1h), emergency communications tree, office closure protocol, and annual tabletop drills.',
    content: `NORTHSTAR SOLUTIONS — BUSINESS CONTINUITY GUIDELINES (DOC-20, v1.4)
Last Updated: 2026-01-30 | Owner: Hannah Abbott, Director of Operations

1. Recovery Objectives
Critical client-facing services and core identity systems (Okta, Google Workspace) carry a Recovery Time Objective (RTO) of 4 hours and a Recovery Point Objective (RPO) of 1 hour via multi-region automated backups.

2. Emergency Communication Protocol
In the event of severe weather, power outage, or cyber incident, the Crisis Response Team activates the SMS/Email Emergency Tree and posts updates on the status portal every 60 minutes.

3. Facility Closure & Remote Pivot
If the Austin HQ is inaccessible, all 100 employees transition immediately to remote continuity mode under DOC-03 communication norms until facilities are cleared safe.

4. Annual Continuity Drills
IT and Operations conduct two tabletop disaster recovery simulations per year (April and October) and publish remediation action items within 10 business days.`,
  },
];
