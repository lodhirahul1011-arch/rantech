"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { PublicHomeData } from "@/lib/home/store";
import { youtubeId } from "@/lib/home/youtube";
type StorySection = NonNullable<PublicHomeData["testimonials"]>;
export function HomeTestimonials({ section }: { section: StorySection }) {
  const [active, setActive] = useState(0), [selected, setSelected] = useState<StorySection["items"][number] | null>(null);
  const modal = useRef<HTMLDialogElement>(null), trigger = useRef<HTMLButtonElement>(null);
  const review = section.items[active % Math.max(1, section.items.length)];
  const video = section.mediaMode === "video" ? youtubeId(review?.link ?? "") : null;
  useEffect(() => {
    if (!selected) return;
    const dialog = modal.current;
    if (!dialog) return;
    dialog.showModal();
    const opener = trigger.current;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previous; if (dialog.open) dialog.close(); opener?.focus(); };
  }, [selected]);
  // Hide the section entirely until real testimonials exist in the CMS,
  // rather than showing a "testimonials will appear here" placeholder.
  if (!section.items.length) return null;
  return <section className="home-testimonials" aria-labelledby="home-testimonials-title"><div className="home-stories-inner">
    <header className="home-stories-heading"><p className="home-stories-eyebrow">{section.highlights[0]}</p><h2 id="home-testimonials-title">{section.title}</h2>{section.subtitle && <p>{section.subtitle}</p>}</header>
    <div className="home-testimonials-grid">
      <div className="home-testimonial-media">{video ? <iframe key={video} src={"https://www.youtube-nocookie.com/embed/" + video} title={review?.title || section.title} loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" /> : section.image ? <Image src={section.image} alt={section.highlights[3] || "RanRek Technologies client stories"} fill sizes="(max-width: 760px) 90vw, 55vw" unoptimized={section.image.startsWith("/api/media/")} /> : null}</div>
      <div className="home-review-column">
        <article className="home-review-card" aria-live="polite">
          {review ? <>
            <div className="home-review-avatar">{review.image ? <Image src={review.image} alt={review.title} loading="lazy" fill sizes="88px" unoptimized={review.image.startsWith("/api/media/")} /> : <span>{review.title.slice(0, 1)}</span>}</div>
            <h3>{review.title}</h3>{review.subtitle && <p className="home-review-role">{review.subtitle}</p>}
            <div className="home-review-quote"><blockquote>{review.body.length > 210 ? review.body.slice(0, 210).trimEnd() + "?" : review.body}</blockquote>
              <button ref={trigger} type="button" className="home-review-read" onClick={() => setSelected(review)}>{section.highlights[1]}</button>
            </div>
          </> : <p className="home-review-empty">{section.body}</p>}
        </article>
        {section.items.length > 1 && <div className="home-review-dots" role="group" aria-label="Testimonials">{section.items.map((item, i) => <button key={i} type="button" aria-label={item.title} aria-pressed={active === i} className={active === i ? "is-active" : ""} onClick={() => setActive(i)} />)}</div>}
      </div>
    </div>
    <dialog ref={modal} className="home-review-dialog" aria-labelledby="home-review-dialog-title" onClose={() => setSelected(null)} onClick={e => { if (e.target === e.currentTarget) modal.current?.close(); }}>
      {selected && <div className="home-review-dialog-content"><button type="button" className="home-review-close" onClick={() => modal.current?.close()}>{section.highlights[2]} <span aria-hidden="true">?</span></button><h3 id="home-review-dialog-title">{selected.title}</h3><p className="home-review-role">{selected.subtitle}</p><div className="home-review-full">{selected.body.split(/\n\s*\n/).map((p, i) => <p key={i}>{p}</p>)}</div></div>}
    </dialog>
  </div></section>;
}
