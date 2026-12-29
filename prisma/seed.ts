import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import crypto from "crypto";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding MYCAMPUS (CampusLedger) database...");

  // Clear existing data in dependency order for idempotent re-seeding
  await prisma.auditLog.deleteMany();
  await prisma.loginHistory.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.message.deleteMany();
  await prisma.announcement.deleteMany();
  await prisma.dashboardPreference.deleteMany();
  await prisma.bookRecommendation.deleteMany();
  await prisma.bookLoan.deleteMany();
  await prisma.book.deleteMany();
  await prisma.placementApplication.deleteMany();
  await prisma.placementDrive.deleteMany();
  await prisma.feedbackSubmission.deleteMany();
  await prisma.messChangeRequest.deleteMany();
  await prisma.hostelComplaint.deleteMany();
  await prisma.hostelLeaveRequest.deleteMany();
  await prisma.messMenu.deleteMany();
  await prisma.achievement.deleteMany();
  await prisma.serviceRequest.deleteMany();
  await prisma.transportRoute.deleteMany();
  await prisma.internationalRequest.deleteMany();
  await prisma.eventProposal.deleteMany();
  await prisma.eventRegistration.deleteMany();
  await prisma.campusEvent.deleteMany();
  await prisma.clubMembership.deleteMany();
  await prisma.club.deleteMany();
  await prisma.refundRequest.deleteMany();
  await prisma.walletTransaction.deleteMany();
  await prisma.walletAccount.deleteMany();
  await prisma.paymentTransaction.deleteMany();
  await prisma.feeItem.deleteMany();
  await prisma.admissionDocument.deleteMany();
  await prisma.revaluationRequest.deleteMany();
  await prisma.examRegistration.deleteMany();
  await prisma.examResult.deleteMany();
  await prisma.examSchedule.deleteMany();
  await prisma.projectRecord.deleteMany();
  await prisma.academicCalendarEvent.deleteMany();
  await prisma.assignmentSubmission.deleteMany();
  await prisma.assignment.deleteMany();
  await prisma.courseMaterial.deleteMany();
  await prisma.attendanceDiscrepancy.deleteMany();
  await prisma.attendanceRecord.deleteMany();
  await prisma.enrollment.deleteMany();
  await prisma.timetableSlot.deleteMany();
  await prisma.course.deleteMany();
  await prisma.studentProfile.deleteMany();
  await prisma.facultyProfile.deleteMany();
  await prisma.department.deleteMany();
  await prisma.user.deleteMany();
  await prisma.systemSetting.deleteMany();

  // 1. System Settings
  await prisma.systemSetting.create({
    data: {
      id: "default",
      institutionName: "CampusLedger",
      institutionShort: "CampusLedger",
      platformName: "MYCAMPUS",
      tagline: "One Campus. One Platform.",
      currentAcademicYear: "2026-27",
      currentSemester: "SEM-V",
      regulation: "R23",
      attendanceThreshold: 75,
      irModuleEnabled: true,
      walletEnabled: true,
      aiAssistantEnabled: true,
    },
  });

  // 2. Departments
  const cse = await prisma.department.create({
    data: {
      code: "CSE",
      name: "Computer Science & Engineering",
      hodName: "Dr. S. Venkatesh",
      hodEmail: "hod.cse@campusledger.edu.in",
      deanName: "Dr. R. Subramanian",
      block: "Academic Block A",
    },
  });
  const ece = await prisma.department.create({
    data: {
      code: "ECE",
      name: "Electronics & Communication Engineering",
      hodName: "Dr. P. Kavitha",
      hodEmail: "hod.ece@campusledger.edu.in",
      deanName: "Dr. R. Subramanian",
      block: "Academic Block B",
    },
  });
  const aids = await prisma.department.create({
    data: {
      code: "AI&DS",
      name: "Artificial Intelligence & Data Science",
      hodName: "Dr. M. Pradeep",
      hodEmail: "hod.aids@campusledger.edu.in",
      deanName: "Dr. R. Subramanian",
      block: "Innovation Block C",
    },
  });
  await prisma.department.create({
    data: {
      code: "MECH",
      name: "Mechanical Engineering",
      hodName: "Dr. K. Suresh",
      hodEmail: "hod.mech@campusledger.edu.in",
      deanName: "Dr. R. Subramanian",
      block: "Workshop Block D",
    },
  });

  // 3. Password Hash (Password@123 for all synthetic demo accounts)
  const passwordHash = await bcrypt.hash("Password@123", 10);

  // Create Users for ALL 12 Roles
  const studentUser = await prisma.user.create({
    data: {
      loginId: "24KE1A0501",
      email: "aarav.reddy@mycampus.edu.in",
      passwordHash,
      name: "Aarav Reddy",
      role: "STUDENT",
      phone: "+91 98480 11223",
      backupCodes: JSON.stringify(["CL-4821", "CL-9034", "CL-1152"]),
    },
  });

  const student2User = await prisma.user.create({
    data: {
      loginId: "24KE1A0502",
      email: "divya.sri@mycampus.edu.in",
      passwordHash,
      name: "Divya Sri K",
      role: "STUDENT",
      phone: "+91 98480 22334",
    },
  });

  const student3User = await prisma.user.create({
    data: {
      loginId: "24KE1A0503",
      email: "karthik.n@mycampus.edu.in",
      passwordHash,
      name: "Karthik Nair",
      role: "STUDENT",
      phone: "+91 98480 33445",
    },
  });

  const facultyUser = await prisma.user.create({
    data: {
      loginId: "FAC101",
      email: "lakshmi.n@campusledger.edu.in",
      passwordHash,
      name: "Dr. Lakshmi Narayana",
      role: "FACULTY",
      phone: "+91 94401 55667",
    },
  });

  const faculty2User = await prisma.user.create({
    data: {
      loginId: "FAC102",
      email: "anitha.r@campusledger.edu.in",
      passwordHash,
      name: "Prof. Anitha Rao",
      role: "FACULTY",
      phone: "+91 94401 55668",
    },
  });

  const mentorUser = await prisma.user.create({
    data: {
      loginId: "MEN201",
      email: "ramesh.b@campusledger.edu.in",
      passwordHash,
      name: "Dr. Ramesh Babu",
      role: "MENTOR",
      phone: "+91 94401 66778",
    },
  });

  const hodUser = await prisma.user.create({
    data: {
      loginId: "HOD001",
      email: "hod.cse@campusledger.edu.in",
      passwordHash,
      name: "Dr. S. Venkatesh",
      role: "HOD",
      phone: "+91 94401 77889",
    },
  });

  const principalUser = await prisma.user.create({
    data: {
      loginId: "PRI001",
      email: "principal@campusledger.edu.in",
      passwordHash,
      name: "Dr. N. Chandrasekhar",
      role: "PRINCIPAL",
      phone: "+91 94401 88990",
    },
  });

  const adminUser = await prisma.user.create({
    data: {
      loginId: "ADM001",
      email: "admin@campusledger.edu.in",
      passwordHash,
      name: "Srinivas Rao (ERP Admin)",
      role: "ADMIN",
      phone: "+91 94401 99001",
    },
  });

  const parentUser = await prisma.user.create({
    data: {
      loginId: "PAR501",
      email: "mohan.reddy@example.com",
      passwordHash,
      name: "Mohan Reddy",
      role: "PARENT",
      phone: "+91 98480 99887",
    },
  });

  await prisma.user.create({
    data: {
      loginId: "EXM001",
      email: "coe@campusledger.edu.in",
      passwordHash,
      name: "Dr. K. Padmavathi",
      role: "EXAM_CONTROLLER",
      phone: "+91 94401 12301",
    },
  });

  await prisma.user.create({
    data: {
      loginId: "ACC001",
      email: "accounts@campusledger.edu.in",
      passwordHash,
      name: "Raghavendra M",
      role: "ACCOUNTS",
      phone: "+91 94401 12302",
    },
  });

  await prisma.user.create({
    data: {
      loginId: "WRD001",
      email: "warden@campusledger.edu.in",
      passwordHash,
      name: "Mahesh Kumar",
      role: "HOSTEL_WARDEN",
      phone: "+91 94401 12303",
    },
  });

  await prisma.user.create({
    data: {
      loginId: "LIB001",
      email: "librarian@campusledger.edu.in",
      passwordHash,
      name: "Saritha Devi",
      role: "LIBRARIAN",
      phone: "+91 94401 12304",
    },
  });

  await prisma.user.create({
    data: {
      loginId: "PLC001",
      email: "placements@campusledger.edu.in",
      passwordHash,
      name: "Vamsi Krishna",
      role: "PLACEMENT_OFFICER",
      phone: "+91 94401 12305",
    },
  });

  // Faculty Profiles
  const fac1 = await prisma.facultyProfile.create({
    data: {
      userId: facultyUser.id,
      empId: "FAC101",
      departmentId: cse.id,
      designation: "Professor",
      cabin: "A-204",
      specialization: "Algorithms & Distributed Systems",
      officeHours: "Mon-Fri, 03:00 PM - 04:30 PM",
    },
  });

  const fac2 = await prisma.facultyProfile.create({
    data: {
      userId: faculty2User.id,
      empId: "FAC102",
      departmentId: cse.id,
      designation: "Associate Professor",
      cabin: "A-208",
      specialization: "Database Systems & Cloud Computing",
      officeHours: "Tue-Thu, 02:30 PM - 04:00 PM",
    },
  });

  const mentorFac = await prisma.facultyProfile.create({
    data: {
      userId: mentorUser.id,
      empId: "MEN201",
      departmentId: cse.id,
      designation: "Associate Professor & Mentor",
      cabin: "A-112",
      specialization: "Computer Networks & Cybersecurity",
      officeHours: "Mon-Sat, 04:00 PM - 05:00 PM",
    },
  });

  await prisma.facultyProfile.create({
    data: {
      userId: hodUser.id,
      empId: "HOD001",
      departmentId: cse.id,
      designation: "Professor & HOD",
      cabin: "A-101",
      specialization: "Artificial Intelligence & Software Engineering",
      officeHours: "Mon-Fri, 10:30 AM - 12:00 PM",
    },
  });

  // Student Profiles
  const student1 = await prisma.studentProfile.create({
    data: {
      userId: studentUser.id,
      regNo: "24KE1A0501",
      departmentId: cse.id,
      program: "B.Tech",
      semester: 5,
      semesterCode: "SEM-V",
      section: "A",
      batchYear: 2024,
      cgpa: 8.64,
      totalCreditsRequired: 160,
      earnedCredits: 98,
      dob: "2006-04-18",
      bloodGroup: "O+",
      gender: "Male",
      address: "14-2-91, Palace Road, CampusLedger Main Campus",
      parentName: "Mohan Reddy",
      parentPhone: "+91 98480 99887",
      parentUserId: parentUser.id,
      mentorId: mentorFac.id,
      bankName: "State Bank of India",
      bankAccountMasked: "XXXX-XXXX-4821",
      ifsc: "SBIN0001824",
      apaarId: "APAAR-8841-2901-4421",
      scholarshipName: "AP Vidya Deevena (Demo)",
      isHosteller: true,
      hostelBlock: "Boys Hostel - Block B",
      roomNo: "B-314",
      messName: "South Indian Mess - Hall 1",
      admissionStatus: "VERIFIED",
      admissionDate: "2024-08-12",
      busRoute: "Route 4 - Main Town",
      minorTrack: "Minor in Artificial Intelligence",
      skills: "TypeScript, Python, React, SQL, Data Structures, Git",
    },
  });

  const student2 = await prisma.studentProfile.create({
    data: {
      userId: student2User.id,
      regNo: "24KE1A0502",
      departmentId: cse.id,
      program: "B.Tech",
      semester: 5,
      semesterCode: "SEM-V",
      section: "A",
      batchYear: 2024,
      cgpa: 9.12,
      totalCreditsRequired: 160,
      earnedCredits: 100,
      mentorId: mentorFac.id,
      isHosteller: false,
      admissionStatus: "VERIFIED",
      busRoute: "Route 2 - Gudupalle",
    },
  });

  const student3 = await prisma.studentProfile.create({
    data: {
      userId: student3User.id,
      regNo: "24KE1A0503",
      departmentId: aids.id,
      program: "B.Tech",
      semester: 5,
      semesterCode: "SEM-V",
      section: "A",
      batchYear: 2024,
      cgpa: 7.95,
      totalCreditsRequired: 160,
      earnedCredits: 94,
      mentorId: mentorFac.id,
      isHosteller: true,
      hostelBlock: "Boys Hostel - Block A",
      roomNo: "A-209",
      messName: "North & South Combo Mess",
      admissionStatus: "VERIFIED",
    },
  });

  // Courses (Current SEM-V + Elective/Wishlist options)
  const coursesData = [
    {
      code: "CS301",
      title: "Data Structures & Algorithms",
      departmentId: cse.id,
      semester: 5,
      credits: 4,
      lecture: 3,
      tutorial: 1,
      practical: 0,
      category: "Core",
      slotCode: "A1",
      room: "A-301",
      color: "#2563EB",
      facultyId: fac1.id,
      syllabusJson: JSON.stringify([
        "Unit 1: Asymptotic Analysis & Recursion",
        "Unit 2: Trees, AVL & B-Trees",
        "Unit 3: Heaps & Priority Queues",
        "Unit 4: Graph Algorithms & Shortest Paths",
        "Unit 5: Dynamic Programming & Greedy Design",
      ]),
      outcomesJson: JSON.stringify([
        "CO1: Analyze time and space complexity of algorithms",
        "CO2: Implement balanced trees and graph traversals",
        "CO3: Solve optimization problems using DP and greedy methods",
      ]),
    },
    {
      code: "CS302",
      title: "Database Management Systems",
      departmentId: cse.id,
      semester: 5,
      credits: 4,
      lecture: 3,
      tutorial: 0,
      practical: 2,
      category: "Core",
      slotCode: "B1",
      room: "A-302",
      color: "#0EA5E9",
      facultyId: fac2.id,
      syllabusJson: JSON.stringify([
        "Unit 1: ER Modeling & Relational Algebra",
        "Unit 2: SQL & Query Optimization",
        "Unit 3: Normalization (1NF–BCNF)",
        "Unit 4: Transactions & Concurrency Control",
        "Unit 5: Indexing & Recovery Mechanisms",
      ]),
      outcomesJson: JSON.stringify([
        "CO1: Design normalized relational database schemas",
        "CO2: Write complex SQL queries and optimize joins",
        "CO3: Explain ACID properties and locking protocols",
      ]),
    },
    {
      code: "CS303",
      title: "Computer Networks",
      departmentId: cse.id,
      semester: 5,
      credits: 3,
      lecture: 3,
      tutorial: 0,
      practical: 0,
      category: "Core",
      slotCode: "C1",
      room: "A-304",
      color: "#10B981",
      facultyId: mentorFac.id,
      syllabusJson: JSON.stringify([
        "Unit 1: OSI & TCP/IP Reference Models",
        "Unit 2: Data Link Layer & MAC Protocols",
        "Unit 3: IPv4/IPv6 Routing Algorithms",
        "Unit 4: Transport Layer (TCP/UDP)",
        "Unit 5: Application Layer & Network Security",
      ]),
      outcomesJson: JSON.stringify([
        "CO1: Describe packet flow across network layers",
        "CO2: Configure subnetting and routing tables",
      ]),
    },
    {
      code: "CS304",
      title: "Operating Systems",
      departmentId: cse.id,
      semester: 5,
      credits: 3,
      lecture: 3,
      tutorial: 0,
      practical: 0,
      category: "Core",
      slotCode: "D1",
      room: "A-305",
      color: "#8B5CF6",
      facultyId: fac1.id,
      syllabusJson: JSON.stringify([
        "Unit 1: Process Management & Scheduling",
        "Unit 2: Threads & Synchronization",
        "Unit 3: Deadlocks & Recovery",
        "Unit 4: Memory Management & Paging",
        "Unit 5: File Systems & Disk Scheduling",
      ]),
      outcomesJson: JSON.stringify([
        "CO1: Compare CPU scheduling algorithms",
        "CO2: Prevent race conditions using semaphores",
      ]),
    },
    {
      code: "CS305L",
      title: "DBMS & Web Tech Lab",
      departmentId: cse.id,
      semester: 5,
      credits: 2,
      lecture: 0,
      tutorial: 0,
      practical: 4,
      category: "Lab",
      slotCode: "L1",
      room: "LAB-C2",
      color: "#D97706",
      facultyId: fac2.id,
      syllabusJson: JSON.stringify([
        "Lab 1-3: SQL DDL/DML & Triggers",
        "Lab 4-6: Stored Procedures & Indexing",
        "Lab 7-10: Full-Stack Web App Integration",
      ]),
      outcomesJson: JSON.stringify(["CO1: Build database-backed web applications"]),
    },
    {
      code: "CS306",
      title: "Machine Learning Foundations",
      departmentId: aids.id,
      semester: 5,
      credits: 3,
      lecture: 3,
      tutorial: 0,
      practical: 0,
      category: "Elective",
      slotCode: "E1",
      room: "C-104",
      color: "#EC4899",
      facultyId: fac1.id,
      syllabusJson: JSON.stringify([
        "Unit 1: Supervised Learning & Regression",
        "Unit 2: Classification & SVMs",
        "Unit 3: Decision Trees & Ensembles",
        "Unit 4: Clustering & Dimensionality Reduction",
        "Unit 5: Neural Networks Introduction",
      ]),
      outcomesJson: JSON.stringify(["CO1: Train and evaluate ML models responsibly"]),
    },
  ];

  const courses = [];
  for (const c of coursesData) {
    courses.push(await prisma.course.create({ data: c }));
  }

  // Additional Wishlist / Available Courses
  await prisma.course.create({
    data: {
      code: "CS310",
      title: "Cloud Native Architecture",
      departmentId: cse.id,
      semester: 6,
      credits: 3,
      category: "Elective",
      slotCode: "F1",
      room: "A-401",
      color: "#0F766E",
      facultyId: fac2.id,
    },
  });
  await prisma.course.create({
    data: {
      code: "EC315",
      title: "Embedded IoT Systems",
      departmentId: ece.id,
      semester: 6,
      credits: 3,
      category: "Open Elective",
      slotCode: "G1",
      room: "B-202",
      color: "#6366F1",
      facultyId: mentorFac.id,
    },
  });

  // Timetable Slots (Mon=1 .. Sat=6)
  const slots = [
    { courseId: courses[0].id, dayOfWeek: 1, startTime: "09:15", endTime: "10:15", room: "A-301", type: "THEORY" },
    { courseId: courses[1].id, dayOfWeek: 1, startTime: "10:15", endTime: "11:15", room: "A-302", type: "THEORY" },
    { courseId: courses[2].id, dayOfWeek: 1, startTime: "11:30", endTime: "12:30", room: "A-304", type: "THEORY" },
    { courseId: courses[4].id, dayOfWeek: 1, startTime: "14:00", endTime: "16:00", room: "LAB-C2", type: "LAB" },

    { courseId: courses[3].id, dayOfWeek: 2, startTime: "09:15", endTime: "10:15", room: "A-305", type: "THEORY" },
    { courseId: courses[0].id, dayOfWeek: 2, startTime: "10:15", endTime: "11:15", room: "A-301", type: "THEORY" },
    { courseId: courses[5].id, dayOfWeek: 2, startTime: "11:30", endTime: "12:30", room: "C-104", type: "THEORY" },
    { courseId: courses[1].id, dayOfWeek: 2, startTime: "14:00", endTime: "15:00", room: "A-302", type: "THEORY" },

    { courseId: courses[2].id, dayOfWeek: 3, startTime: "09:15", endTime: "10:15", room: "A-304", type: "THEORY" },
    { courseId: courses[3].id, dayOfWeek: 3, startTime: "10:15", endTime: "11:15", room: "A-305", type: "THEORY" },
    { courseId: courses[1].id, dayOfWeek: 3, startTime: "11:30", endTime: "12:30", room: "A-302", type: "THEORY" },
    { courseId: courses[5].id, dayOfWeek: 3, startTime: "14:00", endTime: "15:00", room: "C-104", type: "THEORY" },

    { courseId: courses[0].id, dayOfWeek: 4, startTime: "09:15", endTime: "10:15", room: "A-301", type: "THEORY" },
    { courseId: courses[2].id, dayOfWeek: 4, startTime: "10:15", endTime: "11:15", room: "A-304", type: "THEORY" },
    { courseId: courses[4].id, dayOfWeek: 4, startTime: "14:00", endTime: "16:00", room: "LAB-C2", type: "LAB" },

    { courseId: courses[5].id, dayOfWeek: 5, startTime: "09:15", endTime: "10:15", room: "C-104", type: "THEORY" },
    { courseId: courses[3].id, dayOfWeek: 5, startTime: "10:15", endTime: "11:15", room: "A-305", type: "THEORY" },
    { courseId: courses[1].id, dayOfWeek: 5, startTime: "11:30", endTime: "12:30", room: "A-302", type: "THEORY" },
    { courseId: courses[0].id, dayOfWeek: 5, startTime: "14:00", endTime: "15:00", room: "A-301", type: "THEORY" },

    { courseId: courses[2].id, dayOfWeek: 6, startTime: "09:15", endTime: "10:15", room: "A-304", type: "THEORY" },
    { courseId: courses[3].id, dayOfWeek: 6, startTime: "10:15", endTime: "11:15", room: "A-305", type: "THEORY" },
  ];
  for (const s of slots) {
    await prisma.timetableSlot.create({ data: s });
  }

  // Enrollments for Student 1, 2, 3
  const enrollmentsS1 = [];
  for (const c of courses) {
    enrollmentsS1.push(
      await prisma.enrollment.create({
        data: { studentId: student1.id, courseId: c.id, semesterCode: "SEM-V", status: "REGISTERED" },
      })
    );
    await prisma.enrollment.create({
      data: { studentId: student2.id, courseId: c.id, semesterCode: "SEM-V", status: "REGISTERED" },
    });
    await prisma.enrollment.create({
      data: { studentId: student3.id, courseId: c.id, semesterCode: "SEM-V", status: "REGISTERED" },
    });
  }

  // Attendance Records for Student 1 (varied percentages including 1 low attendance alert subject!)
  const attendanceProfiles = [
    { total: 36, present: 32 }, // CS301: 88.9% (Safe)
    { total: 34, present: 29 }, // CS302: 85.3% (Safe)
    { total: 32, present: 22 }, // CS303: 68.8% (LOW -> alerts + calculator demo!)
    { total: 30, present: 24 }, // CS304: 80.0% (Watch)
    { total: 20, present: 19 }, // CS305L: 95.0% (Safe)
    { total: 28, present: 23 }, // CS306: 82.1% (Watch)
  ];

  const today = new Date();
  for (let i = 0; i < enrollmentsS1.length; i++) {
    const enr = enrollmentsS1[i];
    const prof = attendanceProfiles[i];
    for (let d = 0; d < prof.total; d++) {
      const recDate = new Date(today);
      recDate.setDate(today.getDate() - (prof.total - d));
      const iso = recDate.toISOString().slice(0, 10);
      const isPresent = d < prof.present;
      await prisma.attendanceRecord.create({
        data: {
          enrollmentId: enr.id,
          date: iso,
          slotLabel: i === 4 ? "14:00-16:00" : "09:15-10:15",
          status: isPresent ? "PRESENT" : d === prof.total - 1 && i === 2 ? "OD" : "ABSENT",
          markedBy: "Dr. Lakshmi Narayana",
        },
      });
    }
  }

  // Course Materials
  const materials = [
    { courseId: courses[0].id, title: "Graph Algorithms & Dijkstra Notes", unit: "Unit 4", type: "NOTES", fileName: "cs301_unit4_graphs.pdf", fileUrl: "#sample", uploadedBy: "Dr. Lakshmi Narayana" },
    { courseId: courses[0].id, title: "Dynamic Programming Lecture Slides", unit: "Unit 5", type: "SLIDES", fileName: "cs301_dp_slides.pdf", fileUrl: "#sample", uploadedBy: "Dr. Lakshmi Narayana" },
    { courseId: courses[0].id, title: "CS301 Mid-Term Question Bank 2025", unit: "Archive", type: "QUESTION_PAPER", fileName: "cs301_qp_2025.pdf", fileUrl: "#sample", uploadedBy: "Dr. Lakshmi Narayana" },
    { courseId: courses[1].id, title: "SQL Joins & Indexing Complete Guide", unit: "Unit 2", type: "NOTES", fileName: "cs302_sql_guide.pdf", fileUrl: "#sample", uploadedBy: "Prof. Anitha Rao" },
    { courseId: courses[1].id, title: "Normalization BCNF Walkthrough", unit: "Unit 3", type: "VIDEO", fileName: "bcnf_lecture_link.txt", fileUrl: "#sample", uploadedBy: "Prof. Anitha Rao" },
    { courseId: courses[2].id, title: "TCP Congestion Control Explained", unit: "Unit 4", type: "SLIDES", fileName: "cs303_tcp_slides.pdf", fileUrl: "#sample", uploadedBy: "Dr. Ramesh Babu" },
    { courseId: courses[3].id, title: "CPU Scheduling Solved Problems", unit: "Unit 1", type: "NOTES", fileName: "cs304_scheduling.pdf", fileUrl: "#sample", uploadedBy: "Dr. Lakshmi Narayana" },
    { courseId: courses[5].id, title: "Gradient Descent & Regression Lab", unit: "Unit 1", type: "NOTES", fileName: "cs306_regression.pdf", fileUrl: "#sample", uploadedBy: "Dr. Lakshmi Narayana" },
  ];
  for (const m of materials) {
    await prisma.courseMaterial.create({ data: m });
  }

  // Assignments
  const daysFromNow = (n: number) => {
    const d = new Date();
    d.setDate(d.getDate() + n);
    return d;
  };

  const a1 = await prisma.assignment.create({
    data: {
      courseId: courses[0].id,
      title: "Shortest Path Implementation (Dijkstra & Bellman-Ford)",
      description: "Implement both algorithms in C++ or Python and benchmark on sparse vs dense graphs with at least 1,000 nodes.",
      dueDate: daysFromNow(3),
      maxMarks: 20,
      weightage: 10,
    },
  });
  const a2 = await prisma.assignment.create({
    data: {
      courseId: courses[1].id,
      title: "Library ERP Normalization Case Study (BCNF)",
      description: "Design an ER diagram and decompose the provided unnormalized table into 3NF and BCNF with justifications.",
      dueDate: daysFromNow(5),
      maxMarks: 20,
      weightage: 10,
    },
  });
  const a3 = await prisma.assignment.create({
    data: {
      courseId: courses[2].id,
      title: "Subnetting & CIDR Allocation Worksheet",
      description: "Solve the 5 enterprise subnetting problems and submit your calculations as a single PDF.",
      dueDate: daysFromNow(-2),
      maxMarks: 15,
      weightage: 5,
    },
  });
  const a4 = await prisma.assignment.create({
    data: {
      courseId: courses[3].id,
      title: "CPU Scheduling Simulator Report",
      description: "Compare FCFS, SJF, Priority, and Round Robin using average waiting and turnaround times.",
      dueDate: daysFromNow(-10),
      maxMarks: 20,
      weightage: 10,
    },
  });
  await prisma.assignment.create({
    data: {
      courseId: courses[5].id,
      title: "Linear Regression on Housing Dataset",
      description: "Perform EDA, train a regression model, and report RMSE & R2 score in a Jupyter notebook PDF export.",
      dueDate: daysFromNow(8),
      maxMarks: 25,
      weightage: 10,
    },
  });

  await prisma.assignmentSubmission.create({
    data: {
      assignmentId: a4.id,
      studentId: student1.id,
      fileName: "24KE1A0501_CPU_Scheduling.pdf",
      fileUrl: "#submitted",
      textContent: "Implemented all 4 scheduling algorithms with Gantt charts.",
      status: "EVALUATED",
      marks: 18,
      feedback: "Clean analysis and well-labeled charts. Minor improvement possible on edge-case arrival times.",
    },
  });
  await prisma.assignmentSubmission.create({
    data: {
      assignmentId: a3.id,
      studentId: student1.id,
      fileName: "24KE1A0501_Subnetting.pdf",
      fileUrl: "#submitted",
      status: "SUBMITTED",
    },
  });
  // Leave a1, a2, and a5 pending so pending count = 3!

  // Academic Calendar Events
  const calEvents = [
    { title: "SEM-V Instructional Days Begin", date: "2026-11-16", category: "INSTRUCTIONAL", description: "First day of Odd Semester classes" },
    { title: "Mid-I Examinations", date: "2027-01-11", endDate: "2027-01-16", category: "EXAM", description: "First internal assessment cycle" },
    { title: "Pongal / Sankranti Vacation", date: "2027-01-13", endDate: "2027-01-17", category: "HOLIDAY", description: "Festival holidays" },
    { title: "CampusLedger Innovate Hackathon 2027", date: "2027-01-29", endDate: "2027-01-30", category: "EVENT", description: "24-hour inter-collegiate hackathon" },
    { title: "Course Drop Deadline", date: "2027-02-05", category: "DEADLINE", description: "Last date for elective withdrawal" },
    { title: "Mid-II Examinations", date: "2027-03-08", endDate: "2027-03-13", category: "EXAM", description: "Second internal assessment cycle" },
    { title: "End Semester Examinations", date: "2027-04-05", endDate: "2027-04-20", category: "EXAM", description: "Final theory and lab exams" },
  ];
  for (const ce of calEvents) {
    await prisma.academicCalendarEvent.create({ data: ce });
  }

  // Projects & Internships
  await prisma.projectRecord.createMany({
    data: [
      {
        studentId: student1.id,
        title: "Smart Campus Energy Monitoring using IoT",
        type: "MINI_PROJECT",
        guideName: "Dr. Lakshmi Narayana",
        semesterCode: "SEM-V",
        status: "IN_PROGRESS",
      },
      {
        studentId: student1.id,
        title: "Cloud Infrastructure Intern",
        type: "INTERNSHIP",
        guideName: "Dr. Ramesh Babu",
        organization: "ApexTech Solutions, Bengaluru",
        semesterCode: "SEM-IV",
        status: "EVALUATED",
        marks: 92,
      },
      {
        studentId: student1.id,
        title: "NPTEL: Joy of Computing using Python",
        type: "MOOC",
        guideName: "Prof. Anitha Rao",
        organization: "NPTEL / SWAYAM",
        semesterCode: "SEM-IV",
        status: "EVALUATED",
        marks: 88,
      },
    ],
  });

  // Exam Schedules
  await prisma.examSchedule.createMany({
    data: [
      { courseId: courses[0].id, examType: "MID-I", date: daysFromNow(13).toISOString().slice(0, 10), startTime: "09:30", endTime: "11:30", hall: "Block A - Hall 102", seatNo: "A-14", semesterCode: "SEM-V" },
      { courseId: courses[1].id, examType: "MID-I", date: daysFromNow(14).toISOString().slice(0, 10), startTime: "09:30", endTime: "11:30", hall: "Block A - Hall 102", seatNo: "A-14", semesterCode: "SEM-V" },
      { courseId: courses[2].id, examType: "MID-I", date: daysFromNow(15).toISOString().slice(0, 10), startTime: "09:30", endTime: "11:30", hall: "Block A - Hall 105", seatNo: "B-08", semesterCode: "SEM-V" },
      { courseId: courses[3].id, examType: "MID-I", date: daysFromNow(16).toISOString().slice(0, 10), startTime: "09:30", endTime: "11:30", hall: "Block A - Hall 105", seatNo: "B-08", semesterCode: "SEM-V" },
      { courseId: courses[5].id, examType: "MID-I", date: daysFromNow(17).toISOString().slice(0, 10), startTime: "09:30", endTime: "11:30", hall: "Block C - Hall 201", seatNo: "C-12", semesterCode: "SEM-V" },
    ],
  });

  // Exam Results across 4 previous semesters for rich SGPA/CGPA progression
  const resultSeeds = [
    { semesterCode: "SEM-I", courseId: courses[0].id, internalObtained: 34, externalObtained: 50, grade: "A", gradePoint: 9, credits: 4, examMonth: "Jan 2025" },
    { semesterCode: "SEM-I", courseId: courses[1].id, internalObtained: 31, externalObtained: 44, grade: "B+", gradePoint: 8, credits: 4, examMonth: "Jan 2025" },
    { semesterCode: "SEM-II", courseId: courses[2].id, internalObtained: 33, externalObtained: 47, grade: "A", gradePoint: 9, credits: 3, examMonth: "May 2025" },
    { semesterCode: "SEM-II", courseId: courses[3].id, internalObtained: 29, externalObtained: 43, grade: "B+", gradePoint: 8, credits: 3, examMonth: "May 2025" },
    { semesterCode: "SEM-III", courseId: courses[0].id, internalObtained: 36, externalObtained: 54, grade: "O", gradePoint: 10, credits: 4, examMonth: "Dec 2025" },
    { semesterCode: "SEM-III", courseId: courses[1].id, internalObtained: 35, externalObtained: 49, grade: "A", gradePoint: 9, credits: 4, examMonth: "Dec 2025" },
    { semesterCode: "SEM-III", courseId: courses[4].id, internalObtained: 38, externalObtained: 55, grade: "O", gradePoint: 10, credits: 2, examMonth: "Dec 2025" },
    { semesterCode: "SEM-IV", courseId: courses[2].id, internalObtained: 34, externalObtained: 46, grade: "A", gradePoint: 9, credits: 3, examMonth: "May 2026" },
    { semesterCode: "SEM-IV", courseId: courses[3].id, internalObtained: 32, externalObtained: 46, grade: "B+", gradePoint: 8, credits: 3, examMonth: "May 2026" },
    { semesterCode: "SEM-IV", courseId: courses[5].id, internalObtained: 36, externalObtained: 51, grade: "A", gradePoint: 9, credits: 3, examMonth: "May 2026" },
  ];
  for (const r of resultSeeds) {
    await prisma.examResult.create({
      data: {
        studentId: student1.id,
        courseId: r.courseId,
        semesterCode: r.semesterCode,
        internalMax: 40,
        internalObtained: r.internalObtained,
        externalMax: 60,
        externalObtained: r.externalObtained,
        totalMarks: r.internalObtained + r.externalObtained,
        grade: r.grade,
        gradePoint: r.gradePoint,
        credits: r.credits,
        status: "PASS",
        examMonth: r.examMonth,
        weightageJson: JSON.stringify([
          { label: "Mid-I", weight: "15%", obtained: Math.round(r.internalObtained * 0.4), max: 15 },
          { label: "Mid-II", weight: "15%", obtained: Math.round(r.internalObtained * 0.35), max: 15 },
          { label: "Assignments", weight: "10%", obtained: Math.round(r.internalObtained * 0.25), max: 10 },
          { label: "End Semester", weight: "60%", obtained: r.externalObtained, max: 60 },
        ]),
      },
    });
  }

  // Admission Documents
  await prisma.admissionDocument.createMany({
    data: [
      { studentId: student1.id, docType: "10TH_MEMO", fileName: "SSC_Memo_24KE1A0501.pdf", fileUrl: "#sample", status: "VERIFIED", remarks: "Verified by Admissions Office" },
      { studentId: student1.id, docType: "12TH_MEMO", fileName: "Inter_Memo_24KE1A0501.pdf", fileUrl: "#sample", status: "VERIFIED", remarks: "Verified by Admissions Office" },
      { studentId: student1.id, docType: "APAAR_ID", fileName: "APAAR_Card_24KE1A0501.pdf", fileUrl: "#sample", status: "PENDING", remarks: "Awaiting final registrar check" },
      { studentId: student1.id, docType: "TC", fileName: "Transfer_Certificate.pdf", fileUrl: "#sample", status: "VERIFIED" },
    ],
  });

  // Finance: Fee Items, Transactions & Wallet
  const tuition = await prisma.feeItem.create({
    data: {
      studentId: student1.id,
      title: "Tuition Fee — SEM-V (2026-27)",
      category: "TUITION",
      semesterCode: "SEM-V",
      amount: 72000,
      paidAmount: 72000,
      dueDate: "2026-12-01",
      status: "PAID",
    },
  });
  const hostelFee = await prisma.feeItem.create({
    data: {
      studentId: student1.id,
      title: "Hostel & Mess Fee — SEM-V",
      category: "HOSTEL",
      semesterCode: "SEM-V",
      amount: 42000,
      paidAmount: 22000,
      dueDate: daysFromNow(18).toISOString().slice(0, 10),
      status: "PARTIAL",
    },
  });
  await prisma.feeItem.create({
    data: {
      studentId: student1.id,
      title: "Examination Fee — SEM-V Regular",
      category: "EXAM",
      semesterCode: "SEM-V",
      amount: 2500,
      paidAmount: 0,
      dueDate: daysFromNow(10).toISOString().slice(0, 10),
      status: "PENDING",
    },
  });

  await prisma.paymentTransaction.create({
    data: {
      feeItemId: tuition.id,
      studentId: student1.id,
      amount: 72000,
      method: "NETBANKING_SANDBOX",
      receiptNo: "CL-RCP-2026-1042",
      gatewayRef: "SBX-TXN-88412",
      signature: crypto.createHash("sha256").update("seed-1").digest("hex"),
      status: "VERIFIED",
    },
  });
  await prisma.paymentTransaction.create({
    data: {
      feeItemId: hostelFee.id,
      studentId: student1.id,
      amount: 22000,
      method: "UPI_SANDBOX",
      receiptNo: "CL-RCP-2026-1098",
      gatewayRef: "SBX-TXN-90211",
      signature: crypto.createHash("sha256").update("seed-2").digest("hex"),
      status: "VERIFIED",
    },
  });

  const wallet = await prisma.walletAccount.create({
    data: { studentId: student1.id, balance: 3500 },
  });
  await prisma.walletTransaction.create({
    data: { walletId: wallet.id, amount: 3500, type: "CREDIT", note: "Initial campus wallet deposit (Demo)" },
  });

  // Clubs & Campus Events
  const club1 = await prisma.club.create({
    data: { name: "CampusLedger Coding & AI Society", category: "TECHNICAL", coordinator: "Dr. Lakshmi Narayana", description: "Competitive programming, ML study jams, and open-source sprints." },
  });
  await prisma.club.create({
    data: { name: "CampusLedger Cultural Collective", category: "CULTURAL", coordinator: "Prof. Anitha Rao", description: "Music, dance, drama, and annual cultural festival planning." },
  });
  await prisma.club.create({
    data: { name: "CampusLedger Robotics & IoT Lab", category: "INNOVATION", coordinator: "Dr. K. Suresh", description: "Autonomous bots, drones, and embedded systems prototyping." },
  });
  await prisma.clubMembership.create({ data: { clubId: club1.id, studentId: student1.id } });

  const ev1 = await prisma.campusEvent.create({
    data: {
      title: "CampusLedger Innovate 2027 — 24-Hr Hackathon",
      category: "HACKATHON",
      clubName: "CampusLedger Coding & AI Society",
      description: "Build impactful civic-tech, healthcare, or sustainability prototypes in teams of 4.",
      venue: "Central Auditorium & Lab Block C",
      date: daysFromNow(14).toISOString().slice(0, 10),
      time: "09:00 AM",
      deadline: daysFromNow(9).toISOString().slice(0, 10),
      totalSeats: 200,
      status: "UPCOMING",
    },
  });
  await prisma.campusEvent.create({
    data: {
      title: "Full-Stack Web Engineering Workshop",
      category: "WORKSHOP",
      clubName: "CampusLedger Coding & AI Society",
      description: "Hands-on session covering Next.js App Router, Prisma ORM, and API security.",
      venue: "Seminar Hall A-108",
      date: new Date().toISOString().slice(0, 10),
      time: "02:00 PM",
      deadline: new Date().toISOString().slice(0, 10),
      totalSeats: 80,
      status: "ONGOING",
    },
  });
  await prisma.campusEvent.create({
    data: {
      title: "CampusLedger Annual TechFest 2027",
      category: "TECHNICAL",
      clubName: "CampusLedger Robotics & IoT Lab",
      description: "Paper presentations, robo-wars, circuit debugging, and project expo.",
      venue: "Main Campus Grounds",
      date: daysFromNow(32).toISOString().slice(0, 10),
      time: "09:30 AM",
      deadline: daysFromNow(25).toISOString().slice(0, 10),
      totalSeats: 500,
      status: "UPCOMING",
    },
  });
  await prisma.campusEvent.create({
    data: {
      title: "CampusLedger Cultural Carnival & Sports Meet",
      category: "CULTURAL",
      clubName: "CampusLedger Cultural Collective",
      description: "Inter-department tournaments, cultural performances, and awards ceremony.",
      venue: "CampusLedger Open Air Theatre",
      date: daysFromNow(-12).toISOString().slice(0, 10),
      time: "10:00 AM",
      deadline: daysFromNow(-16).toISOString().slice(0, 10),
      totalSeats: 400,
      status: "COMPLETED",
    },
  });
  await prisma.eventRegistration.create({
    data: { eventId: ev1.id, studentId: student1.id, status: "REGISTERED" },
  });

  // International Relations
  await prisma.internationalRequest.create({
    data: {
      studentId: student1.id,
      type: "EXCHANGE",
      country: "Germany",
      university: "RWTH Aachen (Sample Partner)",
      program: "Summer Research Exchange — 2027",
      status: "UNDER_REVIEW",
      remarks: "Initial nomination submitted to HOD.",
    },
  });

  // Transport Routes
  await prisma.transportRoute.createMany({
    data: [
      { routeNo: "R-01", name: "Chittoor — CampusLedger Campus", stopsJson: JSON.stringify(["Chittoor Bus Stand", "Palamaner", "V Kota", "CampusLedger Main Gate"]), timing: "07:15 AM - 08:50 AM", fee: 18000, seats: 48 },
      { routeNo: "R-02", name: "Gudupalle — CampusLedger Campus", stopsJson: JSON.stringify(["Gudupalle", "Shanthipuram", "Campus Cross", "CampusLedger Main Gate"]), timing: "08:00 AM - 08:55 AM", fee: 11000, seats: 40 },
      { routeNo: "R-04", name: "Main Town — CampusLedger Campus", stopsJson: JSON.stringify(["Central Station", "Palace Road", "RTC Complex", "CampusLedger Main Gate"]), timing: "08:25 AM - 08:55 AM", fee: 8500, seats: 45 },
    ],
  });

  // Service Requests
  await prisma.serviceRequest.createMany({
    data: [
      {
        applicationId: "CL-SVC-2026-0141",
        studentId: student1.id,
        category: "BONAFIDE",
        purpose: "Education Loan",
        description: "Bonafide certificate required for SBI education loan renewal.",
        assignedDept: "Academic Section",
        currentStage: "Completed — Ready to Download",
        status: "COMPLETED",
        remarks: "Signed by Academic Officer (Demo).",
      },
      {
        applicationId: "CL-SVC-2026-0192",
        studentId: student1.id,
        category: "INTERNSHIP_PERM",
        purpose: "Industrial Internship (8 Weeks)",
        description: "Permission to attend summer internship in Bengaluru.",
        assignedDept: "Department of CSE",
        currentStage: "HOD Review",
        status: "UNDER_REVIEW",
      },
    ],
  });

  // Achievements
  await prisma.achievement.create({
    data: {
      studentId: student1.id,
      title: "Finalist — State Smart India Hackathon Internal Round",
      category: "HACKATHON",
      issuer: "CampusLedger Innovation Cell",
      date: "2026-09-14",
      verified: true,
    },
  });

  // Hostel Leave Request (including one APPROVED with QR token!)
  await prisma.hostelLeaveRequest.create({
    data: {
      studentId: student1.id,
      leaveType: "HOME_LEAVE",
      visitingPlace: "Bengaluru",
      fromDate: daysFromNow(4).toISOString().slice(0, 10),
      fromTime: "16:30",
      toDate: daysFromNow(6).toISOString().slice(0, 10),
      toTime: "20:00",
      reason: "Family function at home.",
      mentorStatus: "APPROVED",
      wardenStatus: "APPROVED",
      status: "APPROVED",
      qrToken: `CL-PASS-${crypto.randomBytes(6).toString("hex").toUpperCase()}`,
      qrExpiresAt: daysFromNow(7),
      remarks: "Verified with parent over phone.",
    },
  });
  await prisma.hostelLeaveRequest.create({
    data: {
      studentId: student2.id,
      leaveType: "WEEKEND_OUTING",
      visitingPlace: "Main Town",
      fromDate: daysFromNow(2).toISOString().slice(0, 10),
      fromTime: "10:00",
      toDate: daysFromNow(2).toISOString().slice(0, 10),
      toTime: "18:00",
      reason: "Personal errands and bookstore visit.",
      mentorStatus: "PENDING",
      wardenStatus: "PENDING",
      status: "SUBMITTED",
    },
  });

  // Mess Menu
  const menuDays = [
    { day: "Monday", breakfast: "Idli, Vada, Sambar, Chutney", lunch: "Rice, Dal Tadka, Aloo Fry, Curd, Papad", snacks: "Samosa & Tea", dinner: "Chapathi, Paneer Masala, Veg Pulao" },
    { day: "Tuesday", breakfast: "Masala Dosa, Chutney, Coffee", lunch: "Rice, Sambar, Cabbage Poriyal, Rasam", snacks: "Bajji & Milk", dinner: "Jeera Rice, Rajma, Phulka" },
    { day: "Wednesday", breakfast: "Upma, Pongal, Chutney", lunch: "Veg Biryani, Raita, Boiled Egg / Paneer", snacks: "Biscuits & Tea", dinner: "Dosa, Tomato Chutney, Veg Kurma" },
    { day: "Thursday", breakfast: "Puri, Aloo Masala, Tea", lunch: "Rice, Spinach Dal, Bhindi Fry, Curd", snacks: "Puffs & Coffee", dinner: "Chapathi, Chana Masala, Rice" },
    { day: "Friday", breakfast: "Rava Dosa, Sambar, Chutney", lunch: "Lemon Rice, Curd Rice, Potato Chips", snacks: "Mirchi Bajji & Tea", dinner: "Fried Rice, Gobi Manchurian, Soup" },
    { day: "Saturday", breakfast: "Set Dosa, Veg Saagu, Coffee", lunch: "Rice, Drumstick Sambar, Beans Stir-fry", snacks: "Sundal & Tea", dinner: "Parotta, Veg Salna, Dal" },
    { day: "Sunday", breakfast: "Pesarattu, Ginger Chutney", lunch: "Special Dum Biryani, Raita, Sweet", snacks: "Cake & Tea", dinner: "Chapathi, Mixed Veg Curry, Curd Rice" },
  ];
  for (const m of menuDays) {
    await prisma.messMenu.create({ data: m });
  }

  // Hostel Complaint
  await prisma.hostelComplaint.create({
    data: {
      studentId: student1.id,
      type: "WIFI",
      summary: "Intermittent Wi-Fi signal drops on 3rd floor corridor (Block B).",
      status: "IN_PROGRESS",
      resolution: "Network team scheduled access point inspection.",
    },
  });

  // Feedback (Last 5 Tracker)
  await prisma.feedbackSubmission.createMany({
    data: [
      { studentId: student1.id, category: "COURSE", targetName: "CS301 — Data Structures", rating: 5, comments: "Clear explanations and practical examples.", isAnonymous: false, status: "SUBMITTED" },
      { studentId: student1.id, category: "COURSE", targetName: "CS302 — DBMS", rating: 4, comments: "Lab exercises are very helpful.", isAnonymous: false, status: "SUBMITTED" },
      { studentId: null, anonHash: "anon-seed-1", category: "MESS", targetName: "Hall 1 Mess", rating: 4, comments: "Breakfast quality improved this month.", isAnonymous: true, status: "SUBMITTED" },
      { studentId: null, anonHash: "anon-seed-2", category: "INFRASTRUCTURE", targetName: "Central Library Wi-Fi", rating: 4, comments: "Reading room AC works well; add more power sockets.", isAnonymous: true, status: "SUBMITTED" },
      { studentId: student1.id, category: "HEALTH_CENTRE", targetName: "Campus Clinic", rating: 5, comments: "Prompt first-aid support.", isAnonymous: false, status: "SUBMITTED" },
    ],
  });

  // Placements
  const d1 = await prisma.placementDrive.create({
    data: {
      company: "Zoho Corporation (Sample Drive)",
      role: "Software Developer",
      ctc: "₹8.4 LPA",
      location: "Chennai / Remote",
      deadline: daysFromNow(12).toISOString().slice(0, 10),
      minCgpa: 7.0,
      branchesJson: JSON.stringify(["CSE", "AI&DS", "ECE"]),
      description: "Looking for strong problem solvers proficient in DSA, databases, and web technologies.",
      status: "OPEN",
    },
  });
  await prisma.placementDrive.create({
    data: {
      company: "Infosys Specialist Programmer (Sample)",
      role: "Systems Engineer — Digital",
      ctc: "₹6.25 LPA",
      location: "Bengaluru / Hyderabad",
      deadline: daysFromNow(19).toISOString().slice(0, 10),
      minCgpa: 6.5,
      branchesJson: JSON.stringify(["CSE", "AI&DS", "ECE", "MECH"]),
      description: "Full-stack engineering track with structured onboarding training.",
      status: "OPEN",
    },
  });
  await prisma.placementDrive.create({
    data: {
      company: "TCS Ninja & Digital (Sample)",
      role: "Graduate Engineer Trainee",
      ctc: "₹7.0 LPA",
      location: "Pan India",
      deadline: daysFromNow(25).toISOString().slice(0, 10),
      minCgpa: 6.0,
      branchesJson: JSON.stringify(["CSE", "AI&DS", "ECE", "MECH"]),
      description: "Campus recruitment drive covering aptitude, coding, and technical interviews.",
      status: "OPEN",
    },
  });
  await prisma.placementApplication.create({
    data: { driveId: d1.id, studentId: student1.id, status: "SHORTLISTED", interviewDate: daysFromNow(18).toISOString().slice(0, 10) },
  });

  // Library Books & Loans
  const b1 = await prisma.book.create({
    data: { title: "Introduction to Algorithms (CLRS)", author: "Cormen, Leiserson, Rivest, Stein", isbn: "978-0262046305", publisher: "MIT Press", category: "Computer Science", totalCopies: 12, availableCopies: 8, shelf: "CS-A12" },
  });
  const b2 = await prisma.book.create({
    data: { title: "Database System Concepts", author: "Silberschatz, Korth, Sudarshan", isbn: "978-0078022159", publisher: "McGraw Hill", category: "Databases", totalCopies: 10, availableCopies: 6, shelf: "CS-B04" },
  });
  await prisma.book.create({
    data: { title: "Computer Networking: A Top-Down Approach", author: "Kurose & Ross", isbn: "978-0136681557", publisher: "Pearson", category: "Networks", totalCopies: 8, availableCopies: 5, shelf: "CS-C09" },
  });
  await prisma.book.create({
    data: { title: "Operating System Concepts", author: "Silberschatz, Galvin, Gagne", isbn: "978-1119800361", publisher: "Wiley", category: "Systems", totalCopies: 9, availableCopies: 9, shelf: "CS-D03" },
  });
  await prisma.book.create({
    data: { title: "Hands-On Machine Learning", author: "Aurelien Geron", isbn: "978-1098125974", publisher: "O'Reilly", category: "AI & ML", totalCopies: 6, availableCopies: 4, shelf: "AI-A02" },
  });

  await prisma.bookLoan.create({
    data: { bookId: b1.id, studentId: student1.id, issuedAt: daysFromNow(-10).toISOString().slice(0, 10), dueDate: daysFromNow(4).toISOString().slice(0, 10), status: "ISSUED" },
  });
  await prisma.bookLoan.create({
    data: { bookId: b2.id, studentId: student1.id, issuedAt: daysFromNow(-40).toISOString().slice(0, 10), dueDate: daysFromNow(-26).toISOString().slice(0, 10), returnedAt: daysFromNow(-27).toISOString().slice(0, 10), status: "RETURNED" },
  });

  // Announcements (covering all 5 Spotlight categories!)
  await prisma.announcement.createMany({
    data: [
      { title: "SEM-V Mid-I Examination Schedule Published", content: "Detailed timetable and hall allocations for Mid-I are now available under Examinations.", category: "ACADEMICS", pinned: true, createdById: adminUser.id },
      { title: "Minimum 75% Attendance Reminder", content: "Students below the 75% threshold should meet their faculty mentor and check the Smart Attendance Calculator.", category: "ACADEMICS", pinned: true, createdById: hodUser.id },
      { title: "CampusLedger Innovate 2027 Hackathon Registrations Open", content: "Teams of 2–4 students can register via Events & Clubs before the deadline.", category: "EVENTS", pinned: true, createdById: facultyUser.id },
      { title: "Undergraduate Research Grant Call (2026-27)", content: "Submit capstone and IoT research proposals for seed funding review.", category: "RESEARCH", createdById: principalUser.id },
      { title: "Incubation Cell Prototype Demo Day", content: "Selected student teams will pitch hardware and SaaS MVPs to industry mentors.", category: "INNOVATION", createdById: facultyUser.id },
      { title: "Campus Library Extended Hours During Exams", content: "Central Library will stay open until 10:00 PM starting next Monday.", category: "GENERAL", createdById: adminUser.id },
    ],
  });

  // Mentor Messages
  await prisma.message.createMany({
    data: [
      { fromUserId: mentorUser.id, toUserId: studentUser.id, subject: "Attendance Check — Computer Networks", body: "Hi Aarav, please attend the next 5 classes of CS303 to cross the 75% threshold before Mid-I exams. Stop by A-112 if you have OD certificates.", read: false },
      { fromUserId: facultyUser.id, toUserId: studentUser.id, subject: "Assignment 1 Review Session", body: "Optional lab doubt-clearing session on Dijkstra and Bellman-Ford will be held this Thursday at 4:00 PM.", read: true },
    ],
  });

  // Notifications
  await prisma.notification.createMany({
    data: [
      { userId: studentUser.id, title: "Low Attendance Alert: CS303", body: "Your attendance in Computer Networks is 68.8% (below 75%).", category: "ACADEMIC", link: "/academics/attendance", read: false },
      { userId: studentUser.id, title: "Assignment Due in 3 Days", body: "Shortest Path Implementation (CS301) is due soon.", category: "ACADEMIC", link: "/academics/assignments", read: false },
      { userId: studentUser.id, title: "Hostel Leave Pass Approved", body: "Your Home Leave to Bengaluru has been approved with a verifiable QR pass.", category: "HOSTEL", link: "/hostel", read: false },
      { userId: studentUser.id, title: "Exam Fee Due Soon", body: "SEM-V Regular Exam Fee (₹2,500) is pending payment.", category: "FINANCE", link: "/finance", read: true },
    ],
  });

  // Audit Log & Login History
  await prisma.auditLog.createMany({
    data: [
      { userId: adminUser.id, action: "SEED_INITIALIZED", entity: "System", details: "Initial MYCAMPUS synthetic dataset loaded" },
      { userId: hodUser.id, action: "UPDATE_THRESHOLD", entity: "SystemSetting", details: "Confirmed 75% minimum attendance policy" },
      { userId: studentUser.id, action: "LEAVE_APPROVED", entity: "HostelLeaveRequest", details: "Home leave QR pass generated" },
    ],
  });

  console.log("Seed completed successfully!");
  console.log("Demo accounts password for all 12 roles: Password@123");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
