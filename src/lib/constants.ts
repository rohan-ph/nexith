export const ROLE_LABELS: Record<string, string> = {
  STUDENT: "Student",
  FACULTY: "Faculty",
  HOD: "Head of Department",
  PRINCIPAL: "Principal",
  ADMIN: "Administrator",
  PARENT: "Parent / Guardian",
  EXAM_CONTROLLER: "Examination Controller",
  ACCOUNTS: "Accounts Department",
  HOSTEL_WARDEN: "Hostel Warden",
  MENTOR: "Mentor / Proctor",
  LIBRARIAN: "Librarian",
  PLACEMENT_OFFICER: "Placement Officer",
};

export const DEMO_ACCOUNTS = [
  { role: "STUDENT", loginId: "24KE1A0501", label: "Student (Aarav Reddy)" },
  { role: "FACULTY", loginId: "FAC101", label: "Faculty (Dr. Lakshmi Narayana)" },
  { role: "MENTOR", loginId: "MEN201", label: "Mentor / Proctor" },
  { role: "HOD", loginId: "HOD001", label: "HOD - CSE" },
  { role: "PRINCIPAL", loginId: "PRI001", label: "Principal" },
  { role: "ADMIN", loginId: "ADM001", label: "System Administrator" },
  { role: "PARENT", loginId: "PAR501", label: "Parent (Ward: 24KE1A0501)" },
  { role: "EXAM_CONTROLLER", loginId: "EXM001", label: "Exam Controller" },
  { role: "ACCOUNTS", loginId: "ACC001", label: "Accounts Dept" },
  { role: "HOSTEL_WARDEN", loginId: "WRD001", label: "Hostel Warden" },
  { role: "LIBRARIAN", loginId: "LIB001", label: "Librarian" },
  { role: "PLACEMENT_OFFICER", loginId: "PLC001", label: "Placement Officer" },
];

export const BONAFIDE_PURPOSES = [
  "Passport Application",
  "Visa Application",
  "Education Loan",
  "Scholarship Renewal",
  "Industrial Internship (4 Weeks)",
  "Industrial Internship (8 Weeks)",
  "Bank Account Opening",
  "Bus Pass / Travel Concession",
  "Driving Licence",
  "Higher Studies Application",
  "Medium of Instruction Certificate",
  "Income Tax Purpose",
  "GATE / Competitive Exam",
  "Conference Participation",
  "Aadhaar / PAN Update",
  "Custodian Certificate",
  "Capstone Project Permission",
  "NCC / NSS Bonafide",
];

export const SERVICE_STATUS_STYLES: Record<string, string> = {
  DRAFT: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  SUBMITTED: "bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300",
  UNDER_REVIEW: "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300",
  MENTOR_APPROVED: "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300",
  APPROVED: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300",
  COMPLETED: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300",
  VERIFIED: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300",
  PAID: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300",
  PARTIAL: "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300",
  PENDING: "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300",
  REJECTED: "bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-300",
  REVOKED: "bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-300",
  OPEN: "bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300",
  IN_PROGRESS: "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300",
  RESOLVED: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300",
};

export const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export const FULL_DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
