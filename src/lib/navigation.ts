export interface NavChild {
  label: string;
  labelTe?: string;
  href: string;
}

export interface NavItem {
  id: string;
  label: string;
  labelTe: string;
  href: string;
  icon: string;
  children?: NavChild[];
}

export interface NavSection {
  title: string;
  items: NavItem[];
}

export const STUDENT_NAV: NavSection[] = [
  {
    title: "Overview",
    items: [
      { id: "s-home", label: "Dashboard", labelTe: "డాష్‌బోర్డ్", href: "/", icon: "LayoutDashboard" },
      { id: "s-assistant", label: "AI Assistant", labelTe: "AI సహాయకుడు", href: "/assistant", icon: "Sparkles" },
    ],
  },
  {
    title: "Academics",
    items: [
      { id: "s-att", label: "Attendance", labelTe: "హాజరు", href: "/academics/attendance", icon: "CheckCircle2" },
      { id: "s-tt", label: "Timetable", labelTe: "టైమ్ టేబుల్", href: "/academics/timetable", icon: "Calendar" },
      { id: "s-asg", label: "Assignments", labelTe: "అసైన్‌మెంట్లు", href: "/academics/assignments", icon: "FileUp" },
      { id: "s-courses", label: "Courses & Materials", labelTe: "కోర్సులు", href: "/academics/courses", icon: "BookOpen" },
      { id: "s-exams", label: "Exams & Results", labelTe: "పరీక్షలు", href: "/examinations", icon: "Award" },
      { id: "s-cal", label: "Academic Calendar", labelTe: "క్యాలెండర్", href: "/academics/calendar", icon: "CalendarDays" },
      { id: "s-mentor", label: "Mentor & Directory", labelTe: "మెంటర్", href: "/academics/mentor", icon: "Users" },
    ],
  },
  {
    title: "Campus",
    items: [
      { id: "s-finance", label: "Fees & Receipts", labelTe: "ఫీజులు", href: "/finance", icon: "Wallet" },
      { id: "s-hostel", label: "Hostel & Leave", labelTe: "హాస్టల్", href: "/hostel", icon: "Building2" },
      { id: "s-services", label: "Student Services", labelTe: "సేవలు", href: "/services", icon: "ClipboardList" },
      { id: "s-events", label: "Events & Clubs", labelTe: "కార్యక్రమాలు", href: "/events", icon: "Sparkles" },
      { id: "s-library", label: "Library", labelTe: "గ్రంథాలయం", href: "/library", icon: "Library" },
      { id: "s-feedback", label: "Feedback", labelTe: "అభిప్రాయం", href: "/feedback", icon: "MessageSquareHeart" },
    ],
  },
];

export const FACULTY_NAV: NavSection[] = [
  {
    title: "Workspace",
    items: [
      { id: "f-home", label: "Dashboard", labelTe: "డాష్‌బోర్డ్", href: "/faculty", icon: "LayoutDashboard" },
      { id: "f-att", label: "Mark Attendance", labelTe: "హాజరు నమోదు", href: "/faculty/attendance", icon: "CheckCircle2" },
      { id: "f-asg", label: "Assignments & Grading", labelTe: "అసైన్‌మెంట్లు", href: "/faculty/assignments", icon: "FileUp" },
      { id: "f-mat", label: "Course Materials", labelTe: "మెటీరియల్స్", href: "/faculty/materials", icon: "BookOpen" },
      { id: "f-marks", label: "Exam Marks Entry", labelTe: "మార్కుల నమోదు", href: "/faculty/marks", icon: "FileSpreadsheet" },
    ],
  },
  {
    title: "Students & Campus",
    items: [
      { id: "f-students", label: "My Students", labelTe: "నా విద్యార్థులు", href: "/faculty/students", icon: "Users" },
      { id: "f-notices", label: "Notices & Approvals", labelTe: "ప్రకటనలు", href: "/faculty/notices", icon: "Megaphone" },
      { id: "f-cal", label: "Academic Calendar", labelTe: "క్యాలెండర్", href: "/academics/calendar", icon: "CalendarDays" },
      { id: "f-dir", label: "Faculty Directory", labelTe: "అధ్యాపకులు", href: "/academics/directory", icon: "GraduationCap" },
    ],
  },
];

export const PARENT_NAV: NavSection[] = [
  {
    title: "Ward Overview",
    items: [
      { id: "p-home", label: "Dashboard", labelTe: "డాష్‌బోర్డ్", href: "/parent", icon: "LayoutDashboard" },
      { id: "p-att", label: "Attendance Report", labelTe: "హాజరు నివేదిక", href: "/parent/attendance", icon: "CheckCircle2" },
      { id: "p-exams", label: "Results & Grades", labelTe: "ఫలితాలు", href: "/parent/results", icon: "Award" },
      { id: "p-asg", label: "Assignments", labelTe: "అసైన్‌మెంట్లు", href: "/parent/assignments", icon: "FileUp" },
      { id: "p-tt", label: "Class Timetable", labelTe: "టైమ్ టేబుల్", href: "/parent/timetable", icon: "Calendar" },
    ],
  },
  {
    title: "Fees & Welfare",
    items: [
      { id: "p-fees", label: "Fees & Payments", labelTe: "ఫీజులు", href: "/parent/fees", icon: "Wallet" },
      { id: "p-hostel", label: "Hostel & Leave Log", labelTe: "హాస్టల్", href: "/parent/hostel", icon: "Building2" },
      { id: "p-contact", label: "Mentor & Notices", labelTe: "మెంటర్", href: "/parent/mentor", icon: "Users" },
    ],
  },
];

export const BOTTOM_NAV_ITEMS: NavItem[] = [
  { id: "settings", label: "Settings", labelTe: "సెట్టింగ్స్", href: "/settings", icon: "Settings" },
  { id: "support", label: "Help & Support", labelTe: "సహాయం", href: "/support", icon: "HelpCircle" },
];

export function getNavSectionsForRole(role?: string): NavSection[] {
  if (role === "FACULTY") return FACULTY_NAV;
  if (role === "PARENT") return PARENT_NAV;
  return STUDENT_NAV;
}

export function getSearchableRoutesForRole(role?: string) {
  const sections = getNavSectionsForRole(role);
  return sections
    .flatMap((s) => s.items.map((i) => ({ label: i.label, href: i.href, group: s.title })))
    .concat(
      BOTTOM_NAV_ITEMS.map((i) => ({ label: i.label, href: i.href, group: "Account" })),
      [{ label: "Notifications", href: "/notifications", group: "Account" }]
    );
}
