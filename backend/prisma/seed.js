// Seeder: 8 mata kuliah Senin-Kamis (docs/ERD.md) + akun admin dari .env
import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const COURSES = [
  { id: 1, courseName: 'Bahasa Indonesia', dayOfWeek: 'Senin', startTime: '08:00', endTime: '09:40' },
  { id: 2, courseName: 'Organisasi dan Arsitektur Komputer', dayOfWeek: 'Senin', startTime: '10:00', endTime: '12:30' },
  { id: 3, courseName: 'Literasi Digital', dayOfWeek: 'Selasa', startTime: '08:00', endTime: '09:40' },
  { id: 4, courseName: 'Pembentukkan Karakter', dayOfWeek: 'Selasa', startTime: '10:00', endTime: '11:40' },
  { id: 5, courseName: 'Matematika Komputer', dayOfWeek: 'Rabu', startTime: '08:00', endTime: '10:30' },
  { id: 6, courseName: 'Dasar-Dasar Pemrograman', dayOfWeek: 'Rabu', startTime: '13:00', endTime: '15:30' },
  { id: 7, courseName: 'Sistem Operasi', dayOfWeek: 'Kamis', startTime: '08:00', endTime: '10:30' },
  { id: 8, courseName: 'Desain UI/UX', dayOfWeek: 'Kamis', startTime: '13:00', endTime: '15:30' },
];

async function main() {
  for (const c of COURSES) {
    await prisma.course.upsert({ where: { id: c.id }, update: c, create: c });
  }
  await prisma.$executeRawUnsafe(`SELECT setval(pg_get_serial_sequence('courses', 'id'), 8)`);
  console.log(`✓ ${COURSES.length} mata kuliah`);

  const { ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    console.log('• ADMIN_EMAIL / ADMIN_PASSWORD kosong, akun admin dilewati');
    return;
  }
  const strong = ADMIN_PASSWORD.length >= 8 && /[a-z]/.test(ADMIN_PASSWORD) && /[A-Z]/.test(ADMIN_PASSWORD) && /\d/.test(ADMIN_PASSWORD);
  if (!strong) throw new Error('ADMIN_PASSWORD harus ≥8 karakter dengan huruf besar, huruf kecil, dan angka');

  const email = ADMIN_EMAIL.trim().toLowerCase();
  await prisma.user.upsert({
    where: { email },
    update: { role: 'admin' },
    create: {
      email,
      name: ADMIN_NAME || 'Administrator',
      role: 'admin',
      passwordHash: await bcrypt.hash(ADMIN_PASSWORD, 12),
      emailVerifiedAt: new Date(), // dibuat pemilik sistem dari .env
    },
  });
  console.log(`✓ Admin ${email}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
