import { useLayoutEffect, useRef } from 'react';
import { processSteps } from '@/data/content';
import { SectionHeading } from '@/components/Services';
import { gsap, prefersReducedMotion } from '@/lib/animations';

export default function Process() {
  const root = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = root.current;
    if (!el || prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      const steps = gsap.utils.toArray<HTMLElement>('.process-step');
      steps.forEach((step, i) => {
        gsap.fromTo(
          step,
          { opacity: 0, y: 30, scale: 0.96 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.6,
            ease: 'power3.out',
            scrollTrigger: { trigger: step, start: 'top 88%', once: true },
            delay: (i % 6) * 0.06,
          }
        );
      });
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section id="process" ref={root} className="relative py-24 sm:py-32">
      <div className="section-shell">
        <SectionHeading
          label="Our Working Process"
          title={
            <>
              A Clear Path from <span className="text-gradient">Idea to Launch.</span>
            </>
          }
          subtitle="Six stages, each with concrete deliverables and your approval before we move on."
        />

        <div className="relative mt-16">
          <div
            aria-hidden="true"
            className="absolute left-0 right-0 top-7 hidden h-px bg-gradient-to-r from-brand-500/50 via-violet2-500/50 to-transparent lg:block"
          />
          <ol className="grid gap-10 sm:grid-cols-2 lg:grid-cols-6 lg:gap-4">
            {processSteps.map((step) => (
              <li key={step.step} className="process-step group relative lg:pt-0">
                <div className="flex items-center gap-4 lg:block">
                  <span className="relative z-10 grid h-14 w-14 shrink-0 place-items-center rounded-2xl border border-line/10 bg-night-800 font-display text-sm font-bold text-brand-400 shadow-lg shadow-black/30 transition-all duration-300 group-hover:border-brand-500/50 group-hover:text-mist-100 group-hover:shadow-brand-500/20 lg:mb-5">
                    {step.step}
                  </span>
                  <div className="lg:block">
                    <h3 className="font-display text-lg font-semibold">{step.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-mist-400">
                      {step.description}
                    </p>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
