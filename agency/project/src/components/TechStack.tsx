import { techStack } from '@/data/content';
import { Reveal } from '@/components/Reveal';
import { SectionHeading } from '@/components/Services';

const groupIcons: Record<string, string> = {
  Frontend: '◆',
  Backend: '⬢',
  Database: '▣',
  Mobile: '❖',
  Design: '✦',
};

export default function TechStack() {
  return (
    <section className="relative bg-night-900/50 py-24 sm:py-32">
      <div className="section-shell">
        <SectionHeading
          label="Technology Stack"
          title={
            <>
              The Right Tools for <span className="text-gradient">Every Build.</span>
            </>
          }
          subtitle="Proven technologies chosen to fit each project — deployment and hosting are recommended based on your requirements."
        />

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {techStack.map((group, i) => (
            <Reveal key={group.group} delay={(i % 3) * 100}>
              <div className="group h-full rounded-2xl border border-line/10 bg-night-800/60 p-7 transition-all duration-300 hover:border-line/25 hover:bg-night-800/80">
                <div className="flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="grid h-10 w-10 place-items-center rounded-lg bg-brand-500/10 text-lg text-brand-400 transition-transform duration-300 group-hover:scale-110"
                  >
                    {groupIcons[group.group]}
                  </span>
                  <h3 className="font-display text-lg font-semibold">{group.group}</h3>
                </div>
                <div className="mt-5 flex flex-wrap gap-2">
                  {group.items.map((item) => (
                    <span
                      key={item}
                      className="rounded-lg border border-line/10 bg-line/5 px-3.5 py-2 text-sm font-medium text-mist-200 transition-colors duration-200 hover:border-brand-500/40 hover:text-mist-100"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
