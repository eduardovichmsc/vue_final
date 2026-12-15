import bcrypt from 'bcryptjs';
import type { PrismaClient } from '../src/generated/prisma/client.js';

export const DEMO_PASSWORD = 'password123';

const DAY = 24 * 60 * 60 * 1000;
const daysFromNow = (n: number) => new Date(Date.now() + n * DAY);

const employers = [
  {
    email: 'employer@demo.kz',
    fullName: 'Daniyar Omarov',
    company: {
      name: 'Steppe Soft',
      description: 'Product studio building web and mobile apps for local businesses.',
      website: 'https://steppesoft.example',
      city: 'Almaty',
      industry: 'IT',
    },
  },
  {
    email: 'nomad@demo.kz',
    fullName: 'Aliya Bekova',
    company: {
      name: 'Nomad Analytics',
      description: 'Data consulting team helping retailers understand their customers.',
      website: 'https://nomadanalytics.example',
      city: 'Astana',
      industry: 'Data',
    },
  },
  {
    email: 'altyn@demo.kz',
    fullName: 'Madina Serikova',
    company: {
      name: 'Altyn Design Studio',
      description: 'Brand identity and UI/UX design agency.',
      website: null,
      city: 'Almaty',
      industry: 'Design',
    },
  },
  {
    email: 'orda@demo.kz',
    fullName: 'Yerlan Tulegenov',
    company: {
      name: 'Orda Finance Lab',
      description: 'Fintech startup working on budgeting tools for students and families.',
      website: 'https://ordafinance.example',
      city: 'Shymkent',
      industry: 'Finance',
    },
  },
];

const students = [
  {
    email: 'student@demo.kz',
    fullName: 'Aidana Seitkali',
    profile: {
      university: 'KBTU',
      course: 3,
      specialty: 'Information Systems',
      skills: 'JavaScript,Vue,HTML,CSS,SQL',
      about: 'Third-year student looking for a frontend internship. Built several Vue pet projects.',
      githubUrl: 'https://github.com/example',
    },
  },
  {
    email: 'arman@demo.kz',
    fullName: 'Arman Zhakupov',
    profile: {
      university: 'AITU',
      course: 2,
      specialty: 'Software Engineering',
      skills: 'Python,Django,PostgreSQL',
      about: 'Backend enthusiast, competitive programming participant.',
    },
  },
  {
    email: 'dana@demo.kz',
    fullName: 'Dana Akhmetova',
    profile: {
      university: 'Narxoz University',
      course: 4,
      specialty: 'Finance',
      skills: 'Excel,Financial modeling,Power BI',
      about: 'Interested in fintech and data-driven finance.',
    },
  },
  {
    email: 'timur@demo.kz',
    fullName: 'Timur Kassymov',
    profile: {
      university: 'SDU',
      course: 1,
      specialty: 'Design',
      skills: 'Figma,Illustrator,Photoshop',
      about: 'First-year design student, eager to work on real products.',
    },
  },
  {
    email: 'aruzhan@demo.kz',
    fullName: 'Aruzhan Nurlanova',
    profile: {
      university: 'KazNU',
      course: 2,
      specialty: 'Marketing',
      skills: 'Copywriting,Canva,Instagram',
      about: 'Marketing student who runs a small university blog.',
    },
  },
];

// [companyIndex, title, field, city, format, paid, salary, deadlineInDays, createdDaysAgo]
type Row = [number, string, string, string, string, boolean, number | null, number, number];
const internships: Row[] = [
  [0, 'Frontend Developer Intern (Vue)', 'IT', 'Almaty', 'HYBRID', true, 150000, 30, 1],
  [0, 'Backend Developer Intern (Node.js)', 'IT', 'Almaty', 'ONSITE', true, 170000, 21, 2],
  [0, 'QA Engineer Intern', 'IT', 'Almaty', 'ONSITE', false, null, 14, 3],
  [0, 'Mobile Developer Intern (Flutter)', 'IT', 'Almaty', 'REMOTE', true, 140000, -5, 40],
  [0, 'HR Assistant Intern', 'HR', 'Almaty', 'ONSITE', false, null, 25, 6],
  [1, 'Junior Data Analyst Intern', 'Data', 'Astana', 'HYBRID', true, 160000, 20, 2],
  [1, 'Data Engineering Intern', 'Data', 'Astana', 'REMOTE', true, 180000, 45, 4],
  [1, 'Business Intelligence Intern', 'Data', 'Astana', 'ONSITE', false, null, -10, 50],
  [1, 'Sales Analyst Intern', 'Sales', 'Karaganda', 'ONSITE', true, 120000, 18, 7],
  [2, 'UI/UX Design Intern', 'Design', 'Almaty', 'HYBRID', true, 130000, 28, 1],
  [2, 'Graphic Design Intern', 'Design', 'Almaty', 'ONSITE', false, null, 12, 8],
  [2, 'SMM & Content Intern', 'Marketing', 'Almaty', 'REMOTE', false, null, 35, 5],
  [2, 'Motion Design Intern', 'Design', 'Almaty', 'REMOTE', true, 110000, -3, 30],
  [3, 'Financial Analyst Intern', 'Finance', 'Shymkent', 'ONSITE', true, 140000, 22, 3],
  [3, 'Fintech Product Intern', 'Finance', 'Shymkent', 'HYBRID', true, 150000, 40, 9],
  [3, 'Digital Marketing Intern', 'Marketing', 'Shymkent', 'REMOTE', false, null, 16, 10],
  [3, 'Customer Success Intern', 'Sales', 'Astana', 'REMOTE', true, 100000, 26, 11],
  [3, 'Accounting Intern', 'Finance', 'Shymkent', 'ONSITE', false, null, -1, 25],
];

