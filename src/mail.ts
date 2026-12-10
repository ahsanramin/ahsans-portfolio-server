import nodemailer from "nodemailer";
import type { Message } from "./store.js";

/**
 * Optional SMTP contact-email notification.
 * Active only when SMTP_HOST, SMTP_USER, SMTP_PASS and CONTACT_RECEIVER_EMAIL
 * are set. Otherwise it skips gracefully — the message is still saved and
 * visible in the dashboard Messages inbox.
 */
export async function notifyNewMessage(message: Message): Promise<void> {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, CONTACT_RECEIVER_EMAIL } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS || !CONTACT_RECEIVER_EMAIL) return;
  try {
    const port = Number(SMTP_PORT || 587);
    const transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port,
      secure: port === 465,
      auth: { user: SMTP_USER, pass: SMTP_PASS },
    });
    await transporter.sendMail({
      from: `"Portfolio Contact" <${SMTP_USER}>`,
      to: CONTACT_RECEIVER_EMAIL,
      replyTo: message.email,
      subject: `[Portfolio] ${message.subject}`,
      text: `New contact message from your portfolio website.\n\nName: ${message.name}\nEmail: ${message.email}\nSubject: ${message.subject}\nDate: ${message.createdAt}\n\n${message.body}`,
    });
    console.log("📧 Contact notification email sent.");
  } catch (err) {
    console.error("Contact notification email failed (message still saved):", err instanceof Error ? err.message : err);
  }
}
