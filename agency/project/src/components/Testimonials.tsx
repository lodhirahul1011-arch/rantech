import { Quote } from 'lucide-react';
import { Reveal } from '@/components/Reveal';
import { SectionHeading } from '@/components/Services';

const placeholders = [
  {
    quote:
      'Sample placeholder — real client testimonials will be published here once collected from completed projects.',
    name: 'Client Name',
    role: 'Role, Company',
    project: 'Project Type',
  },
  {
    quote:
      'Sample placeholder — feedback is gathered only from real clients, and appears here after their approval.',
    name: 'Client Name',
    role: 'Role, Company',
    project: 'Project Type',
  },
  {
    quote:
      'Sample placeholder — this section demonstrates the layout while the first testimonials are being collected.',
    name: 'Client Name',
    role: 'Role, Company',
    project: 'Project Type',
  },
];

export default function Testimonials() {
  return (
    <section className="relative py-24 sm:py-32">
      <div className="section-shell">
        <SectionHeading
          label="Testimonials"
          title={
            <>
              What Clients Say — <span className="text-gradient">Coming Soon.</span>
            </>
          }
          subtitle="We don't publish invented reviews. These placeholders show the layout until real client feedback is collected."
        />

        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {placeholders.map((t, i) => (
            <Reveal key={i} delay={i * 100}>
              <figure className="group relative flex h-full flex-col rounded-2xl border border-dashed border-line/15 bg-night-800/40 p-7 transition-colors duration-300 hover:border-line/25 hover:bg-night-800/60">
                <Quote className="h-6 w-6 text-mist-500 transition-colors duration-300 group-hover:text-brand-400" aria-hidden="true" />
                <blockquote className="mt-4 flex-1 text-[15px] leading-relaxed text-mist-400">
                  {t.quote}
                </blockquote>
                <figcaption className="mt-6 border-t border-line/10 pt-4">
                  <p className="font-semibold text-mist-300">{t.name}</p>
                  <p className="text-sm text-mist-500">
                    {t.role} · {t.project}
                  </p>
                </figcaption>
                <span className="absolute right-5 top-5 rounded-full bg-line/5 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-mist-500 ring-1 ring-line/10">
                  Sample
                </span>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
