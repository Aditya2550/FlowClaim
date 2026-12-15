export const NAV_LINKS = [
  { id: "showcase", label: "Showcase", href: "#hero-showcase" },
  { id: "features", label: "Features", href: "#features" },
  { id: "roles", label: "Workspaces", href: "#roles" },
  { id: "how-it-works", label: "Workflow", href: "#how-it-works" },
  // { id: "pricing", label: "Pricing", href: "#pricing" }, // Re-enable when pricing launches
  { id: "faq", label: "FAQ", href: "#faq" },
];

export const HERO_METRICS = [
  { value: "< 2 sec", label: "AI Receipt OCR Extraction" },
  { value: "5 Tiers", label: "Granular RBAC Isolation" },
  { value: "Multi-FX", label: "Live USD / INR / EUR Rates" },
  { value: "100%", label: "Immutable Audit Trail" },
];

export const ROLE_WORKSPACES = [
  {
    id: "analytics",
    label: "Analytics View",
    heading: "Spend Velocity & Turnaround Visual Analytics",
    description:
      "Track departmental burn rates, approval bottlenecks, and monthly reimbursement velocity from a single executive command center.",
    bullets: [
      "Real-time spend breakdown by category and department",
      "Average approval turnaround time and risk trend tracking",
      "One-click filtered CSV audit exports for accounting teams",
    ],
    img: "/assets/screenshots/analytics-overview.png",
    alt: "FlowClaim Spend Analytics Overview",
  },
  {
    id: "employee",
    label: "Employee View",
    heading: "Employee Receipt Upload & Claim Verification",
    description:
      "Employees snap or upload a receipt and submit a compliant claim in seconds, with live status tracking from submission to payout.",
    bullets: [
      "Drag-and-drop image or multi-page PDF receipt scanning",
      "Auto-filled merchant, date, GST split, and FX conversion",
      "Instant push notifications as each approver reviews the claim",
    ],
    img: "/assets/screenshots/ocr-receipt-scanner.png",
    alt: "FlowClaim Employee Receipt OCR Scanner",
  },
  {
    id: "manager",
    label: "Manager View",
    heading: "Manager Queue & Side-by-Side Verification",
    description:
      "Review direct-report claims with the original receipt, extracted totals, and policy thresholds side by side—approve or reject in one click.",
    bullets: [
      "Scoped queue showing only assigned direct-report claims",
      "Inline receipt preview with AI-extracted line-item verification",
      "Mandatory rejection remarks logged directly to the audit trail",
    ],
    img: "/assets/screenshots/manager-approval-queue.png",
    alt: "FlowClaim Manager Approval Queue",
  },
  {
    id: "admin",
    label: "Admin & Rules",
    heading: "System Permission Rules & Threshold Setup",
    description:
      "Configure multi-tier approval chains, spending thresholds, and role permissions without writing code or waiting on IT.",
    bullets: [
      "Amount-based routing across Manager, Director, and Finance tiers",
      "Granular permission matrix across all 5 corporate roles",
      "Centralized user onboarding and department hierarchy controls",
    ],
    img: "/assets/screenshots/admin-approval-rules.png",
    alt: "FlowClaim Admin Approval Rules & Permissions",
  },
];

export const PRICING_TIERS = [
  {
    name: "Starter",
    badge: "For Growing Teams",
    price: "$0",
    period: "/ month",
    description: "Everything small teams need to ditch spreadsheets and automate receipt capture.",
    features: [
      "Up to 15 active team members",
      "AI Vision OCR receipt scanning (JPEG, PNG, PDF)",
      "Multi-currency FX conversion (USD, INR, EUR)",
      "Standard Manager → Finance approval flow",
    ],
    ctaLabel: "Get Started Free",
    ctaTo: "/signup",
    highlighted: false,
  },
  {
    name: "Growth",
    badge: "Most Popular",
    price: "$8",
    period: "/ active user / mo",
    description: "Full multi-tier governance, real-time alerts, and audit-ready CSV exports.",
    features: [
      "Unlimited employees & monthly claims",
      "5-tier RBAC (Employee, Manager, Director, Finance, Admin)",
      "Custom threshold-based approval routing rules",
      "Real-time WebSocket notifications & CSV audit exports",
    ],
    ctaLabel: "Start 14-Day Free Trial",
    ctaTo: "/signup",
    highlighted: true,
  },
  {
    name: "Enterprise",
    badge: "Custom Scale",
    price: "Custom",
    period: "annual billing",
    description: "Tailored onboarding, dedicated support, and custom compliance workflows.",
    features: [
      "Custom approval hierarchies & multi-entity support",
      "Dedicated implementation & priority SLA support",
      "Custom ERP export mappings & audit retention",
      "Security review documentation & SSO readiness",
    ],
    ctaLabel: "Contact Sales",
    ctaHref: "mailto:sales@flowclaim.app?subject=FlowClaim%20Enterprise%20Inquiry",
    highlighted: false,
  },
];

