import { useState } from 'react';
import { Plus } from 'lucide-react';
import { faqs } from '@/data/content';
import { Reveal } from '@/components/Reveal';
import { SectionHeading } from '@/components/Services';

export default function Faq() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="relative py-24 sm:py-32" aria-labelledby="faq-heading">
      <div className="section-shell">
        <SectionHeading
          label="FAQ"
          title={
            <>
              Questions, <span className="text-gradient">Answered Honestly.</span>
            </>
          }
        />

        <div className="mx-auto mt-12 max-w-3xl space-y-3">
          {faqs.map((faq, i) => {
            const open = openIndex === i;
            return (
              <Reveal key={faq.question} delay={i * 50}>
                <div
                  className={`overflow-hidden rounded-xl border transition-colors duration-300 ${
                    open
                      ? 'border-brand-500/40 bg-night-800/80'
                      : 'border-line/10 bg-night-800/50 hover:border-line/20'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenIndex(open ? null : i)}
                    aria-expanded={open}
                    aria-controls={`faq-panel-${i}`}
                    id={`faq-button-${i}`}
                    className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                  >
                    <span className="font-medium text-mist-100">{faq.question}</span>
                    <span
                      className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border border-line/10 text-mist-300 transition-all duration-300 ${
                        open ? 'rotate-45 border-brand-500/50 bg-brand-500/10 text-brand-400' : ''
                      }`}
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </button>
                  <div
                    id={`faq-panel-${i}`}
                    role="region"
                    aria-labelledby={`faq-button-${i}`}
                    className={`grid transition-[grid-template-rows] duration-300 ease-out ${
                      open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="px-6 pb-6 text-[15px] leading-relaxed text-mist-400">
                        {faq.answer}
                      </p>
                    </div>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
