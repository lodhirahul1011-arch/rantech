import { useLayoutEffect, useRef } from 'react';
import { Globe, Smartphone, PenTool, ShoppingCart, Code2, Wrench, ArrowUpRight } from 'lucide-react';
import { services } from '@/data/content';
import { Reveal } from '@/components/Reveal';
import { gsap, ScrollTrigger, prefersReducedMotion } from '@/lib/animations';

const icons = [Globe, Smartphone, PenTool, ShoppingCart, Code2, Wrench];

function SectionHeading({
  label,
  title,
  subtitle,
}: {
  label: string;
  title: React.ReactNode;
  subtitle?: string;
}) {
  return (
    <Reveal className="max-w-2xl">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-400">
        {label}
      </p>
      <h2 className="mt-3 font-display text-[clamp(1.9rem,1.6rem+1.5vw,2.6rem)] font-bold leading-tight tracking-tight2">
        {title}
      </h2>
      {subtitle && <p className="mt-4 text-fluid-lg leading-relaxed text-mist-400">{subtitle}</p>}
    </Reveal>
  );
}

export { SectionHeading };

export default function Services() {
  const sectionRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = sectionRef.current;
    if (!el || prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      const panels = gsap.utils.toArray<HTMLElement>('.service-panel');
      const inners = gsap.utils.toArray<HTMLElement>('.service-inner');

      panels.forEach((panel, i) => {
        if (i === 0) return;
        const inner = inners[i];
        ScrollTrigger.create({
          trigger: panel,
          start: 'top 80%',
          end: 'top 30%',
          scrub: 1,
          animation: gsap.fromTo(
            inner,
            { scale: 0.96, opacity: 0.7 },
            { scale: 1, opacity: 1, ease: 'none' }
          ),
        });
      });
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section id="services" ref={sectionRef} className="relative py-24 sm:py-32">
      <div className="section-shell">
        <SectionHeading
          label="Services"
          title={
            <>
              Everything You Need to Build Your{' '}
              <span className="text-gradient">Digital Future.</span>
            </>
          }
          subtitle="Six focused capabilities that cover the full journey — from first wireframe to long-term support."
        />

        {/* Desktop: overlapping sticky panels */}
        <div className="mt-14 hidden lg:block" style={{ paddingBottom: '4rem' }}>
          <div className="space-y-[2.5rem]">
            {services.map((service, i) => {
              const Icon = icons[i];
              return (
                <div
                  key={service.id}
                  className="service-panel sticky"
                  style={{ top: `${88 + i * 24}px`, zIndex: i + 1 }}
                >
                  <div className="service-inner overflow-hidden rounded-[1.5rem] border border-line/10 bg-night-800 p-10 shadow-2xl shadow-black/30">
                    <div className="grid items-center gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-12">
                      <div>
                        <span className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-brand-500/20 to-violet2-500/20 text-brand-400 ring-1 ring-inset ring-line/10">
                          <Icon className="h-7 w-7" aria-hidden="true" />
                        </span>
                        <p className="mt-5 font-display text-sm font-semibold uppercase tracking-widest text-mist-500">
                          0{i + 1}
                        </p>
                        <h3 className="mt-1 font-display text-[clamp(1.5rem,1.3rem+1vw,2rem)] font-semibold tracking-tight2">
                          {service.title}
                        </h3>
                      </div>
                      <div className="lg:border-l lg:border-line/10 lg:pl-12">
                        <p className="text-fluid-base leading-relaxed text-mist-400">
                          {service.description}
                        </p>
                        <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-3">
                          {service.deliverables.map((d) => (
                            <li
                              key={d}
                              className="flex items-center gap-2.5 text-sm text-mist-300"
                            >
                              <span className="h-1.5 w-1.5 rounded-full bg-brand-400" />
                              {d}
                            </li>
                          ))}
                        </ul>
                        <a
                          href="#contact"
                          className="mt-7 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-400 transition-colors duration-200 hover:text-brand-300"
                          aria-label={`Explore ${service.title}`}
                        >
                          Explore Service
                          <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Mobile: vertical cards */}
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:hidden">
          {services.map((service, i) => {
            const Icon = icons[i];
            return (
              <Reveal key={service.id} delay={(i % 2) * 100}>
                <article className="group relative flex h-full flex-col rounded-2xl border border-line/10 bg-night-800/60 p-7 transition-all duration-300 hover:-translate-y-1 hover:border-brand-500/40 hover:bg-night-700/60 hover:shadow-xl hover:shadow-brand-500/10">
                  <span className="grid h-12 w-12 place-items-center rounded-xl bg-gradient-to-br from-brand-500/20 to-violet2-500/20 text-brand-400 ring-1 ring-inset ring-line/10 transition-colors group-hover:from-brand-500/30 group-hover:to-violet2-500/30">
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <h3 className="mt-5 font-display text-xl font-semibold">
                    {service.title}
                  </h3>
                  <p className="mt-2.5 text-[15px] leading-relaxed text-mist-400">
                    {service.description}
                  </p>
                  <ul className="mt-5 space-y-2">
                    {service.deliverables.map((d) => (
                      <li
                        key={d}
                        className="flex items-center gap-2.5 text-sm text-mist-300"
                      >
                        <span className="h-1 w-1 rounded-full bg-brand-400" />
                        {d}
                      </li>
                    ))}
                  </ul>
                  <a
                    href="#contact"
                    className="mt-auto inline-flex items-center gap-1.5 pt-6 text-sm font-semibold text-brand-400 transition-colors duration-200 hover:text-brand-300"
                    aria-label={`Explore ${service.title}`}
                  >
                    Explore Service
                    <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </a>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
