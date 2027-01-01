"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { quote } from "@/lib/public/packages";
import Link from "next/link";
import { ArrowUpRight, Code2, Globe, PenTool, ShoppingCart, Smartphone, Wrench } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const services = [
  {
    title: "Website Development",
    description: "Responsive, fast, scalable websites tailored to your business goals.",
    deliverables: ["Business websites", "Landing pages", "Portfolio websites", "Corporate websites"],
  },
  {
    title: "Mobile App Development",
    description: "Intuitive mobile applications designed for seamless user experiences.",
    deliverables: ["Android apps", "iOS apps", "Cross-platform applications"],
  },
  {
    title: "UI/UX Design",
    description: "Research-driven interfaces that combine usability, aesthetics, and business objectives.",
    deliverables: ["Wireframes", "Prototypes", "Design systems", "Responsive interfaces"],
  },
  {
    title: "E-commerce Development",
    description: "Online stores designed to improve shopping experiences and support business growth.",
    deliverables: ["Product catalogs", "Shopping carts", "Checkout integrations", "Store management"],
  },
  {
    title: "Custom Software Development",
    description: "Tailored digital systems that simplify workflows and solve specific business problems.",
    deliverables: ["Admin dashboards", "Business portals", "APIs", "Workflow tools"],
  },
  {
    title: "Maintenance & Optimization",
    description: "Ongoing improvements that help websites stay secure, fast, and reliable.",
    deliverables: ["Bug fixes", "Performance improvements", "Technical maintenance"],
  },
] as const;

const icons = [Globe, Smartphone, PenTool, ShoppingCart, Code2, Wrench];

export function AgencyServicesSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    gsap.registerPlugin(ScrollTrigger);
    const desktopMotion = window.matchMedia("(min-width: 1024px) and (prefers-reduced-motion: no-preference)");
    let revertContext: (() => void) | undefined;

    const setupScrollEffects = () => {
      revertContext?.();
      if (!desktopMotion.matches) return;

      const context = gsap.context(() => {
        const panels = gsap.utils.toArray<HTMLElement>(".service-panel");
        const inners = gsap.utils.toArray<HTMLElement>(".service-inner");

        panels.forEach((panel, index) => {
          const inner = inners[index];
          if (index === 0 || !inner) return;

          ScrollTrigger.create({
            trigger: panel,
            start: "top 80%",
            end: "top 30%",
            scrub: 1,
            animation: gsap.fromTo(
              inner,
              { scale: 0.96, opacity: 0.7 },
              { scale: 1, opacity: 1, ease: "none" },
            ),
          });
        });
      }, section);
      revertContext = () => context.revert();
    };

    setupScrollEffects();
    desktopMotion.addEventListener("change", setupScrollEffects);
    return () => {
      desktopMotion.removeEventListener("change", setupScrollEffects);
      revertContext?.();
    };
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!("IntersectionObserver" in window)) return;

    const targets = section.querySelectorAll<HTMLElement>(".service-stack-reveal");
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        if (entry.target instanceof HTMLElement) entry.target.dataset.revealed = "true";
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });

    section.dataset.reveal = "true";
    targets.forEach((target) => observer.observe(target));
    return () => {
      observer.disconnect();
      delete section.dataset.reveal;
    };
  }, []);

  return (
    <section id="services" ref={sectionRef} className="service-stack-section" aria-labelledby="service-stack-title">
      <div className="service-stack-inner">
        <header className="service-stack-heading service-stack-reveal">
          <p>Services</p>
          <h2 id="service-stack-title">
            Everything You Need to Build Your <span>Digital Future.</span>
          </h2>
          <div>Six focused capabilities that cover the full journey — from first wireframe to long-term support.</div>
        </header>

        <div className="service-stack-list">
          {services.map((service, index) => {
            const Icon = icons[index];
            return (
              <article
                key={service.title}
                className="service-panel service-stack-reveal"
                style={{ top: `${88 + index * 24}px`, zIndex: index + 1 }}
              >
                <div className="service-inner service-stack-card">
                  <div className="service-stack-overview">
                    <span className="service-stack-icon">
                      <Icon aria-hidden="true" />
                    </span>
                    <p className="service-stack-number">{String(index + 1).padStart(2, "0")}</p>
                    <h3>{service.title}</h3>
                  </div>
                  <div className="service-stack-details">
                    <p>{service.description}</p>
                    <ul>
                      {service.deliverables.map((deliverable) => (
                        <li key={deliverable}><span />{deliverable}</li>
                      ))}
                    </ul>
                    <Link href={quote(service.title)} aria-label={`Discuss ${service.title} with our team`}>
                      Discuss this service
                      <ArrowUpRight aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
