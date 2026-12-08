import { useEffect, useLayoutEffect, useRef, useMemo, useState } from 'react';
import { ArrowLeft, ArrowUpRight, X, CheckCircle2, Target, Compass } from 'lucide-react';
import { projects, type Project } from '@/data/content';
import { Reveal } from '@/components/Reveal';
import { SectionHeading } from '@/components/Services';
import { gsap, ScrollTrigger, prefersReducedMotion } from '@/lib/animations';

const categories = ['All', 'Websites', 'Mobile Apps', 'UI/UX', 'E-commerce'] as const;

export default function Work({ onOpenProject }: { onOpenProject: (p: Project) => void }) {
  const [filter, setFilter] = useState<(typeof categories)[number]>('All');
  const gridRef = useRef<HTMLDivElement>(null);

  const visible = useMemo(
    () => (filter === 'All' ? projects : projects.filter((p) => p.category === filter)),
    [filter]
  );

  useLayoutEffect(() => {
    const el = gridRef.current;
    if (!el || prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      const wrappers = gsap.utils.toArray<HTMLElement>('.work-img-clip');
      wrappers.forEach((wrapper) => {
        const img = wrapper.querySelector('img');
        if (!img) return;
        ScrollTrigger.create({
          trigger: wrapper,
          start: 'top 82%',
          once: true,
          onEnter: () => {
            gsap.fromTo(
              wrapper,
              { clipPath: 'inset(100% 0% 0% 0%)' },
              { clipPath: 'inset(0% 0% 0% 0%)', duration: 1, ease: 'power3.out' }
            );
            gsap.fromTo(
              img,
              { scale: 1.2 },
              { scale: 1, duration: 1.3, ease: 'power3.out' }
            );
          },
        });
      });
    }, el);

    return () => ctx.revert();
  }, [filter]);

  return (
    <section id="work" className="relative bg-night-900/50 py-24 sm:py-32">
      <div className="section-shell">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            label="Selected Work"
            title={
              <>
                Selected Work. <span className="text-gradient">Thoughtfully Crafted.</span>
              </>
            }
            subtitle="Explore digital experiences built around usability, performance, and business goals."
          />
          <Reveal delay={150}>
            <div
              className="flex flex-wrap gap-2"
              role="tablist"
              aria-label="Filter projects by category"
            >
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={filter === cat}
                  onClick={() => setFilter(cat)}
                  className={`rounded-full px-4 py-2 text-sm font-medium transition-all duration-200 ${
                    filter === cat
                      ? 'bg-gradient-to-r from-brand-500 to-violet2-500 text-white shadow-md shadow-brand-500/25'
                      : 'border border-line/10 bg-line/5 text-mist-400 hover:border-line/25hover:text-mist-100'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </Reveal>
        </div>

        <div ref={gridRef} className="mt-12 grid gap-6 md:grid-cols-2">
          {visible.map((project, i) => (
            <Reveal key={project.slug} delay={(i % 2) * 100}>
              <button
                type="button"
                onClick={() => onOpenProject(project)}
                className="group block w-full overflow-hidden rounded-2xl border border-line/10 bg-night-800/70 text-left transition-all duration-300 hover:-translate-y-1 hover:border-line/25hover:shadow-2xl hover:shadow-black/40"
              >
                <div className="work-img-clip relative aspect-[16/10] overflow-hidden">
                  <img
                    src={project.image}
                    alt={project.imageAlt}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 ease-out-expo group-hover:scale-[1.04]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-night-950/85 via-night-950/10 to-transparent" />
                  <div className="absolute left-4 top-4 flex gap-2">
                    {project.badge && (
                      <span className="rounded-full bg-night-950/80 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-amber-300 ring-1 ring-amber-300/30">
                        {project.badge}
                      </span>
                    )}
                    <span className="rounded-full bg-line/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-mist-100 backdrop-blur">
                      {project.category}
                    </span>
                  </div>
                  <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3">
                    <h3 className="font-display text-xl font-semibold text-white">
                      {project.title}
                    </h3>
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-line/10 text-white opacity-0 backdrop-blur transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </div>
                </div>
                <div className="p-6">
                  <p className="text-[15px] leading-relaxed text-mist-400">
                    {project.description}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {project.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-md border border-line/10 bg-line/5 px-2.5 py-1 text-xs text-mist-300"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </button>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ProjectDetail({
  project,
  onBack,
}: {
  project: Project;
  onBack: () => void;
}) {
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = overlayRef.current;
    if (!el) return;
    el.scrollTo(0, 0);
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const focusTarget = el.querySelector<HTMLElement>('button');
    focusTarget?.focus();
    return () => {
      previouslyFocused?.focus?.();
    };
  }, [project]);

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-[60] overflow-y-auto bg-night-950/98 backdrop-blur-sm"
      style={{ animation: 'overlay-in 0.3s cubic-bezier(0.22,1,0.36,1) both' }}
    >
      <div className="section-shell py-24 sm:py-28">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-full border border-line/10 bg-line/5 px-4 py-2 text-sm font-medium text-mist-300 transition-colors duration-200 hover:border-line/25 hover:text-mist-100"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to work
        </button>

        <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_0.6fr]">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              {project.badge && (
                <span className="rounded-full bg-amber-400/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-amber-300 ring-1 ring-amber-300/30">
                  {project.badge}
                </span>
              )}
              <span className="rounded-full bg-line/5 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-mist-300 ring-1 ring-line/10">
                {project.category}
              </span>
            </div>
            <h1 className="mt-4 font-display text-[clamp(2rem,1.6rem+2vw,3rem)] font-bold tracking-tight2">
              {project.title}
            </h1>
            <p className="mt-4 max-w-2xl text-fluid-lg leading-relaxed text-mist-400">
              {project.overview}
            </p>
          </div>
          <div className="lg:pt-10">
            <div className="rounded-2xl border border-line/10 bg-night-800/70 p-6">
              <h3 className="text-sm font-semibold uppercase tracking-widest text-mist-500">
                Technology Stack
              </h3>
              <div className="mt-4 flex flex-wrap gap-2">
                {project.technologies.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-lg border border-line/10 bg-line/5 px-3 py-1.5 text-sm text-mist-200"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="relative mt-10 overflow-hidden rounded-2xl border border-line/10">
          <img
            src={project.image}
            alt={project.imageAlt}
            className="aspect-[16/8] w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-night-950/60 to-transparent" />
        </div>

        <div className="mt-12 grid gap-10 lg:grid-cols-2">
          <Reveal>
            <div className="rounded-2xl border border-line/10 bg-night-800/70 p-7">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-lg bg-red-400/10 text-red-300 ring-1 ring-red-400/20">
                  <Target className="h-5 w-5" />
                </span>
                <h2 className="font-display text-xl font-semibold">The Challenge</h2>
              </div>
              <p className="mt-4 leading-relaxed text-mist-400">{project.challenge}</p>
            </div>
          </Reveal>
          <Reveal delay={120}>
            <div className="rounded-2xl border border-line/10 bg-night-800/70 p-7">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-lg bg-brand-500/10 text-brand-300 ring-1 ring-brand-500/20">
                  <Compass className="h-5 w-5" />
                </span>
                <h2 className="font-display text-xl font-semibold">Our Approach</h2>
              </div>
              <p className="mt-4 leading-relaxed text-mist-400">{project.approach}</p>
            </div>
          </Reveal>
        </div>

        <div className="mt-10 grid gap-10 lg:grid-cols-2">
          <Reveal>
            <div className="rounded-2xl border border-line/10 bg-night-800/70 p-7">
              <h2 className="font-display text-xl font-semibold">Design Decisions</h2>
              <ul className="mt-5 space-y-3.5">
                {project.designDecisions.map((d) => (
                  <li key={d} className="flex gap-3 text-[15px] leading-relaxed text-mist-300">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-brand-400" />
                    {d}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
          <Reveal delay={120}>
            <div className="rounded-2xl border border-line/10 bg-night-800/70 p-7">
              <h2 className="font-display text-xl font-semibold">Results</h2>
              <ul className="mt-5 space-y-3.5">
                {project.results.map((r) => (
                  <li key={r} className="flex gap-3 text-[15px] leading-relaxed text-mist-300">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                    {r}
                  </li>
                ))}
              </ul>
              <p className="mt-5 rounded-lg border border-line/10 bg-line/[0.03] px-4 py-3 text-xs leading-relaxed text-mist-500">
                These are illustrative concept outcomes, not verified client results.
              </p>
            </div>
          </Reveal>
        </div>

        <div className="mt-14 rounded-2xl border border-line/10 bg-gradient-to-r from-brand-500/10 to-violet2-500/10 p-8 text-center sm:p-10">
          <h2 className="font-display text-[clamp(1.5rem,1.3rem+1vw,2rem)] font-bold">
            Have a similar project in mind?
          </h2>
          <p className="mx-auto mt-3 max-w-md text-mist-400">
            Tell us about your idea and we&apos;ll map out the next steps together.
          </p>
          <button
            type="button"
            onClick={onBack}
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-brand-500 to-violet2-500 px-7 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-500/30 transition-transform duration-200 ease-out-expo hover:scale-[1.03] active:scale-95"
          >
            <X className="h-4 w-4" />
            Close &amp; Start a Project
          </button>
        </div>
      </div>
    </div>
  );
}
