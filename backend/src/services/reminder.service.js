import { prisma } from '../config/prisma.js';
import { logger } from '../config/logger.js';

const BATCH = 50;

const deadlineFormat = new Intl.DateTimeFormat('id-ID', {
  timeZone: 'Asia/Jakarta',
  dateStyle: 'medium',
  timeStyle: 'short',
});

// Ubah reminder milik user yang sudah jatuh tempo menjadi notifikasi in-app.
// Dipanggil setiap kali user mengambil notifikasi (frontend polling 30 detik), jadi tidak perlu cron:
// di Vercel (serverless) tidak ada proses yang hidup terus untuk menjalankan job per menit.
export async function processDueReminders(userId, now = new Date()) {
  let sent = 0;
  try {
    const due = await prisma.reminder.findMany({
      where: { isSent: false, remindAt: { lte: now }, task: { userId } },
      include: { task: { select: { title: true, dueDate: true, status: true } } },
      orderBy: { remindAt: 'asc' },
      take: BATCH,
    });

    for (const r of due) {
      await prisma.$transaction(async (tx) => {
        // Klaim reminder secara atomik agar tidak terkirim dua kali (mis. dua tab polling bersamaan)
        const claimed = await tx.reminder.updateMany({ where: { id: r.id, isSent: false }, data: { isSent: true } });
        if (!claimed.count || r.task.status === 'selesai') return;

        await tx.notification.create({
          data: {
            userId,
            reminderId: r.id,
            title: `Pengingat: ${r.task.title}`.slice(0, 150),
            message: (r.message || `Tenggat ${deadlineFormat.format(r.task.dueDate)} WIB. Jangan lupa dikerjakan!`).slice(0, 255),
            // Waktu notifikasi = waktu pengingat, walau baru diproses saat aplikasi dibuka
            createdAt: r.remindAt,
          },
        });
        sent++;
      });
    }
    if (sent) logger.info({ sent }, 'Notifikasi pengingat dibuat');
  } catch (err) {
    // Gagal memproses reminder tidak boleh menggagalkan daftar notifikasi
    logger.error({ err }, 'Proses reminder gagal');
  }
  return sent;
}
