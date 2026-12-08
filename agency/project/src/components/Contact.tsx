import { useState, type FormEvent } from 'react';
import { CheckCircle2, Loader2, Send, TriangleAlert } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { sendInquiryEmail } from '@/lib/email';
import { services, budgetRanges, timelines, brand } from '@/data/content';
import { Reveal } from '@/components/Reveal';

type FormState = {
  name: string;
  company: string;
  email: string;
  phone: string;
  service: string;
  budget: string;
  timeline: string;
  message: string;
};

type Errors = Partial<Record<keyof FormState, string>>;

const initialForm: FormState = {
  name: '',
  company: '',
  email: '',
  phone: '',
  service: '',
  budget: '',
  timeline: '',
  message: '',
};

const inputClass =
  'w-full rounded-lg border border-line/10 bg-line/[0.04] px-4 py-3 text-[15px] text-mist-100 placeholder:text-mist-500 outline-none transition-all duration-200 hover:border-line/20 focus:border-brand-500/60 focus:bg-line/[0.06]';

function Field({
  label,
  htmlFor,
  required,
  error,
  children,
}: {
  label: string;
  htmlFor: string;
  required?: boolean;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-2 block text-sm font-medium text-mist-300">
        {label}
        {required && <span className="ml-1 text-brand-400">*</span>}
      </label>
      {children}
      {error && (
        <p id={`${htmlFor}-error`} role="alert" className="mt-1.5 text-sm text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}

export default function Contact() {
  const [form, setForm] = useState<FormState>(initialForm);
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [honeypot, setHoneypot] = useState('');

  const set = (key: keyof FormState) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    setErrors((err) => ({ ...err, [key]: undefined }));
  };

  const validate = (): Errors => {
    const errs: Errors = {};
    if (!form.name.trim()) errs.name = 'Please enter your name.';
    if (!form.email.trim()) {
      errs.email = 'Please enter your email address.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errs.email = 'Please enter a valid email address.';
    }
    if (!form.service) errs.service = 'Please select a service.';
    if (!form.message.trim()) {
      errs.message = 'Please describe your project.';
    } else if (form.message.trim().length < 20) {
      errs.message = 'Please add a little more detail (at least 20 characters).';
    }
    return errs;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (honeypot) return;

    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) {
      const firstKey = Object.keys(errs)[0];
      document.getElementById(`${firstKey}`)?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        name: form.name.trim(),
        company: form.company.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        service: form.service,
        budget: form.budget,
        timeline: form.timeline,
        message: form.message.trim(),
      };

      let emailFailed = false;
      try {
        await sendInquiryEmail(payload);
      } catch {
        emailFailed = true;
      }

      const { error } = await supabase.from('project_inquiries').insert({
        name: payload.name,
        company: payload.company || null,
        email: payload.email,
        phone: payload.phone || null,
        service: payload.service,
        budget: payload.budget || null,
        timeline: payload.timeline || null,
        message: payload.message,
      });
      if (error) throw error;

      setSubmitted(true);
      if (emailFailed) {
        setSubmitError(
          'Your inquiry was saved, but the email notification failed. Please also reach us directly by email or WhatsApp.'
        );
      }
    } catch {
      setSubmitError(
        'Something went wrong sending your inquiry. Please try again, or reach us directly by email or WhatsApp.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const waHref = `https://wa.me/${brand.whatsapp.number}?text=${encodeURIComponent(
    brand.whatsapp.message
  )}`;

  return (
    <section id="contact" className="relative bg-night-900/50 py-24 sm:py-32">
      <div className="section-shell">
        <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div>
            <Reveal>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-400">
                Contact
              </p>
              <h2 className="mt-3 font-display text-[clamp(1.9rem,1.6rem+1.5vw,2.6rem)] font-bold leading-tight tracking-tight2">
                Have a Project in Mind? <span className="text-gradient">Let&apos;s Build It.</span>
              </h2>
              <p className="mt-5 leading-relaxed text-mist-400">
                Tell us about your idea, your goals, and what you want to achieve.
                We&apos;ll discuss the next steps.
              </p>
            </Reveal>

            <Reveal delay={100}>
              <div className="mt-8 space-y-3">
                <a
                  href={`mailto:${brand.email}`}
                  className="group flex items-center gap-4 rounded-xl border border-line/10 bg-night-800/60 p-4 transition-all duration-200 hover:border-brand-500/40 hover:bg-night-800/80"
                >
                  <span className="grid h-11 w-11 place-items-center rounded-lg bg-brand-500/15 text-brand-400 ring-1 ring-inset ring-line/10 transition-transform duration-200 group-hover:scale-105">
                    <Send className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-medium text-mist-500">Email us</p>
                    <p className="font-medium text-mist-100">{brand.email}</p>
                  </div>
                </a>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-4 rounded-xl border border-line/10 bg-night-800/60 p-4 transition-all duration-200 hover:border-emerald-500/40 hover:bg-night-800/80"
                >
                  <span className="grid h-11 w-11 place-items-center rounded-lg bg-emerald-500/15 text-emerald-400 ring-1 ring-inset ring-line/10 transition-transform duration-200 group-hover:scale-105">
                    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
                      <path d="M12.04 2a9.9 9.9 0 0 0-8.5 14.96L2 22l5.18-1.5A9.9 9.9 0 1 0 12.04 2Zm5.8 14.06c-.24.68-1.4 1.3-1.94 1.35-.5.05-.98.24-3.3-.7-2.78-1.1-4.53-3.94-4.67-4.12-.13-.19-1.1-1.48-1.1-2.82 0-1.34.7-2 .95-2.27.25-.27.55-.34.73-.34h.53c.17 0 .4-.06.62.48.24.58.8 2 .87 2.14.07.14.12.3.02.49-.1.19-.15.3-.29.48l-.44.5c-.14.15-.3.31-.13.6.17.29.75 1.24 1.6 2 1.1.98 2.03 1.29 2.32 1.43.29.15.46.12.63-.07.17-.19.72-.84.91-1.13.19-.29.38-.24.64-.14.26.09 1.65.78 1.94.92.29.15.48.21.55.34.07.12.07.7-.17 1.38Z" />
                    </svg>
                  </span>
                  <div>
                    <p className="text-sm font-medium text-mist-500">WhatsApp</p>
                    <p className="font-medium text-mist-100">Chat with us directly</p>
                  </div>
                </a>
              </div>
              <p className="mt-6 text-sm leading-relaxed text-mist-500">
                Based {brand.location.toLowerCase()} · Available {brand.hours.toLowerCase()}
              </p>
            </Reveal>
          </div>

          <Reveal delay={150}>
            <div className="rounded-2xl border border-line/10 bg-night-800/70 p-6 shadow-2xl shadow-black/30 sm:p-8">
              {submitted ? (
                <div className="flex min-h-[28rem] flex-col items-center justify-center text-center">
                  <span className="grid h-16 w-16 place-items-center rounded-full bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30">
                    <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
                  </span>
                  <h3 className="mt-6 font-display text-2xl font-bold">Inquiry Sent</h3>
                  <p className="mt-3 max-w-sm leading-relaxed text-mist-400">
                    Thank you, {form.name.split(' ')[0]}. Your project inquiry has been
                    received — we&apos;ll get back to you at {form.email} to discuss the
                    next steps.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setForm(initialForm);
                      setSubmitted(false);
                    }}
                    className="mt-8 rounded-full border border-line/15 bg-line/5 px-6 py-2.5 text-sm font-semibold text-mist-100 transition-all duration-200 hover:border-line/30 hover:bg-line/10"
                  >
                    Send another inquiry
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field label="Name" htmlFor="name" required error={errors.name}>
                      <input
                        id="name"
                        type="text"
                        autoComplete="name"
                        value={form.name}
                        onChange={set('name')}
                        aria-invalid={!!errors.name}
                        aria-describedby={errors.name ? 'name-error' : undefined}
                        placeholder="Jane Smith"
                        className={inputClass}
                      />
                    </Field>
                    <Field label="Business or Company" htmlFor="company">
                      <input
                        id="company"
                        type="text"
                        autoComplete="organization"
                        value={form.company}
                        onChange={set('company')}
                        placeholder="Optional"
                        className={inputClass}
                      />
                    </Field>
                    <Field label="Email Address" htmlFor="email" required error={errors.email}>
                      <input
                        id="email"
                        type="email"
                        autoComplete="email"
                        value={form.email}
                        onChange={set('email')}
                        aria-invalid={!!errors.email}
                        aria-describedby={errors.email ? 'email-error' : undefined}
                        placeholder="jane@company.com"
                        className={inputClass}
                      />
                    </Field>
                    <Field label="Phone or WhatsApp" htmlFor="phone">
                      <input
                        id="phone"
                        type="tel"
                        autoComplete="tel"
                        value={form.phone}
                        onChange={set('phone')}
                        placeholder="Optional"
                        className={inputClass}
                      />
                    </Field>
                    <Field label="Service Required" htmlFor="service" required error={errors.service}>
                      <select
                        id="service"
                        value={form.service}
                        onChange={set('service')}
                        aria-invalid={!!errors.service}
                        aria-describedby={errors.service ? 'service-error' : undefined}
                        className={`${inputClass} appearance-none ${form.service ? '' : 'text-mist-500'}`}
                      >
                        <option value="" disabled className="bg-night-800">
                          Select a service
                        </option>
                        {services.map((s) => (
                          <option key={s.id} value={s.title} className="bg-night-800">
                            {s.title}
                          </option>
                        ))}
                      </select>
                    </Field>
                    <Field label="Estimated Budget" htmlFor="budget">
                      <select
                        id="budget"
                        value={form.budget}
                        onChange={set('budget')}
                        className={`${inputClass} appearance-none ${form.budget ? '' : 'text-mist-500'}`}
                      >
                        <option value="" className="bg-night-800">
                          Select a range
                        </option>
                        {budgetRanges.map((b) => (
                          <option key={b} value={b} className="bg-night-800">
                            {b}
                          </option>
                        ))}
                      </select>
                    </Field>
                    <div className="sm:col-span-2">
                      <Field label="Project Timeline" htmlFor="timeline">
                        <select
                          id="timeline"
                          value={form.timeline}
                          onChange={set('timeline')}
                          className={`${inputClass} appearance-none ${form.timeline ? '' : 'text-mist-500'}`}
                        >
                          <option value="" className="bg-night-800">
                            Select a timeline
                          </option>
                          {timelines.map((t) => (
                            <option key={t} value={t} className="bg-night-800">
                              {t}
                            </option>
                          ))}
                        </select>
                      </Field>
                    </div>
                    <div className="sm:col-span-2">
                      <Field
                        label="Project Description"
                        htmlFor="message"
                        required
                        error={errors.message}
                      >
                        <textarea
                          id="message"
                          rows={5}
                          value={form.message}
                          onChange={set('message')}
                          aria-invalid={!!errors.message}
                          aria-describedby={errors.message ? 'message-error' : undefined}
                          placeholder="Tell us about your idea, your goals, and anything else that helps us understand the project."
                          className={`${inputClass} resize-y`}
                        />
                      </Field>
                    </div>
                  </div>

                  <div className="hidden" aria-hidden="true">
                    <label htmlFor="website-url">Leave this field empty</label>
                    <input
                      id="website-url"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={honeypot}
                      onChange={(e) => setHoneypot(e.target.value)}
                    />
                  </div>

                  {submitError && (
                    <div
                      role="alert"
                      className="mt-5 flex items-start gap-3 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300"
                    >
                      <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                      {submitError}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-brand-500 to-violet2-500 px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-brand-500/30 transition-all duration-200 ease-out-expo hover:scale-[1.01] active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:scale-100"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        Sending…
                      </>
                    ) : (
                      <>
                        Send Project Inquiry
                        <Send className="h-4 w-4" aria-hidden="true" />
                      </>
                    )}
                  </button>
                  <p className="mt-4 text-center text-xs leading-relaxed text-mist-500">
                    Your details are stored securely and used only to respond to your
                    inquiry.
                  </p>
                </form>
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
