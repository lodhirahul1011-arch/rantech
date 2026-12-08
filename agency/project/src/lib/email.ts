import emailjs from '@emailjs/browser';

const SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID ?? '';
const TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID ?? '';
const PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY ?? '';

export type InquiryEmail = {
  name: string;
  company: string;
  email: string;
  phone: string;
  service: string;
  budget: string;
  timeline: string;
  message: string;
};

export async function sendInquiryEmail(data: InquiryEmail): Promise<void> {
  if (!SERVICE_ID || !TEMPLATE_ID || !PUBLIC_KEY) {
    throw new Error('Email is not configured yet.');
  }
  await emailjs.send(
    SERVICE_ID,
    TEMPLATE_ID,
    {
      from_name: data.name,
      company: data.company || '—',
      reply_to: data.email,
      phone: data.phone || '—',
      service: data.service,
      budget: data.budget || '—',
      timeline: data.timeline || '—',
      message: data.message,
    },
    { publicKey: PUBLIC_KEY }
  );
}
