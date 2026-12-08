import { useEffect, useRef, useState } from 'react';
import { HomeIcon } from '@/components/HomeIcon';
import { DashboardPreview } from '@/components/DashboardPreview';
import { ranrekHero } from '@/data/ranrek-home-content';

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(true);
  const item = ranrekHero.items[active];

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (paused || hovered || focused || reducedMotion) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) {
        setActive((current) => (current + 1) % ranrekHero.items.length);
      }
    }, 6500);
    return () => window.clearInterval(timer);
  }, [paused, hovered, focused, reducedMotion]);

  useEffect(() => {
    if (reducedMotion || !window.matchMedia('(pointer: fine)').matches) return;
    const element = root.current;
    if (!element) return;
    let frame = 0;
    const move = (event: PointerEvent) => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => {
        const bounds = element.getBoundingClientRect();
        const x = (event.clientX - bounds.left) / bounds.width;
        const y = (event.clientY - bounds.top) / bounds.height;
        stage.current?.style.setProperty('--ry', `${(x - 0.5) * 2}deg`);
        stage.current?.style.setProperty('--rx', `${(0.5 - y) * 1.5}deg`);
      });
    };
    const reset = () => {
      stage.current?.style.setProperty('--rx', '0deg');
      stage.current?.style.setProperty('--ry', '0deg');
    };
    element.addEventListener('pointermove', move);
    element.addEventListener('pointerleave', reset);
    return () => {
      window.cancelAnimationFrame(frame);
      element.removeEventListener('pointermove', move);
      element.removeEventListener('pointerleave', reset);
    };
  }, [reducedMotion]);

  const choose = (index: number) => {
    setActive(index);
    setPaused(true);
  };

  return (
    <section className="home-hero" id="home" ref={root} aria-labelledby="home-headline">
      <div className="home-hero-content">
        <p className="home-tagline">
          <span />
          <span>Rooted in Values. Driven by Technology.</span>
        </p>
        <h1 id="home-headline" className="home-headline">
          <span>{ranrekHero.title}</span>
          <span className="home-accent">{ranrekHero.subtitle}</span>
        </h1>
        <p className="home-intro">{ranrekHero.body}</p>
        <div className="home-ctas">
          {ranrekHero.buttons.map((button) => (
            <a
              key={button.label}
              href={button.href}
              className={`home-cta ${button.variant === 'primary' ? 'home-cta-primary' : 'home-cta-secondary'}`}
            >
              {button.label}
              <span>
                <HomeIcon />
              </span>
            </a>
          ))}
        </div>
        <ul className="home-highlights">
          {ranrekHero.highlights.map((highlight) => (
            <li key={highlight}>
              <span>
                <HomeIcon name="check" />
              </span>
              {highlight}
            </li>
          ))}
        </ul>
      </div>

      <div
        className="home-showcase"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocusCapture={() => setFocused(true)}
        onBlurCapture={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
        }}
      >
        <div className="home-service-intro" aria-live={paused ? 'polite' : 'off'}>
          <span className="home-service-icon">
            <HomeIcon name={item.icon} />
          </span>
          <div>
            <h2>{item.title}</h2>
            <p>{item.body}</p>
          </div>
        </div>
        <div className="home-stage" ref={stage}>
          <div
            className="home-board"
            role="tabpanel"
            id="home-service-panel"
            aria-labelledby={`home-service-tab-${active}`}
            key={active}
          >
            <DashboardPreview item={item} companyName="RanRek Technologies" />
          </div>
          <div className="home-floating home-service-card" aria-hidden="true">
            <div className="home-window-dots">
              <i />
              <i />
              <i />
            </div>
            <div className="home-floating-title">
              <HomeIcon name="sparkle" />
              <strong>{item.subtitle}</strong>
            </div>
            {ranrekHero.items.map((service, index) => (
              <div className={`home-mini-service ${active === index ? 'is-active' : ''}`} key={service.title}>
                <span>
                  <HomeIcon name={service.icon} />
                </span>
                <p>{service.title}</p>
                <HomeIcon />
              </div>
            ))}
          </div>
          <div className="home-floating home-workflow-card" aria-hidden="true">
            <div className="home-window-dots">
              <i />
              <i />
              <i />
            </div>
            <div className="home-floating-title">
              <HomeIcon name={item.icon} />
              <strong>{item.preview.workflowTitle}</strong>
            </div>
            {item.preview.workflow.map((step, index) => (
              <div className="home-workflow-step" key={step}>
                <span>{String(index + 1).padStart(2, '0')}</span>
                <p>{step}</p>
                <HomeIcon name="check" />
              </div>
            ))}
          </div>
          <div className="home-floating home-assistant-card" aria-hidden="true">
            <div className="home-window-dots">
              <i />
              <i />
              <i />
            </div>
            <div className="home-floating-title">
              <HomeIcon name="sparkle" />
              <strong>{item.preview.assistantTitle}</strong>
            </div>
            <p className="home-question">{item.preview.assistantQuestion}</p>
            <div className="home-answer">
              <span>
                <HomeIcon name="sparkle" />
              </span>
              <p>{item.preview.assistantAnswer}</p>
            </div>
          </div>
        </div>
        <p className="home-preview-caption">{item.preview.caption}</p>
        <div className="home-carousel-controls">
          <div
            role="tablist"
            aria-label="Service previews"
            className="home-service-tabs"
            onKeyDown={(event) => {
              const current = Number(
                (event.target as HTMLElement).closest('button')?.dataset.index ?? active
              );
              const count = ranrekHero.items.length;
              const next =
                event.key === 'ArrowRight'
                  ? (current + 1) % count
                  : event.key === 'ArrowLeft'
                    ? (current - 1 + count) % count
                    : event.key === 'Home'
                      ? 0
                      : event.key === 'End'
                        ? count - 1
                        : -1;
              if (next >= 0) {
                event.preventDefault();
                choose(next);
                document.getElementById(`home-service-tab-${next}`)?.focus();
              }
            }}
          >
            {ranrekHero.items.map((service, index) => (
              <button
                role="tab"
                data-index={index}
                id={`home-service-tab-${index}`}
                aria-selected={active === index}
                aria-controls="home-service-panel"
                tabIndex={active === index ? 0 : -1}
                key={service.title}
                type="button"
                onClick={() => choose(index)}
                className={active === index ? 'is-current' : ''}
              >
                <HomeIcon name={service.icon} />
                <span>{service.title}</span>
                <i />
              </button>
            ))}
          </div>
          <button
            type="button"
            className="home-playback"
            aria-label={paused || reducedMotion ? 'Play service previews' : 'Pause service previews'}
            disabled={reducedMotion}
            onClick={() => setPaused((value) => !value)}
          >
            {paused || reducedMotion ? '▶' : 'Ⅱ'}
          </button>
        </div>
      </div>
    </section>
  );
}
