import { CheckCircle2 } from 'lucide-react';
import { whyChooseUs } from '@/data/content';
import { Reveal } from '@/components/Reveal';

export default function WhyUs() {
  return (
    <section className="relative bg-night-900/50 py-24 sm:py-32">
      <div className="section-shell">
        <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <Reveal>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-400">
                Why Choose Us
              </p>
              <h2 className="mt-3 font-display text-[clamp(1.9rem,1.6rem+1.5vw,2.6rem)] font-bold leading-tight tracking-tight2">
                Your Vision Deserves the{' '}
                <span className="text-gradient">Right Digital Partner.</span>
              </h2>
              <p className="mt-5 max-w-md leading-relaxed text-mist-400">
                Building a digital product is a partnership. Here is what working
                with us looks like, from the first conversation to long after launch.
              </p>
            </Reveal>
          </div>

          <ul className="grid gap-4 sm:grid-cols-2">
            {whyChooseUs.map((item, i) => (
              <Reveal key={item.title} delay={(i % 2) * 90}>
                <li className="group flex h-full gap-3.5 rounded-xl border border-line/10 bg-night-800/60 p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-500/40 hover:bg-night-800/80">
                  <CheckCircle2
                    className="mt-0.5 h-5 w-5 shrink-0 text-brand-400 transition-transform duration-300 group-hover:scale-110"
                    aria-hidden="true"
                  />
                  <div>
                    <h3 className="font-semibold">{item.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-mist-400">
                      {item.description}
                    </p>
                  </div>
                </li>
              </Reveal>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
