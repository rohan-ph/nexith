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
  roles?: string[]; // undefined = all roles
  children?: NavChild[];
}

export const NAV_ITEMS: NavItem[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    labelTe: "డాష్‌బోర్డ్",
    href: "/",
    icon: "LayoutDashboard",
  },
  {
    id: "faculty-portal",
    label: "Faculty Console",
    labelTe: "అధ్యాపకుల పోర్టల్",
    href: "/faculty",
    icon: "GraduationCap",
    roles: ["FACULTY", "MENTOR", "HOD", "PRINCIPAL", "ADMIN"],
  },
  {
    id: "admin-portal",
    label: "Administration",
    labelTe: "పరిపాలన",
    href: "/admin",
    icon: "ShieldCheck",
    roles: ["ADMIN", "PRINCIPAL", "HOD"],
  },
  {
    id: "parent-portal",
    label: "Parent Portal",
    labelTe: "తల్లిదండ్రుల పోర్టల్",
    href: "/parent",
    icon: "Users",
    roles: ["PARENT", "ADMIN"],
  },
  {
    id: "academics",
    label: "Academics",
    labelTe: "విద్యా విభాగం",
    href: "/academics/attendance",
    icon: "BookOpen",
    roles: ["STUDENT", "FACULTY", "HOD", "PRINCIPAL", "ADMIN", "MENTOR"],
    children: [
      { label: "Class Attendance", labelTe: "హాజరు", href: "/academics/attendance" },
      { label: "Timetable", labelTe: "టైమ్ టేబుల్", href: "/academics/timetable" },
      { label: "Assignments", labelTe: "అసైన్‌మెంట్లు", href: "/academics/assignments" },
      { label: "Courses & Materials", labelTe: "కోర్సులు", href: "/academics/courses" },
      { label: "Curriculum & Regulations", labelTe: "పాఠ్యప్రణాళిక", href: "/academics/curriculum" },
      { label: "Course Registration", labelTe: "కోర్సు నమోదు", href: "/academics/registration" },
      { label: "Academic Calendar", labelTe: "క్యాలెండర్", href: "/academics/calendar" },
      { label: "Projects & Internships", labelTe: "ప్రాజెక్టులు", href: "/academics/projects" },
      { label: "Faculty & HOD Directory", labelTe: "అధ్యాపకులు", href: "/academics/directory" },
      { label: "Mentor Details", labelTe: "మెంటర్", href: "/academics/mentor" },
    ],
  },
  {
    id: "examinations",
    label: "Examinations",
    labelTe: "పరీక్షలు",
    href: "/examinations",
    icon: "FileSpreadsheet",
    roles: ["STUDENT", "FACULTY", "HOD", "PRINCIPAL", "ADMIN", "EXAM_CONTROLLER"],
  },
  {
    id: "admissions",
    label: "Admissions",
    labelTe: "ప్రవేశాలు",
    href: "/admissions",
    icon: "FolderCheck",
    roles: ["STUDENT", "ADMIN", "PRINCIPAL"],
  },
  {
    id: "finance",
    label: "Finance",
    labelTe: "ఆర్థిక విభాగం",
    href: "/finance",
    icon: "Wallet",
    roles: ["STUDENT", "PARENT", "ACCOUNTS", "ADMIN", "PRINCIPAL"],
  },
  {
    id: "events",
    label: "Events & Clubs",
    labelTe: "కార్యక్రమాలు",
    href: "/events",
    icon: "CalendarDays",
    roles: ["STUDENT", "FACULTY", "HOD", "ADMIN", "PRINCIPAL"],
  },
  {
    id: "international",
    label: "International Relations",
    labelTe: "అంతర్జాతీయ విభాగం",
    href: "/international",
    icon: "Globe",
    roles: ["STUDENT", "HOD", "PRINCIPAL", "ADMIN"],
  },
  {
    id: "services",
    label: "Student Services",
    labelTe: "విద్యార్థి సేవలు",
    href: "/services",
    icon: "ClipboardList",
    roles: ["STUDENT", "ADMIN", "HOD", "PRINCIPAL", "MENTOR"],
  },
  {
    id: "hostel",
    label: "Hostel & Mess",
    labelTe: "హాస్టల్ & మెస్",
    href: "/hostel",
    icon: "Building2",
    roles: ["STUDENT", "HOSTEL_WARDEN", "MENTOR", "ADMIN", "PRINCIPAL"],
  },
  {
    id: "feedback",
    label: "Feedback",
    labelTe: "అభిప్రాయం",
    href: "/feedback",
    icon: "MessageSquareHeart",
    roles: ["STUDENT", "HOD", "PRINCIPAL", "ADMIN"],
  },
  {
    id: "placements",
    label: "Placements",
    labelTe: "ప్లేస్‌మెంట్స్",
    href: "/placements",
    icon: "Briefcase",
    roles: ["STUDENT", "PLACEMENT_OFFICER", "HOD", "PRINCIPAL", "ADMIN"],
  },
  {
    id: "library",
    label: "Library",
    labelTe: "గ్రంథాలయం",
    href: "/library",
    icon: "Library",
    roles: ["STUDENT", "FACULTY", "LIBRARIAN", "ADMIN", "PRINCIPAL"],
  },
  {
    id: "assistant",
    label: "KEC AI Assistant",
    labelTe: "KEC AI సహాయకుడు",
    href: "/assistant",
    icon: "Sparkles",
  },
  {
    id: "support",
    label: "Help & Support",
    labelTe: "సహాయం",
    href: "/support",
    icon: "HelpCircle",
  },
];

export const BOTTOM_NAV_ITEMS: NavItem[] = [
  {
    id: "settings",
    label: "Settings",
    labelTe: "సెట్టింగ్స్",
    href: "/settings",
    icon: "Settings",
  },
];

export const ALL_SEARCHABLE_ROUTES = NAV_ITEMS.flatMap((item) => [
  { label: item.label, href: item.href, group: "Modules" },
  ...(item.children ?? []).map((c) => ({ label: c.label, href: c.href, group: item.label })),
]).concat([
  { label: "Settings & Security", href: "/settings", group: "Account" },
  { label: "Digital Student ID", href: "/services?tab=id", group: "Student Services" },
  { label: "Notifications", href: "/notifications", group: "Account" },
]);
