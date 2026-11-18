// Pengiriman email lewat SMTP (Nodemailer). Dipakai untuk kode OTP password.
// Development tanpa SMTP_HOST: email tidak dikirim, isinya ditulis ke log.
import nodemailer from 'nodemailer';
import { env, isProd } from '../config/env.js';
import { logger } from '../config/logger.js';

const smtpReady = Boolean(env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS && env.MAIL_FROM);

const transporter = smtpReady
  ? nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_PORT === 465, // 465 = TLS langsung, selain itu STARTTLS
      auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
    })
  : null;

const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

function otpTemplate({ name, code, minutes }) {
  const text = [
    `Halo ${name},`,
    '',
    `Kode untuk mengatur ulang password NezTracker kamu: ${code}`,
    `Kode berlaku ${minutes} menit dan hanya bisa dipakai sekali.`,
    '',
    'Jika kamu tidak meminta kode ini, abaikan email ini. Password kamu tidak berubah.',
  ].join('\n');

  const html = `<!doctype html>
<html lang="id">
  <body style="margin:0;padding:24px;background:#F3F2EE;font-family:Arial,Helvetica,sans-serif;color:#18181B">
    <div style="max-width:440px;margin:0 auto;background:#FFFFFF;border-radius:16px;padding:32px">
      <p style="margin:0 0 4px;font-size:13px;color:#71717A">NezTracker Mahasiswa</p>
      <h1 style="margin:0 0 16px;font-size:20px">Kode reset password</h1>
      <p style="margin:0 0 16px;font-size:15px;line-height:22px">Halo ${escapeHtml(name)}, gunakan kode berikut untuk mengatur password akunmu.</p>
      <p style="margin:0 0 16px;padding:16px;border-radius:12px;background:#F3F2EE;text-align:center;font-size:32px;font-weight:bold;letter-spacing:8px;font-family:'Courier New',monospace">${code}</p>
      <p style="margin:0 0 8px;font-size:14px;color:#52525B">Kode berlaku <b>${minutes} menit</b> dan hanya bisa dipakai sekali.</p>
      <p style="margin:0;font-size:14px;color:#52525B">Jika kamu tidak meminta kode ini, abaikan email ini. Password kamu tidak berubah.</p>
    </div>
  </body>
</html>`;

  return { subject: 'Kode reset password NezTracker', text, html };
}

/** Kirim kode OTP. Melempar error jika SMTP gagal (pemanggil memutuskan responsnya). */
export async function sendOtpEmail({ to, name, code, minutes }) {
  const mail = otpTemplate({ name, code, minutes });
  if (!transporter) {
    if (isProd) throw new Error('SMTP belum dikonfigurasi');
    logger.warn({ to, code }, 'SMTP belum diatur: kode OTP tidak dikirim (hanya development)');
    return;
  }
  await transporter.sendMail({ from: env.MAIL_FROM, to, ...mail });
}