export const FAQ_ITEMS = [
  {
    q: "How accurate is the automated AI Vision receipt scanner?",
    a: "FlowClaim extracts merchant details, line items, total amounts, receipt dates, and tax/GST splits across JPEG, PNG, and multi-page PDF files in under 2 seconds, while letting employees review and edit any field before submitting.",
  },
  {
    q: "How do multi-tier approval workflows work?",
    a: "Claims automatically route based on your organization's custom threshold rules. Submissions under a configured limit (for example, $500 or equivalent in INR/EUR) route to direct Managers, while higher amounts automatically escalate to Department Directors and Finance clearance.",
  },
  {
    q: "Can Finance export verified claims for accounting software?",
    a: "Yes. Finance administrators can filter claims by date range, department, status, or approver and export structured CSV audit reports ready for import into accounting and ERP systems.",
  },
  {
    q: "How does role-based access control (RBAC) keep employee data private?",
    a: "FlowClaim isolates permissions across 5 dedicated role tiers: Employee, Manager, Director, Finance, and Admin. Employees only access their own claims, while managers strictly view submissions routed to them.",
  },
  {
    q: "Are claim notifications updated in real time?",
    a: "Yes. FlowClaim uses real-time WebSocket event dispatches to push instant toast alerts and update workspace notification badges the moment a claim is filed, approved, rejected, or marked paid.",
  },
];

export const LEGAL_DOCS = {
  privacy: {
    title: "Privacy Policy",
    updated: "Last updated: December 2026",
    sections: [
      {
        heading: "1. Data We Collect",
        body: "FlowClaim collects only the information necessary to process corporate expense reimbursements: account credentials, organization role assignments, uploaded receipt images/PDFs, extracted expense metadata, and approval audit logs.",
      },
      {
        heading: "2. How Your Data Is Used",
        body: "Receipt images and expense records are used solely to perform OCR extraction, enforce your organization's approval routing rules, generate financial analytics, and produce audit exports. We never sell customer data or use private receipts for third-party advertising.",
      },
      {
        heading: "3. Access Controls & Retention",
        body: "Data access is strictly isolated by organization and 5-tier role-based access control (RBAC). Organization administrators can request export or deletion of workspace records at any time via support@flowclaim.app.",
      },
    ],
  },
  terms: {
    title: "Terms of Service",
    updated: "Last updated: December 2026",
    sections: [
      {
        heading: "1. Workspace Usage",
        body: "FlowClaim provides cloud-based expense reimbursement and approval workflow software for businesses. Customers are responsible for maintaining accurate user roles, approval thresholds, and internal compliance policies.",
      },
      {
        heading: "2. AI OCR & Verification",
        body: "Automated OCR extraction is provided to accelerate data entry. Submitting employees and Finance reviewers remain responsible for verifying extracted amounts, tax splits, and supporting receipts prior to disbursement.",
      },
      {
        heading: "3. Service Availability",
        body: "We strive for high availability and provide advance notice for scheduled maintenance. For support or service inquiries, contact support@flowclaim.app.",
      },
    ],
  },
  security: {
    title: "Security Architecture",
    updated: "FlowClaim Security Overview",
    sections: [
      {
        heading: "1. Encryption & Authentication",
        body: "All client-server and real-time WebSocket traffic is protected over HTTPS/TLS. Passwords are salted and hashed, and API routes enforce signed JWT authentication with strict server-side role verification.",
      },
      {
        heading: "2. 5-Tier Role Isolation",
        body: "Every endpoint enforces server-side RBAC checks across Employee, Manager, Director, Finance, and Admin scopes so users can only view or act on claims authorized for their role.",
      },
      {
        heading: "3. Immutable Audit Logging",
        body: "Every claim submission, approval step, rejection remark, and payout status update is recorded with actor identity and timestamp for internal finance reviews and external audits.",
      },
    ],
  },
};

