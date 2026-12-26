import { createInterface } from 'node:readline/promises';
import { eq, sql } from 'drizzle-orm';
import { db } from './index';
import { assignments, courses, user as userTable } from './schema';

const emailArgIndex = process.argv.indexOf('--email');
const email =
  emailArgIndex >= 0 ? process.argv[emailArgIndex + 1]?.trim().toLowerCase() : undefined;

if (!email) {
  console.error('Usage: bun run db:seed -- --email <email>');
  process.exit(1);
}

const [targetUser] = await db
  .select({ id: userTable.id, email: userTable.email })
  .from(userTable)
  .where(eq(userTable.email, email));

if (!targetUser) {
  console.error(`No user found with email "${email}". The seeder does not create users.`);
  process.exit(1);
}

const host = (() => {
  try {
    return new URL(process.env.DATABASE_URL ?? '').hostname || 'unknown';
  } catch {
    return 'unknown';
  }
})();

const rl = createInterface({ input: process.stdin, output: process.stdout });
const answer = await rl.question(`Seed data for "${targetUser.email}" into ${host}? Type "yes": `);
rl.close();

if (answer.trim().toLowerCase() !== 'yes') {
  console.log('Aborted.');
  process.exit(1);
}

const userId = targetUser.id;
const courseId = 'seed_course_nanam_sawit';
const seedCover = 'var(--course-cover-red)';

const courseRows = [
  {
    id: courseId,
    userId,
    code: '6767',
    name: 'Nanam Sawit',
    sks: 1,
    lecturerName: 'Dr. Budi Santoso',
    room: 'Ruang A.101',
    status: 'aktif',
    semester: 1,
    cover: seedCover,
  },
  {
    id: 'seed_course_bakar_ubi',
    userId,
    code: '6768',
    name: 'Bakar Ubi',
    sks: 3,
    lecturerName: 'Prof. Siti Rahma',
    room: 'Lab B.204',
    status: 'aktif',
    semester: 2,
    cover: 'var(--course-cover-green)',
  },
  {
    id: 'seed_course_siram_kaktus',
    userId,
    code: '6769',
    name: 'Siram Kaktus',
    sks: 2,
    lecturerName: 'Rina Wijaya, M.Kom.',
    room: 'dimana ajalah',
    status: 'aktif',
    semester: 3,
    cover: 'var(--course-cover-blue)',
  },
];

await db
  .insert(courses)
  .values(courseRows)
  .onConflictDoUpdate({
    target: courses.id,
    set: {
      cover: sql`excluded.cover_url`,
      lecturerName: sql`excluded.lecturer_name`,
      room: sql`excluded.room`,
    },
  });

