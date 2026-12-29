export type Lang = "en" | "te";

const DICT = {
  en: {
    goodMorning: "Good Morning",
    goodAfternoon: "Good Afternoon",
    goodEvening: "Good Evening",
    overallAttendance: "Overall Attendance",
    currentCgpa: "Current CGPA",
    pendingAssignments: "Pending Assignments",
    outstandingFees: "Outstanding Fees",
    payNow: "Pay Now",
    todaysTimetable: "Today's Timetable",
    quickActions: "Quick Actions",
    announcements: "Spotlight Announcements",
    searchPlaceholder: "Search modules, courses, actions...",
    demoBanner: "Demonstration Mode — Displaying synthetic academic data for Kuppam Engineering College",
  },
  te: {
    goodMorning: "శుభోదయం",
    goodAfternoon: "శుభ మధ్యాహ్నం",
    goodEvening: "శుభ సాయంత్రం",
    overallAttendance: "మొత్తం హాజరు",
    currentCgpa: "ప్రస్తుత CGPA",
    pendingAssignments: "పెండింగ్ అసైన్‌మెంట్లు",
    outstandingFees: "బకాయి ఫీజు",
    payNow: "ఇప్పుడు చెల్లించండి",
    todaysTimetable: "నేటి టైమ్ టేబుల్",
    quickActions: "త్వరిత చర్యలు",
    announcements: "ప్రధాన ప్రకటనలు",
    searchPlaceholder: "మాడ్యూల్స్, కోర్సులు వెతకండి...",
    demoBanner: "డెమో మోడ్ — కుప్పం ఇంజనీరింగ్ కాలేజీ సింథటిక్ డేటా చూపబడుతోంది",
  },
} as const;

export function t(lang: Lang, key: keyof (typeof DICT)["en"]): string {
  return DICT[lang]?.[key] ?? DICT.en[key];
}