const requirementsByField: Record<string, string[]> = {
  IT: ['Basic knowledge of Git', 'Understanding of HTTP and REST', 'Willingness to learn', 'No commercial experience required'],
  Data: ['Basic SQL', 'Excel or Google Sheets', 'Curiosity about data', 'No commercial experience required'],
  Design: ['Figma basics', 'A small portfolio (study projects are fine)', 'Attention to detail'],
  Marketing: ['Good written communication', 'Interest in social media', 'Creativity'],
  Finance: ['Basic accounting knowledge', 'Excel', 'Analytical thinking'],
  HR: ['Communication skills', 'Organized and responsible', 'English B1+'],
  Sales: ['Communication skills', 'Kazakh and Russian', 'Interest in business'],
};

const describe = (title: string, company: string) =>
  `${company} is looking for a motivated student for the "${title}" position. ` +
  'You will work on real tasks with a dedicated mentor, take part in team meetings and ' +
  'get feedback every week. The internship lasts 3 months with a possible job offer at the end. ' +
  'We do not require previous work experience — study and pet projects count.';

/** Wipes every table and fills the database with demo data. Idempotent. */
export async function seedDatabase(prisma: PrismaClient) {
  await prisma.notification.deleteMany();
  await prisma.favorite.deleteMany();
  await prisma.application.deleteMany();
  await prisma.internship.deleteMany();
  await prisma.company.deleteMany();
  await prisma.studentProfile.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  await prisma.user.create({
    data: { email: 'admin@demo.kz', passwordHash, role: 'ADMIN', fullName: 'Platform Admin' },
  });

  const companies = [];
  for (const e of employers) {
    const user = await prisma.user.create({
      data: {
        email: e.email,
        passwordHash,
        role: 'EMPLOYER',
        fullName: e.fullName,
        company: { create: e.company },
      },
      include: { company: true },
    });
    companies.push(user.company!);
  }

  const studentUsers = [];
  for (const s of students) {
    studentUsers.push(
      await prisma.user.create({
        data: {
          email: s.email,
          passwordHash,
          role: 'STUDENT',
          fullName: s.fullName,
          studentProfile: { create: s.profile },
        },
      }),
    );
  }

  const created = [];
  for (const [ci, title, field, city, format, paid, salary, deadline, ago] of internships) {
    const company = companies[ci];
    created.push(
      await prisma.internship.create({
        data: {
          title,
          field,
          city,
          format,
          paid,
          salary,
          deadline: daysFromNow(deadline),
          createdAt: daysFromNow(-ago),
          description: describe(title, company.name),
          requirements: requirementsByField[field].join('\n'),
          companyId: company.id,
        },
      }),
    );
  }

  // [studentIndex, internshipIndex, status]
  const apps: [number, number, string][] = [
    [0, 0, 'PENDING'],
    [0, 9, 'ACCEPTED'],
    [0, 3, 'REJECTED'],
    [0, 5, 'PENDING'],
    [1, 1, 'PENDING'],
    [1, 0, 'ACCEPTED'],
    [1, 6, 'REJECTED'],
    [2, 13, 'PENDING'],
    [2, 14, 'ACCEPTED'],
    [3, 9, 'PENDING'],
    [3, 10, 'REJECTED'],
  ];
  const responses: Record<string, string> = {
    ACCEPTED:
      'Congratulations! We would like to invite you to a short interview on Monday at 14:00. ' +
      'Please confirm by replying to hr@company.kz. Bring your laptop to show a pet project.',
    REJECTED:
      'Thank you for your interest! This time we chose a candidate with more practice in this stack. ' +
      'We encourage you to apply again in the next season.',
  };
  const ownerOf = new Map(companies.map((c) => [c.id, c.ownerId]));
  const companyName = new Map(companies.map((c) => [c.id, c.name]));
  for (const [si, ii, status] of apps) {
    const student = studentUsers[si];
    const internship = created[ii];
    const decided = status !== 'PENDING';
    await prisma.application.create({
      data: {
        studentId: student.id,
        internshipId: internship.id,
        status,
        message: `Hello! I am very interested in the ${internship.title} position and would love to learn from your team.`,
        response: decided ? responses[status] : null,
        decidedAt: decided ? daysFromNow(-1) : null,
      },
    });
    // the same notifications the API creates when a student applies and an employer decides
    await prisma.notification.create({
      data: {
        userId: ownerOf.get(internship.companyId)!,
        text: `${student.fullName} applied to ${internship.title}`,
        link: `/employer/internships/${internship.id}/applicants`,
        read: decided,
        createdAt: daysFromNow(-2),
      },
    });
    if (decided) {
      await prisma.notification.create({
        data: {
          userId: student.id,
          text: `${companyName.get(internship.companyId)} ${status === 'ACCEPTED' ? 'accepted' : 'rejected'} your application to ${internship.title}`,
          link: '/student/applications',
          createdAt: daysFromNow(-1),
        },
      });
    }
  }

  await prisma.favorite.createMany({
    data: [
      { studentId: studentUsers[0].id, internshipId: created[1].id },
      { studentId: studentUsers[0].id, internshipId: created[6].id },
    ],
  });
}
