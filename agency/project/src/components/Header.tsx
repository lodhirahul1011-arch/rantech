import { useEffect, useRef, useState } from 'react';
import { useScrollLock } from '@/lib/useScrollLock';
import { useTheme } from '@/lib/useTheme';
import { HomeIcon } from '@/components/HomeIcon';

const navigation = [
  { title: 'Home', link: '#home' },
  { title: 'About Us', link: '#about' },
  { title: 'Services', link: '#services' },
  { title: 'Blogs', link: '#work' },
  { title: 'Career', link: '#process' },
  { title: 'Offers', link: '#contact' },
  { title: 'Contact Us', link: '#contact' },
];

export default function Header() {
  const [active, setActive] = useState('#home');
  const [open, setOpen] = useState(false);
  const details = useRef<HTMLDetailsElement>(null);
  const { theme, toggle } = useTheme();

  useEffect(() => {
    const observed = [...new Set(navigation.map((item) => item.link.slice(1)))];
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(`#${entry.target.id}`);
        });
      },
      { rootMargin: '-40% 0px -55% 0px' }
    );
    observed.forEach((id) => {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    });
    return () => observer.disconnect();
  }, []);

  useScrollLock(open);

  const closeMenu = () => {
    details.current?.removeAttribute('open');
    setOpen(false);
  };

  return (
    <header className="home-header">
      <div className="home-header-inner">
        <a href="#home" className="home-logo" aria-label="RanRek Technologies home">
          RanRek Technologies
        </a>
        <nav aria-label="Main navigation" className="home-desktop-nav">
          {navigation.map((item) => (
            <a
              key={item.title}
              href={item.link}
              className={active === item.link ? 'is-current' : undefined}
              aria-current={active === item.link ? 'page' : undefined}
            >
              {item.title}
            </a>
          ))}
        </nav>
        <div className="home-nav-actions">
          <button
            type="button"
            className="home-theme"
            onClick={toggle}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            <HomeIcon name={theme === 'dark' ? 'sun' : 'moon'} />
          </button>
        </div>
        <details
          className="home-mobile-menu"
          ref={details}
          onToggle={(event) => setOpen(event.currentTarget.open)}
          onKeyDown={(event) => {
            if (event.key === 'Escape') {
              closeMenu();
              details.current?.querySelector('summary')?.focus();
            }
          }}
        >
          <summary aria-label="Toggle navigation">
            <span />
            <span />
            <span />
          </summary>
          <nav aria-label="Mobile navigation">
            {navigation.map((item) => (
              <a href={item.link} key={item.title} onClick={closeMenu}>
                {item.title}
              </a>
            ))}
          </nav>
        </details>
      </div>
    </header>
  );
}
