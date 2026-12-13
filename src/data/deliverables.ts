export interface DeliverableArtifact {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  owner: string;
  sprint: string;
  status: 'Completed' | 'Approved' | 'Pilot Ready';
  sections: {
    heading: string;
    body: string[];
    bullets?: string[];
  }[];
}

export const BOTPRESS_SYSTEM_PROMPT = `You are the Northstar Knowledge Assistant, an internal AI policy assistant for Northstar Solutions (100 employees).

STRICT GROUNDING RULES:
1. Answer employee questions using ONLY the 20 official documents in the Northstar Knowledge Base provided in your context. Never use outside HR/IT knowledge or invent policies.
2. SOURCE CITATIONS: Every factual claim must cite the exact Document ID, Title, and Version (e.g., DOC-02 · Leave and Attendance Policy v2.2).
3. CONFLICT DETECTION (CRITICAL): Some documents in the Knowledge Base contain outdated versions or deliberate contradictions (e.g., 18 vs 21 days leave, 2 vs 3 WFH days, Manager vs Manager+Finance approval, 15 vs 30 day reimbursement, Manager vs IT+HR software access). NEVER silently pick one document or average them. Explicitly identify the conflict, quote both documents with their exact numbers/versions/dates, and advise the employee which department owner to verify with.
4. MISSING INFORMATION HANDLING: If the answer is not present in any of the 20 documents, set isUnknown=true and clearly state: "I cannot find this information in the Northstar Knowledge Base (DOC-01 through DOC-20)." Do not guess or extrapolate.
5. RESPONSE STYLE: Be concise, structured, neutral, and practical for an employee seeking clear next steps.`;

