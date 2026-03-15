import { PrismaClient, Role, FeeStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

// ── Kenya CBC Grading System ──────────────────────────────────
// EE = Exceeds Expectations (80-100)
// ME = Meets Expectations (65-79)
// AE = Approaching Expectations (50-64)
// BE = Below Expectations (0-49)
function cbcGrade(score: number): string {
  if (score >= 80) return "EE";
  if (score >= 65) return "ME";
  if (score >= 50) return "AE";
  return "BE";
}

function cbcRemark(grade: string): string {
  switch (grade) {
    case "EE": return "Exceeds Expectations – Outstanding performance";
    case "ME": return "Meets Expectations – Good performance";
    case "AE": return "Approaching Expectations – Needs improvement";
    case "BE": return "Below Expectations – Requires support";
    default: return "";
  }
}

async function main() {
  console.log("🌱 Seeding CBC School Management System...");

  // Clean up
  await prisma.userNotification.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.coCurricularActivity.deleteMany();
  await prisma.fee.deleteMany();
  await prisma.performanceMetric.deleteMany();
  await prisma.homeworkSubmission.deleteMany();
  await prisma.homework.deleteMany();
  await prisma.calendarEvent.deleteMany();
  await prisma.classSubject.deleteMany();
  await prisma.teacherSubject.deleteMany();
  await prisma.student.deleteMany();
  await prisma.parent.deleteMany();
  await prisma.teacher.deleteMany();
  await prisma.admin.deleteMany();
  await prisma.class.deleteMany();
  await prisma.subject.deleteMany();
  await prisma.user.deleteMany();

  const hashedPassword = await bcrypt.hash("password123", 10);

  // ── Admin Users ──────────────────────────────────────────────
  const superAdminUser = await prisma.user.create({
    data: {
      email: "admin@schoolms.com",
      name: "Dr. Sarah Kimani",
      password: hashedPassword,
      role: Role.SUPER_ADMIN,
      phone: "+254712345678",
      admin: { create: {} },
    },
  });

  // ── CBC Junior Secondary Subjects (Grade 7-9) ────────────────
  // Based on Kenya CBC 2024 rationalised curriculum
  const subjects = await Promise.all([
    prisma.subject.create({ data: { name: "English", code: "ENG", description: "English language and literacy" } }),
    prisma.subject.create({ data: { name: "Kiswahili", code: "KSW", description: "Kiswahili na Fasihi" } }),
    prisma.subject.create({ data: { name: "Mathematics", code: "MATH", description: "Mathematics and numeracy" } }),
    prisma.subject.create({ data: { name: "Integrated Science", code: "ISCI", description: "Science, technology and health education" } }),
    prisma.subject.create({ data: { name: "Social Studies", code: "SS", description: "Social studies and life skills education" } }),
    prisma.subject.create({ data: { name: "Religious Education", code: "CRE", description: "Christian Religious Education" } }),
    prisma.subject.create({ data: { name: "Business Studies", code: "BS", description: "Business studies and entrepreneurship" } }),
    prisma.subject.create({ data: { name: "Agriculture", code: "AGRI", description: "Agriculture, nutrition and home science" } }),
    prisma.subject.create({ data: { name: "Pre-Technical Studies", code: "PTS", description: "Pre-technical and pre-career education" } }),
    prisma.subject.create({ data: { name: "Creative Arts & Sports", code: "CAS", description: "Visual arts, performing arts and physical education" } }),
  ]);

  const [english, kiswahili, math, intScience, socialStudies, cre, business, agriculture, preTech, creativeArts] = subjects;

  // ── Teacher Users ────────────────────────────────────────────
  const teacherUser1 = await prisma.user.create({
    data: {
      email: "teacher1@schoolms.com",
      name: "Ms. Grace Wanjiku",
      password: hashedPassword,
      role: Role.TEACHER,
      phone: "+254734567890",
      teacher: {
        create: {
          employeeId: "EMP001",
          department: "Mathematics & Sciences",
          qualification: "B.Ed Mathematics",
          subjects: {
            create: [{ subjectId: math.id }, { subjectId: intScience.id }],
          },
        },
      },
    },
    include: { teacher: true },
  });

  const teacherUser2 = await prisma.user.create({
    data: {
      email: "teacher2@schoolms.com",
      name: "Mr. Peter Mwangi",
      password: hashedPassword,
      role: Role.TEACHER,
      phone: "+254745678901",
      teacher: {
        create: {
          employeeId: "EMP002",
          department: "Sciences & Agriculture",
          qualification: "B.Sc Biology, PGDE",
          subjects: {
            create: [{ subjectId: intScience.id }, { subjectId: agriculture.id }],
          },
        },
      },
    },
    include: { teacher: true },
  });

  const teacherUser3 = await prisma.user.create({
    data: {
      email: "teacher3@schoolms.com",
      name: "Mrs. Amina Hassan",
      password: hashedPassword,
      role: Role.TEACHER,
      phone: "+254756789012",
      teacher: {
        create: {
          employeeId: "EMP003",
          department: "Languages & Humanities",
          qualification: "B.A English Literature",
          subjects: {
            create: [{ subjectId: english.id }, { subjectId: kiswahili.id }],
          },
        },
      },
    },
    include: { teacher: true },
  });

  const teacherUser4 = await prisma.user.create({
    data: {
      email: "teacher4@schoolms.com",
      name: "Mr. Daniel Otieno",
      password: hashedPassword,
      role: Role.TEACHER,
      phone: "+254767890123",
      teacher: {
        create: {
          employeeId: "EMP004",
          department: "Humanities & Applied Studies",
          qualification: "B.A History & Geography",
          subjects: {
            create: [
              { subjectId: socialStudies.id },
              { subjectId: business.id },
              { subjectId: cre.id },
            ],
          },
        },
      },
    },
    include: { teacher: true },
  });

  const teacherUser5 = await prisma.user.create({
    data: {
      email: "teacher5@schoolms.com",
      name: "Ms. Joyce Auma",
      password: hashedPassword,
      role: Role.TEACHER,
      phone: "+254778901234",
      teacher: {
        create: {
          employeeId: "EMP005",
          department: "Technical & Creative Arts",
          qualification: "B.Ed Technology & Design",
          subjects: {
            create: [{ subjectId: preTech.id }, { subjectId: creativeArts.id }],
          },
        },
      },
    },
    include: { teacher: true },
  });

  // ── Classes ──────────────────────────────────────────────────
  const allSubjectIds = subjects.map((s) => ({ subjectId: s.id }));

  const class7A = await prisma.class.create({
    data: {
      name: "Grade 7A",
      grade: 7,
      section: "A",
      capacity: 40,
      room: "Room 101",
      classTeacherId: teacherUser1.teacher!.id,
      subjects: { create: allSubjectIds },
    },
  });

  const class7B = await prisma.class.create({
    data: {
      name: "Grade 7B",
      grade: 7,
      section: "B",
      capacity: 40,
      room: "Room 102",
      classTeacherId: teacherUser3.teacher!.id,
      subjects: { create: allSubjectIds },
    },
  });

  const class8A = await prisma.class.create({
    data: {
      name: "Grade 8A",
      grade: 8,
      section: "A",
      capacity: 40,
      room: "Room 201",
      classTeacherId: teacherUser2.teacher!.id,
      subjects: { create: allSubjectIds },
    },
  });

  const class8B = await prisma.class.create({
    data: {
      name: "Grade 8B",
      grade: 8,
      section: "B",
      capacity: 40,
      room: "Room 202",
      classTeacherId: teacherUser4.teacher!.id,
      subjects: { create: allSubjectIds },
    },
  });

  // ── Parent Users ─────────────────────────────────────────────
  const parentUser1 = await prisma.user.create({
    data: {
      email: "parent1@example.com",
      name: "Mr. Joseph Njoroge",
      password: hashedPassword,
      role: Role.PARENT,
      phone: "+254722345678",
      parent: { create: { occupation: "Engineer", address: "123 Westlands, Nairobi" } },
    },
    include: { parent: true },
  });

  const parentUser2 = await prisma.user.create({
    data: {
      email: "parent2@example.com",
      name: "Dr. Fatuma Ali",
      password: hashedPassword,
      role: Role.PARENT,
      phone: "+254733456789",
      parent: { create: { occupation: "Doctor", address: "45 Karen Road, Nairobi" } },
    },
    include: { parent: true },
  });

  const parentUser3 = await prisma.user.create({
    data: {
      email: "parent3@example.com",
      name: "Mr. John Kamau",
      password: hashedPassword,
      role: Role.PARENT,
      phone: "+254744567890",
      parent: { create: { occupation: "Business Owner", address: "78 Kileleshwa, Nairobi" } },
    },
    include: { parent: true },
  });

  const parentUser4 = await prisma.user.create({
    data: {
      email: "parent4@example.com",
      name: "Ms. Rose Achieng",
      password: hashedPassword,
      role: Role.PARENT,
      phone: "+254755678901",
      parent: { create: { occupation: "Teacher", address: "12 Lavington, Nairobi" } },
    },
    include: { parent: true },
  });

  // ── Students ─────────────────────────────────────────────────
  const studentsData = [
    { id: "STU001", name: "Brian Njoroge",   gender: "Male",   classId: class7A.id, parentId: parentUser1.parent!.id, dob: new Date("2011-03-15") },
    { id: "STU002", name: "Chloe Njoroge",   gender: "Female", classId: class7B.id, parentId: parentUser1.parent!.id, dob: new Date("2012-07-22") },
    { id: "STU003", name: "Omar Ali",         gender: "Male",   classId: class7A.id, parentId: parentUser2.parent!.id, dob: new Date("2011-05-10") },
    { id: "STU004", name: "Aisha Ali",        gender: "Female", classId: class8A.id, parentId: parentUser2.parent!.id, dob: new Date("2010-01-30") },
    { id: "STU005", name: "Kevin Kamau",      gender: "Male",   classId: class8B.id, parentId: parentUser3.parent!.id, dob: new Date("2010-09-18") },
    { id: "STU006", name: "Linda Kamau",      gender: "Female", classId: class7B.id, parentId: parentUser3.parent!.id, dob: new Date("2011-11-05") },
    { id: "STU007", name: "Faith Achieng",    gender: "Female", classId: class8A.id, parentId: parentUser4.parent!.id, dob: new Date("2010-04-25") },
    { id: "STU008", name: "Moses Odhiambo",   gender: "Male",   classId: class7A.id, parentId: parentUser4.parent!.id, dob: new Date("2011-08-14") },
    { id: "STU009", name: "Diana Mwangi",     gender: "Female", classId: class8B.id, parentId: parentUser1.parent!.id, dob: new Date("2010-02-28") },
    { id: "STU010", name: "Caleb Otieno",     gender: "Male",   classId: class8A.id, parentId: parentUser2.parent!.id, dob: new Date("2010-06-12") },
    { id: "STU011", name: "Purity Wangari",   gender: "Female", classId: class7A.id, parentId: parentUser3.parent!.id, dob: new Date("2011-12-01") },
    { id: "STU012", name: "Emmanuel Kiprop",  gender: "Male",   classId: class8B.id, parentId: parentUser4.parent!.id, dob: new Date("2010-07-19") },
  ];

  const students = await Promise.all(
    studentsData.map((s: typeof studentsData[0]) =>
      prisma.student.create({
        data: {
          studentId: s.id,
          name: s.name,
          gender: s.gender,
          classId: s.classId,
          parentId: s.parentId,
          dateOfBirth: s.dob,
          bloodGroup: ["A+", "B+", "O+", "AB+", "O-"][Math.floor(Math.random() * 5)],
        },
      })
    )
  );

  // ── CBC Performance Metrics ───────────────────────────────────
  // Multiple terms, multiple subjects per student
  const terms = ["Term 1 2024", "Term 2 2024", "Term 3 2024"];
  const examTypes = ["Formative Assessment 1", "Formative Assessment 2", "Summative Assessment", "End of Term"];

  const coreSubjects = [english, kiswahili, math, intScience, socialStudies, cre, business];

  for (const student of students) {
    for (const subject of coreSubjects) {
      for (const term of terms) {
        // Generate realistic score with variation per student
        const baseScore = 50 + Math.floor(Math.random() * 45);
        const score = Math.min(100, Math.max(20, baseScore + (Math.random() > 0.5 ? 5 : -5)));
        const grade = cbcGrade(score);

        await prisma.performanceMetric.create({
          data: {
            studentId: student.id,
            subjectId: subject.id,
            term,
            score,
            grade,
            maxScore: 100,
            examType: examTypes[Math.floor(Math.random() * examTypes.length)],
            remarks: cbcRemark(grade),
          },
        });
      }
    }
  }

  console.log(`✅ Created performance metrics for ${students.length} students across ${coreSubjects.length} subjects × ${terms.length} terms`);

  // ── Homework ─────────────────────────────────────────────────
  const now = new Date();
  const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const lastWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

  const homeworkList = await Promise.all([
    prisma.homework.create({
      data: {
        title: "Algebra – Linear Equations Worksheet",
        description: "Solve exercises 1–20 on page 87. Show all working steps clearly. Due tomorrow.",
        dueDate: tomorrow,
        classId: class7A.id,
        subjectId: math.id,
        teacherId: teacherUser1.teacher!.id,
        isWeekly: false,
      },
    }),
    prisma.homework.create({
      data: {
        title: "Reading Comprehension – 'A Grain of Wheat'",
        description: "Read chapters 3–4 and write a 300-word summary focusing on characterisation.",
        dueDate: nextWeek,
        classId: class7A.id,
        subjectId: english.id,
        teacherId: teacherUser3.teacher!.id,
        isWeekly: true,
      },
    }),
    prisma.homework.create({
      data: {
        title: "Photosynthesis Diagram & Notes",
        description: "Draw and fully label the process of photosynthesis including light and dark reactions.",
        dueDate: tomorrow,
        classId: class8A.id,
        subjectId: intScience.id,
        teacherId: teacherUser2.teacher!.id,
        isWeekly: false,
      },
    }),
    prisma.homework.create({
      data: {
        title: "Business Plan – Small Enterprise Project",
        description: "Draft a simple business plan for a small enterprise of your choice. Include product/service, target market, pricing and marketing strategy.",
        dueDate: nextWeek,
        classId: class8B.id,
        subjectId: business.id,
        teacherId: teacherUser4.teacher!.id,
        isWeekly: true,
      },
    }),
    prisma.homework.create({
      data: {
        title: "Kiswahili – Insha ya Mazungumzo",
        description: "Andika mazungumzo kati ya wanafunzi wawili kuhusu umuhimu wa elimu. Maneno 250-300.",
        dueDate: yesterday,
        classId: class7B.id,
        subjectId: kiswahili.id,
        teacherId: teacherUser3.teacher!.id,
        isWeekly: false,
      },
    }),
    prisma.homework.create({
      data: {
        title: "Social Studies – Kenya's Physical Features",
        description: "Draw a map of Kenya and mark five major physical features. Include a key and compass.",
        dueDate: lastWeek,
        classId: class8A.id,
        subjectId: socialStudies.id,
        teacherId: teacherUser4.teacher!.id,
        isWeekly: false,
      },
    }),
  ]);

  // Auto-create submissions for each homework
  for (const hw of homeworkList) {
    const classStudents = students.filter((s) => s.classId === hw.classId);
    for (const student of classStudents) {
      const isOverdue = new Date(hw.dueDate) < now;
      const submitted = isOverdue ? Math.random() > 0.3 : Math.random() > 0.6;
      const grade = submitted ? 50 + Math.floor(Math.random() * 45) : null;

      await prisma.homeworkSubmission.create({
        data: {
          homeworkId: hw.id,
          studentId: student.id,
          status: submitted ? (grade && grade >= 50 ? "GRADED" : "SUBMITTED") : "PENDING",
          submittedAt: submitted ? new Date(hw.dueDate.getTime() - Math.random() * 12 * 60 * 60 * 1000) : null,
          grade: grade,
          feedback: grade
            ? grade >= 80 ? "Excellent work! Keep it up."
            : grade >= 65 ? "Good effort. Review the highlighted sections."
            : grade >= 50 ? "You are on track. More practice needed."
            : "Please see me for extra support."
            : null,
        },
      });
    }
  }

  console.log(`✅ Created ${homeworkList.length} homework assignments with submissions`);

  // ── Fees ─────────────────────────────────────────────────────
  const feeStructures = [
    { term: "Term 1", academicYear: "2024", totalAmount: 45000, dueDate: new Date("2024-02-15") },
    { term: "Term 2", academicYear: "2024", totalAmount: 42000, dueDate: new Date("2024-05-31") },
    { term: "Term 3", academicYear: "2024", totalAmount: 43000, dueDate: new Date("2024-09-30") },
    { term: "Term 1", academicYear: "2025", totalAmount: 47000, dueDate: new Date("2025-02-28") },
  ];

  for (const student of students) {
    for (const fee of feeStructures) {
      const paidScenario = Math.random();
      let paidAmount = 0;
      let status: FeeStatus;

      if (paidScenario > 0.6) {
        paidAmount = fee.totalAmount;
        status = FeeStatus.PAID;
      } else if (paidScenario > 0.3) {
        paidAmount = Math.floor(fee.totalAmount * (0.3 + Math.random() * 0.5));
        status = FeeStatus.PARTIAL;
      } else if (new Date(fee.dueDate) < now) {
        paidAmount = 0;
        status = FeeStatus.OVERDUE;
      } else {
        paidAmount = 0;
        status = FeeStatus.PENDING;
      }

      await prisma.fee.create({
        data: {
          studentId: student.id,
          classId: student.classId,
          term: fee.term,
          academicYear: fee.academicYear,
          totalAmount: fee.totalAmount,
          paidAmount,
          dueDate: fee.dueDate,
          status,
          description: `${fee.term} ${fee.academicYear} – Tuition, facilities & activities`,
        },
      });
    }
  }

  console.log(`✅ Created fee records for ${students.length} students across ${feeStructures.length} terms`);

  // ── Co-Curricular Activities ──────────────────────────────────
  await prisma.coCurricularActivity.createMany({
    data: [
      { studentId: students[0].id, name: "Football Club", category: "Sports", role: "Team Captain", startDate: new Date("2024-01-15") },
      { studentId: students[0].id, name: "Mathematics Club", category: "Academic", achievement: "2nd Place – County Math Olympiad", startDate: new Date("2024-03-01") },
      { studentId: students[2].id, name: "Drama Club", category: "Performing Arts", role: "Lead Actor", startDate: new Date("2024-01-15") },
      { studentId: students[2].id, name: "Debate Club", category: "Academic", role: "Team Member", achievement: "Best Speaker", startDate: new Date("2024-02-01") },
      { studentId: students[3].id, name: "Science Club", category: "Academic", role: "Secretary", startDate: new Date("2024-01-15") },
      { studentId: students[3].id, name: "Netball Team", category: "Sports", role: "Goal Shooter", achievement: "Zone Champions", startDate: new Date("2024-01-15") },
      { studentId: students[4].id, name: "Young Entrepreneurs Club", category: "Business", role: "Chairperson", achievement: "Best Business Idea Award", startDate: new Date("2024-02-15") },
      { studentId: students[6].id, name: "Debate Club", category: "Academic", role: "Team Captain", achievement: "County Champions", startDate: new Date("2024-01-15") },
      { studentId: students[6].id, name: "Environmental Club", category: "Community Service", role: "Club Chair", startDate: new Date("2024-03-01") },
      { studentId: students[7].id, name: "Music Band", category: "Performing Arts", role: "Lead Vocalist", startDate: new Date("2024-01-15") },
      { studentId: students[10].id, name: "Swimming Team", category: "Sports", role: "Member", achievement: "School Record Holder – 100m Freestyle", startDate: new Date("2024-02-01") },
      { studentId: students[11].id, name: "Art & Design Club", category: "Creative Arts", role: "Vice Chairperson", achievement: "National Art Competition – 3rd Place", startDate: new Date("2024-01-15") },
    ],
  });

  // ── Calendar Events ──────────────────────────────────────────
  await prisma.calendarEvent.createMany({
    data: [
      {
        title: "Mathematics – Grade 7A",
        description: "Algebra: Linear Equations and Inequalities",
        startDate: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 8, 0),
        endDate: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 9, 0),
        type: "CLASS",
        classId: class7A.id,
        teacherId: teacherUser1.teacher!.id,
        color: "#3b82f6",
      },
      {
        title: "Integrated Science – Grade 8A",
        description: "Photosynthesis and Respiration",
        startDate: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 10, 0),
        endDate: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 11, 0),
        type: "CLASS",
        classId: class8A.id,
        teacherId: teacherUser2.teacher!.id,
        color: "#10b981",
      },
      {
        title: "Parent-Teacher Conference – Term 3",
        description: "Review Term 3 performance and discuss learner progress",
        startDate: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 3, 14, 0),
        endDate: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 3, 17, 0),
        type: "MEETING",
        color: "#f59e0b",
      },
      {
        title: "Nairobi National Museum Educational Trip",
        description: "Grade 8A educational trip – Social Studies field experience",
        startDate: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 7),
        endDate: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 7),
        type: "TRIP",
        allDay: true,
        classId: class8A.id,
        color: "#8b5cf6",
      },
      {
        title: "End of Term Summative Assessments",
        description: "All grades – End of Term 3 assessments",
        startDate: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 14),
        endDate: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 17),
        type: "EXAM",
        allDay: true,
        color: "#ef4444",
      },
      {
        title: "CBC Inter-School Sports Day",
        description: "Annual sports day – all grades participate",
        startDate: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 21),
        endDate: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 21),
        type: "EVENT",
        allDay: true,
        color: "#f97316",
      },
    ],
  });

  // ── Notifications ─────────────────────────────────────────────
  const notification1 = await prisma.notification.create({
    data: {
      title: "School Fees Reminder – Term 1 2025",
      message: "Dear Parent/Guardian, this is a reminder that Term 1 2025 fees of KES 47,000 are due by 28th February 2025. Kindly pay via M-PESA Paybill 123456, Account: Student ID. Contact the bursar for assistance.",
      type: "FEE",
      senderId: superAdminUser.id,
      isGlobal: true,
    },
  });

  const notification2 = await prisma.notification.create({
    data: {
      title: "Grade 8A – Museum Trip Permission Slip",
      message: "Grade 8A will attend an educational trip to Nairobi National Museum next week Friday. Please sign and return the permission slip by this Thursday. Trip cost: KES 500 (inclusive).",
      type: "TRIP",
      senderId: teacherUser3.id,
      classId: class8A.id,
      isGlobal: false,
    },
  });

  const notification3 = await prisma.notification.create({
    data: {
      title: "Mathematics Homework Due Tomorrow",
      message: "Reminder to Grade 7A parents: The Algebra Linear Equations worksheet is due tomorrow. Please ensure your child completes exercises 1-20 and shows all working.",
      type: "HOMEWORK",
      senderId: teacherUser1.id,
      classId: class7A.id,
    },
  });

  const notification4 = await prisma.notification.create({
    data: {
      title: "Term 3 Summative Assessment Schedule Released",
      message: "The End of Term 3 Summative Assessment timetable has been released. Assessments run from next week Monday to Thursday. Learners should report by 7:30 AM each day.",
      type: "ANNOUNCEMENT",
      senderId: superAdminUser.id,
      isGlobal: true,
    },
  });

  // Send notifications
  const allParents = [parentUser1, parentUser2, parentUser3, parentUser4];
  for (const parent of allParents) {
    await prisma.userNotification.create({ data: { userId: parent.id, notificationId: notification1.id } });
    await prisma.userNotification.create({ data: { userId: parent.id, notificationId: notification4.id } });
  }
  await prisma.userNotification.create({ data: { userId: parentUser2.id, notificationId: notification2.id } });
  await prisma.userNotification.create({ data: { userId: parentUser4.id, notificationId: notification2.id } });
  await prisma.userNotification.create({ data: { userId: parentUser1.id, notificationId: notification3.id } });
  await prisma.userNotification.create({ data: { userId: parentUser4.id, notificationId: notification3.id } });

  console.log("\n✅ Seeding complete!");
  console.log("\n📋 Demo Accounts (password: password123):");
  console.log("  Admin:    admin@schoolms.com");
  console.log("  Teacher:  teacher1@schoolms.com");
  console.log("  Parent:   parent1@example.com");
  console.log("\n📚 CBC Subjects seeded:");
  subjects.forEach((s) => console.log(`  - ${s.name} (${s.code})`));
  console.log("\n🏫 Classes: Grade 7A, Grade 7B, Grade 8A, Grade 8B");
  console.log(`📊 Grading: EE (80-100) | ME (65-79) | AE (50-64) | BE (0-49)`);
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
