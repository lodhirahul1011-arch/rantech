import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion =
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export { gsap, ScrollTrigger, prefersReducedMotion };

export const EASE_OUT = 'power3.out';
export const EASE_INOUT = 'power2.inOut';

export function revealUp(
  target: gsap.TweenTarget,
  opts: gsap.TweenVars = {}
) {
  if (prefersReducedMotion) {
    gsap.set(target, { opacity: 1, y: 0 });
    return;
  }
  gsap.fromTo(
    target,
    { opacity: 0, y: 30 },
    {
      opacity: 1,
      y: 0,
      duration: 0.8,
      ease: EASE_OUT,
      ...opts,
    }
  );
}

export function staggerReveal(
  targets: gsap.TweenTarget,
  opts: gsap.TweenVars = {}
) {
  if (prefersReducedMotion) {
    gsap.set(targets, { opacity: 1, y: 0 });
    return;
  }
  gsap.fromTo(
    targets,
    { opacity: 0, y: 28 },
    {
      opacity: 1,
      y: 0,
      duration: 0.75,
      ease: EASE_OUT,
      stagger: 0.08,
      ...opts,
    }
  );
}

export function imageMaskReveal(
  img: HTMLElement,
  wrapper: HTMLElement,
  opts: gsap.TweenVars = {}
) {
  if (prefersReducedMotion) {
    gsap.set(wrapper, { clipPath: 'inset(0% 0% 0% 0%)' });
    gsap.set(img, { scale: 1 });
    return;
  }
  gsap.set(wrapper, { clipPath: 'inset(100% 0% 0% 0%)' });
  gsap.set(img, { scale: 1.15 });
  gsap.to(wrapper, {
    clipPath: 'inset(0% 0% 0% 0%)',
    duration: 1.1,
    ease: EASE_OUT,
    ...opts,
  });
  gsap.to(img, {
    scale: 1,
    duration: 1.4,
    ease: EASE_OUT,
    ...opts,
  });
}

export function parallax(
  target: HTMLElement,
  amount = 0.15,
  stOpts: ScrollTrigger.Vars = {}
) {
  if (prefersReducedMotion) return;
  gsap.to(target, {
    yPercent: -amount * 100,
    ease: 'none',
    scrollTrigger: {
      trigger: target,
      start: 'top bottom',
      end: 'bottom top',
      scrub: true,
      ...stOpts,
    },
  });
}

export function sectionReveal(
  trigger: HTMLElement,
  selectors: { heading?: string; subtitle?: string; items?: string },
  stagger = 0.08
) {
  const q = gsap.utils.selector(trigger);
  if (selectors.heading) revealUp(q(selectors.heading), { scrollTrigger: { trigger, start: 'top 80%' } });
  if (selectors.subtitle)
    revealUp(q(selectors.subtitle), {
      scrollTrigger: { trigger, start: 'top 78%' },
      delay: 0.1,
    });
  if (selectors.items) {
    const items = q(selectors.items);
    if (items.length) {
      staggerReveal(items, {
        scrollTrigger: { trigger, start: 'top 75%' },
        stagger,
      });
    }
  }
}