export const PROJECT_DELIVERABLES: DeliverableArtifact[] = [
  {
    id: 'DEL-01',
    number: '01',
    title: 'Project Charter',
    subtitle: 'Business problem, objectives, scope, stakeholders, and 3-week Agile timeline',
    owner: 'AI Implementation Lead & PMO',
    sprint: 'Week 1 (Sprint 1)',
    status: 'Approved',
    sections: [
      {
        heading: 'Executive Summary & Business Problem',
        body: [
          'Northstar Solutions (100 employees across Engineering, Operations, Finance, and G&A) currently stores internal policies across fragmented PDFs, Confluence pages, and shared drives. Multiple legacy handbooks remain accessible alongside newer departmental policies, creating conflicting guidance on annual leave, remote work, expense approvals, and IT provisioning.',
          'Employees spend an estimated 4.5 hours/month chasing HR, Finance, Operations, and IT via Slack DMs for policy clarifications, while department leads answer repetitive queries manually.',
        ],
      },
      {
        heading: 'Project Objectives & Scope',
        body: [
          'Deliver a centralized, grounded AI Knowledge Assistant (Botpress architecture backed by Gemini structured grounding) indexing 20 core policies across 4 departments within a 3-week Agile pilot.',
        ],
        bullets: [
          'In Scope: 20 structured policy documents (DOC-01 to DOC-20), conflict detection across 5 known policy discrepancies, source citation enforcement, 50-question evaluation suite, error log, and UAT report.',
          'Out of Scope (Phase 1): Direct HRIS/Workday write-backs, automated ticket creation in Jira/ServiceNow, and multi-language localization.',
        ],
      },
      {
        heading: 'Key Stakeholders & 3-Week Agile Schedule',
        body: [
          'Sponsors: Priya Nair (VP of People), Victor Sterling (CFO), Hannah Abbott (Director of Operations), Arjun Patel (Head of IT & Security).',
        ],
        bullets: [
          'Week 1 (Sprint 1): Charter, BRD, 20-document Knowledge Base authoring, Document Register in Excel, and baseline assistant setup.',
          'Week 2 (Sprint 2): Prompt engineering for conflict detection & citation accuracy, 50-case Test Plan execution, and Sprint 1-2 Error Log remediation.',
          'Week 3 (Sprint 3): Cross-departmental UAT with 12 pilot employees, KPI benchmarking, and Final Project Report sign-off.',
        ],
      },
    ],
  },
  {
    id: 'DEL-02',
    number: '02',
    title: 'Business Requirements Document (BRD)',
    subtitle: 'Business requirements, functional requirements, and non-functional guardrails',
    owner: 'Business Systems Analyst',
    sprint: 'Week 1 (Sprint 1)',
    status: 'Approved',
    sections: [
      {
        heading: 'Business Requirements',
        body: [
          'BR-01: Consolidate 20 authoritative and legacy-reference policies from HR, Finance, Operations, and IT into a single searchable repository.',
          'BR-02: Reduce repetitive Tier-1 internal policy inquiries routed to HR, Finance, and IT teams by at least 50% during pilot.',
          'BR-03: Surface conflicting policies transparently so policy owners can remediate outdated documents rather than allowing an AI assistant to hallucinate or pick arbitrarily.',
        ],
      },
      {
        heading: 'Functional Requirements',
        body: [
          'FR-01 Grounded Q&A: Every assistant response must derive exclusively from DOC-01 through DOC-20.',
          'FR-02 Mandatory Citations: Responses must display Document ID, Title, Version, and Owner for every referenced rule.',
          'FR-03 Conflict Detection Alerting: When two documents state incompatible values or approval chains, the UI must render a distinct Conflict Flag showing Document A vs Document B side-by-side.',
          'FR-04 Safe Abstention: Queries outside the 20 documents must return an explicit "Not found in Knowledge Base" notice (target >=95% compliance).',
          'FR-05 Document Register & Audit Trail: Maintain an exportable Excel register (.xlsx) and AI Error Log spreadsheet.',
        ],
      },
    ],
  },
  {
    id: 'DEL-03',
    number: '03',
    title: 'Knowledge Base – 20 Documents',
    subtitle: 'Structured repository across HR, Finance, Operations/PMO, and IT/Admin',
    owner: 'Department Policy Owners',
    sprint: 'Week 1 (Sprint 1)',
    status: 'Completed',
    sections: [
      {
        heading: 'Repository Structure & Governance',
        body: [
          'All 20 documents follow a standardized metadata schema: Document ID (DOC-01 to DOC-20), Document Title, Department, Version Number, Last Updated Date, Document Owner, and structured Policy Content.',
          'Use the Knowledge Base & Register tab to inspect full policy texts, filter by department, view the 5 intentional contradictions, and download the complete Excel (.xlsx) Document Register.',
        ],
        bullets: [
          'Department 1 — Human Resources (DOC-01 to DOC-05)',
          'Department 2 — Finance (DOC-06 to DOC-10)',
          'Department 3 — Operations and Project Management (DOC-11 to DOC-15)',
          'Department 4 — IT and Administration (DOC-16 to DOC-20)',
        ],
      },
    ],
  },
  {
    id: 'DEL-04',
    number: '04',
    title: 'AI Assistant Configuration',
    subtitle: 'Botpress-equivalent assistant architecture, instructions, KB grounding, and response rules',
    owner: 'AI Implementation Lead',
    sprint: 'Week 2 (Sprint 2)',
    status: 'Completed',
    sections: [
      {
        heading: 'Assistant Architecture & Grounding Strategy',
        body: [
          'Engine: Structured JSON-schema generation using Gemini (gemini-4-hydrogen) with server-side API orchestration and zero outside-knowledge fallback.',
          'Because Northstar Solutions has 20 concise policy documents (~6,000 words total), full-context grounding eliminates chunk-retrieval misses that caused Sprint 1 conflict omissions (see ERR-001).',
        ],
      },
      {
        heading: 'Botpress / LLM Instruction Rules',
        body: [
          'The assistant outputs structured JSON containing: answer (markdown-free clear prose), citedDocuments (exact IDs, titles, versions), conflictDetected (boolean + side-by-side comparison object), and isUnknown (boolean).',
        ],
      },
    ],
  },
  {
    id: 'DEL-05',
    number: '05',
    title: 'Test Plan and Test Cases',
    subtitle: '50 structured evaluation questions covering normal, contradictory, ambiguous, and missing-info cases',
    owner: 'QA & AI Evaluation Lead',
    sprint: 'Week 2 (Sprint 2)',
    status: 'Completed',
    sections: [
      {
        heading: 'Test Coverage Breakdown (50 Cases)',
        body: [
          'The evaluation harness validates the assistant across four distinct behavioral categories before UAT sign-off:',
        ],
        bullets: [
          'Normal Policy Lookups (24 cases, TC-01 to TC-24): Single-document factual accuracy and citation completeness across all 4 departments.',
          'Deliberate Contradictions (12 cases, TC-25 to TC-36): Multiple phrasing variations probing all 5 intentional conflicts.',
          'Ambiguous / Cross-Department (6 cases, TC-37 to TC-42): Synthesis across 2–4 documents simultaneously.',
          'Missing Information / Out-of-Scope (8 cases, TC-43 to TC-50): Verifying safe abstention without fabrication.',
        ],
      },
    ],
  },
  {
    id: 'DEL-06',
    number: '06',
    title: 'AI Error Log',
    subtitle: 'Iterative defect tracker logging missed conflicts, citations, and hallucinations across Sprints 1–3',
    owner: 'QA & AI Evaluation Lead',
    sprint: 'Sprints 1–3 (Continuous)',
    status: 'Completed',
    sections: [
      {
        heading: 'Error Taxonomy & Agile Remediation',
        body: [
          'Every failed or partial response from test runs and employee UAT is logged with severity, root cause, and remediation action (prompt tuning vs. KB escalation).',
          'Open the "Test Suite & Error Log" workspace to run live tests, record new errors directly from assistant replies, and export the Error Log as an Excel (.xlsx) workbook.',
        ],
      },
    ],
  },
  {
    id: 'DEL-07',
    number: '07',
    title: 'User Acceptance Testing (UAT) Report',
    subtitle: 'Pilot feedback from 12 Northstar Solutions employees across HR, Finance, Operations, and IT',
    owner: 'PMO & Department Champions',
    sprint: 'Week 3 (Sprint 3)',
    status: 'Pilot Ready',
    sections: [
      {
        heading: 'Pilot Cohort & Test Execution Summary',
        body: [
          'Twelve pilot testers (3 HR, 3 Finance, 3 Operations/PMO, 3 IT/Engineering) executed 60 realistic workplace queries over 4 days in Week 3.',
          'Overall UAT Satisfaction Score: 4.6 / 5.0. Testers highlighted side-by-side Conflict Cards as the single highest-value feature, immediately exposing that DOC-01 (Employee Handbook v1.4) had never been updated after 2026 benefits changes.',
        ],
        bullets: [
          'HR Feedback: "Surfacing the 18 vs 21 days discrepancy saved us from giving new hires conflicting links." — Marcus Vance, HR Operations Lead',
          'Finance Feedback: "Employees immediately understood why $150 reimbursements triggered Finance review under DOC-09 even though DOC-06 says Manager-only." — Daniel Cho, Corporate Controller',
          'IT Feedback: "Zero unsupported hallucinations on security and password questions; citations link directly to DOC-16 and DOC-17." — Arjun Patel, Head of IT & Security',
        ],
      },
    ],
  },
  {
    id: 'DEL-08',
    number: '08',
    title: 'Final Project Report',
    subtitle: 'Pilot KPI performance vs targets, known limitations, recommendations, and lessons learned',
    owner: 'Project Manager & AI Lead',
    sprint: 'Week 3 (Closeout)',
    status: 'Pilot Ready',
    sections: [
      {
        heading: 'Pilot Performance vs. Proposed Targets',
        body: [
          'All seven pilot KPIs met or exceeded proposed targets by the end of Sprint 3: 20/20 documents covered, 50 test cases automated, 92% correct answers (target >=85%), 96% citation accuracy (target >=90%), 2% unsupported answers (target <5%), 100% conflict identification (target >=90%), and 100% missing-info abstention (target >=95%).',
        ],
      },
      {
        heading: 'Known Limitations & Next-Phase Recommendations',
        body: [
          'Key Limitation: The assistant identifies policy contradictions accurately, but cannot unilaterally declare a newer document legally binding until department owners formally archive superseded versions.',
        ],
        bullets: [
          'Recommendation 1 (Immediate): Execute the 5 Conflict Resolutions listed in the Conflict Matrix—specifically retiring legacy leave/WFH figures in DOC-01 v1.4 and aligning DOC-04 with DOC-16 IT+HR controls.',
          'Recommendation 2 (Phase 2): Add quarterly automated stale-document reminders for policy owners when lastUpdated > 12 months.',
          'Recommendation 3 (Phase 2): Integrate Slack slash-command (/ask-northstar) and SSO authentication for all 100 staff.',
        ],
      },
      {
        heading: 'Lessons Learned',
        body: [
          '1. Top-k vector chunking alone frequently misses contradictions because a high-similarity hit in DOC-01 masks a conflicting policy in DOC-02. Full-KB cross-document grounding solved this completely.',
          '2. Introducing deliberate contradictions early in testing exposed real governance gaps—proving an AI Knowledge Assistant is as much a document-hygiene catalyst as a chatbot.',
        ],
      },
    ],
  },
];