const assignmentRows = [
  {
    id: 'seed_assignment_aqua',
    userId,
    courseId: 'seed_course_nanam_sawit',
    title: 'Tugas 1 - Analisis Tanah',
    notes: 'Revisi bab 1-2, tambah tabel pengamatan.',
    taskUrl: 'https://example.com/tugas/analisis-tanah',
    status: 'done',
    priority: 'low',
    dueAt: new Date('2026-10-10T16:59:00Z'),
    reminderAt: null,
    submittedAt: new Date('2026-10-09T14:20:00Z'),
    grade: 100,
  },
  {
    id: 'seed_assignment_hauk',
    userId,
    courseId: 'seed_course_nanam_sawit',
    title: 'Presentasi kelompok',
    notes: 'Bikin 10 slide + pembagian pembicara.',
    taskUrl: 'https://example.com/tugas/presentasi',
    status: 'in_progress',
    priority: 'medium',
    dueAt: new Date('2026-12-22T16:59:00Z'),
    reminderAt: new Date('2026-12-21T09:00:00Z'),
    submittedAt: null,
    grade: null,
  },
  {
    id: 'seed_assignment_jlasdf',
    userId,
    courseId: 'seed_course_nanam_sawit',
    title: 'Laporan praktikum lapangan',
    notes: null,
    taskUrl: null,
    status: 'todo',
    priority: 'high',
    dueAt: new Date('2026-12-28T16:59:00Z'),
    reminderAt: null,
    submittedAt: null,
    grade: null,
  },
  {
    id: 'seed_assignment_jadigini',
    userId,
    courseId: 'seed_course_nanam_sawit',
    title: 'Tugas opsional - esai bebas',
    notes: 'Belum ditentukan, tunggu arahan dosen.',
    taskUrl: null,
    status: 'todo',
    priority: null,
    dueAt: null,
    reminderAt: null,
    submittedAt: null,
    grade: null,
  },
  {
    id: 'seed_assignment_lagu',
    userId,
    courseId: 'seed_course_bakar_ubi',
    title: 'Kuis mingguan',
    notes: 'Materi bab 3-4, 20 soal pilihan ganda.',
    taskUrl: 'https://example.com/kuis/mingguan',
    status: 'done',
    priority: 'medium',
    dueAt: new Date('2026-11-05T16:59:00Z'),
    reminderAt: null,
    submittedAt: new Date('2026-11-04T10:00:00Z'),
    grade: 80,
  },
  {
    id: 'seed_assignment_akua',
    userId,
    courseId: 'seed_course_bakar_ubi',
    title: 'Proyek mini - olah data',
    notes: 'Dataset sudah dibagikan, tinggal bersihkan dan buat grafik.',
    taskUrl: 'https://example.com/tugas/olah-data',
    status: 'in_progress',
    priority: 'urgent',
    dueAt: new Date('2026-12-24T16:59:00Z'),
    reminderAt: new Date('2026-12-23T08:00:00Z'),
    submittedAt: null,
    grade: null,
  },
  {
    id: 'seed_assignment_essay_ubi',
    userId,
    courseId: 'seed_course_bakar_ubi',
    title: 'Esai 2000 kata',
    notes: null,
    taskUrl: null,
    status: 'todo',
    priority: 'low',
    dueAt: new Date('2027-01-05T16:59:00Z'),
    reminderAt: null,
    submittedAt: null,
    grade: null,
  },
  {
    id: 'seed_assignment_praktikum_ubi',
    userId,
    courseId: 'seed_course_bakar_ubi',
    title: 'Praktikum laboratorium',
    notes: 'Laporan sudah dikumpulkan lewat drive.',
    taskUrl: null,
    status: 'done',
    priority: 'high',
    dueAt: new Date('2026-11-20T16:59:00Z'),
    reminderAt: null,
    submittedAt: new Date('2026-11-19T12:30:00Z'),
    grade: 92.5,
  },
  {
    id: 'seed_assignment_gweraaw',
    userId,
    courseId: 'seed_course_siram_kaktus',
    title: 'Koreksi tugas sebelumnya',
    notes: 'Koreksi ulang bagian yang salah.',
    taskUrl: null,
    status: 'done',
    priority: null,
    dueAt: new Date('2026-10-30T16:59:00Z'),
    reminderAt: null,
    submittedAt: new Date('2026-10-29T18:00:00Z'),
    grade: 20,
  },
  {
    id: 'seed_assignment_kuis_kaktus',
    userId,
    courseId: 'seed_course_siram_kaktus',
    title: 'Kuis kilat - bab 5',
    notes: 'Belajar ulang slide minggu lalu.',
    taskUrl: 'https://example.com/kuis/kilat',
    status: 'in_progress',
    priority: 'urgent',
    dueAt: new Date('2026-12-21T16:59:00Z'),
    reminderAt: new Date('2026-12-20T19:00:00Z'),
    submittedAt: null,
    grade: null,
  },
  {
    id: 'seed_assignment_resume_kaktus',
    userId,
    courseId: 'seed_course_siram_kaktus',
    title: 'Resume materi minggu ini',
    notes: 'Minimal 2 halaman, sertakan referensi.',
    taskUrl: null,
    status: 'todo',
    priority: 'medium',
    dueAt: new Date('2026-12-31T16:59:00Z'),
    reminderAt: null,
    submittedAt: null,
    grade: null,
  },
  {
    id: 'seed_assignment_presentasi_kaktus',
    userId,
    courseId: 'seed_course_siram_kaktus',
    title: 'Presentasi kelompok akhir',
    notes: 'Presentasi kelompok, durasi 15 menit.',
    taskUrl: null,
    status: 'done',
    priority: 'high',
    dueAt: new Date('2026-12-01T16:59:00Z'),
    reminderAt: null,
    submittedAt: new Date('2026-11-30T15:00:00Z'),
    grade: 88,
  },
];

await db
  .insert(assignments)
  .values(assignmentRows)
  .onConflictDoUpdate({
    target: assignments.id,
    set: {
      courseId: sql`excluded.course_id`,
      title: sql`excluded.title`,
      notes: sql`excluded.notes`,
      taskUrl: sql`excluded.task_url`,
      status: sql`excluded.status`,
      priority: sql`excluded.priority`,
      dueAt: sql`excluded.due_at`,
      reminderAt: sql`excluded.reminder_at`,
      submittedAt: sql`excluded.submitted_at`,
      grade: sql`excluded.grade`,
    },
  });

console.log(
  `Seeded ${courseRows.length} courses and ${assignmentRows.length} assignments for ${targetUser.email}.`,
);
console.log('Existing seed rows were updated in place.');
