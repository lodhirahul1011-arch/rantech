import { useEffect, useState } from 'react';
import { useScrollLock } from '@/lib/useScrollLock';
import SmoothScroll from '@/components/SmoothScroll';
import Header from '@/components/Header';
import Hero from '@/components/Hero';
import Services from '@/components/Services';
import Work, { ProjectDetail } from '@/components/Work';
import About from '@/components/About';
import WhyUs from '@/components/WhyUs';
import Process from '@/components/Process';
import TechStack from '@/components/TechStack';
import Testimonials from '@/components/Testimonials';
import Faq from '@/components/Faq';
import Contact from '@/components/Contact';
import Footer from '@/components/Footer';
import type { Project } from '@/data/content';
import './ranrek-home.css';

export default function App() {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  useScrollLock(!!selectedProject);

  useEffect(() => {
    if (!selectedProject) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedProject(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedProject]);

  return (
    <SmoothScroll>
      <div className="ranrek-site min-h-screen bg-night-950">
        <a
          href="#home"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[70] focus:rounded-lg focus:bg-brand-500 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
        >
          Skip to content
        </a>
        <Header />
        <main>
          <Hero />
          <Services />
          <Work onOpenProject={setSelectedProject} />
          <About />
          <WhyUs />
          <Process />
          <TechStack />
          <Testimonials />
          <Faq />
          <Contact />
        </main>
        <Footer />
        {selectedProject && (
          <ProjectDetail
            project={selectedProject}
            onBack={() => setSelectedProject(null)}
          />
        )}
      </div>
    </SmoothScroll>
  );
}
