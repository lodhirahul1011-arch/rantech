import nodemailer from "nodemailer";

export async function sendCode(email: string, code: string) {
  const host = process.env.SMTP_HOST;
  const from = process.env.SMTP_FROM;
  if (!host || !from) throw new Error("Email delivery is not configured.");
  const transport = nodemailer.createTransport({
    host,
    port: Number(process.env.SMTP_PORT || 465),
    secure: process.env.SMTP_SECURE !== "false",
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD } : undefined,
    connectionTimeout: 10000,
    socketTimeout: 10000,
    // STARTTLS is mandatory when not using implicit TLS.
    requireTLS: process.env.SMTP_SECURE === "false",
  });
  await transport.sendMail({
    from, to: email, subject: "Your RanRek admin verification code",
    text: `Your verification code is ${code}. It expires in 5 minutes. Do not share this code.`,
  });
}