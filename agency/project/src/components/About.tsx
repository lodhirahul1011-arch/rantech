import { useLayoutEffect, useRef } from 'react';
import { ArrowRight, HeartHandshake, MessageSquare, Rocket, ShieldCheck, Sparkles } from 'lucide-react';
import { Reveal } from '@/components/Reveal';
import { SectionHeading } from '@/components/Services';
import { gsap, ScrollTrigger, prefersReducedMotion } from '@/lib/animations';

const principles = [
  {
    icon: Sparkles,
    title: 'User-first design',
    description: 'Interfaces start from what people need, not what looks impressive in a deck.',
  },
  {
    icon: ShieldCheck,
    title: 'Clean, maintainable code',
    description: 'Work that stays easy to change, extend, and hand over.',
  },
  {
    icon: MessageSquare,
    title: 'Transparent communication',
    description: 'You hear about progress and problems early — never at the last minute.',
  },
  {
    icon: HeartHandshake,
    title: 'Business-focused solutions',
    description: 'Every feature is justified by the value it creates for your business.',
  },
  {
    icon: Rocket,
    title: 'Quality and reliability',
    description: 'Tested, polished, and dependable from day one.',
  },
];

export default function About() {
  const root = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = root.current;
    if (!el || prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      const clip = el.querySelector('.about-img-clip');
      const img = el.querySelector('.about-img-clip img');
      if (clip && img) {
        gsap.set(clip, { clipPath: 'inset(100% 0% 0% 0%)' });
        gsap.set(img, { scale: 1.2 });
        ScrollTrigger.create({
          trigger: clip,
          start: 'top 80%',
          once: true,
          onEnter: () => {
            gsap.to(clip, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'power3.out' });
            gsap.to(img, { scale: 1, duration: 1.4, ease: 'power3.out' });
          },
        });
      }
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section id="about" ref={root} className="relative py-24 sm:py-32">
      <div className="section-shell">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <Reveal>
            <div className="relative">
              <div
                aria-hidden="true"
                className="absolute -inset-4 rounded-[2rem] bg-gradient-to-br from-brand-500/15 to-violet2-500/15 blur-2xl"
              />
              <div className="about-img-clip relative overflow-hidden rounded-2xl border border-line/10 shadow-2xl shadow-black/40">
                <img
                  src="https://images.pexels.com/photos/3182800/pexels-photo-3182800.jpeg?auto=compress&cs=tinysrgb&h=650&w=940"
                  alt="Our team collaborating in a modern creative workspace"
                  loading="lazy"
                  className="about-img relative aspect-[4/3] w-full object-cover"
                />
              </div>
              <div className="absolute -bottom-6 -right-4 hidden rounded-2xl border border-line/10 bg-night-800/95 px-6 py-5 shadow-xl shadow-black/40 backdrop-blur sm:block">
                <p className="font-display text-2xl font-bold text-gradient">Small Details.</p>
                <p className="font-display text-2xl font-bold">Big Digital Impact.</p>
              </div>
            </div>
          </Reveal>

          <div>
            <SectionHeading
              label="About Us"
              title={
                <>
                  Small Details. <span className="text-gradient">Big Digital Impact.</span>
                </>
              }
            />
            <Reveal delay={100}>
              <p className="mt-5 leading-relaxed text-mist-400">
                {`We're a digital development agency focused on building useful, accessible, high-performance products — websites, mobile apps, and custom software that people genuinely enjoy using.`}
              </p>
              <p className="mt-4 leading-relaxed text-mist-400">
                Our mission is simple: be the digital partner ambitious businesses keep. That
                means honest advice, visible progress, and work we&apos;re proud to put our name on.
              </p>
            </Reveal>

            <div className="mt-8 space-y-4">
              {principles.map((p, i) => (
                <Reveal key={p.title} delay={i * 70}>
                  <div className="group flex gap-4 rounded-xl border border-line/10 bg-night-800/50 p-4 transition-all duration-300 hover:border-line/20 hover:bg-night-800/70">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-gradient-to-br from-brand-500/20 to-violet2-500/20 text-brand-400 ring-1 ring-inset ring-line/10 transition-transform duration-200 group-hover:scale-105">
                      <p.icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="font-semibold">{p.title}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-mist-400">
                        {p.description}
                      </p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>

            <Reveal delay={200}>
              <a
                href="#contact"
                className="group mt-8 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-brand-500 to-violet2-500 px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-brand-500/30 transition-transform duration-200 ease-out-expo hover:scale-[1.03] active:scale-95"
              >
                Work With Us
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </a>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
