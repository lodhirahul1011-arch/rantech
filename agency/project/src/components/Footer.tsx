import { Instagram, Linkedin, MessageCircle, Twitter } from 'lucide-react';
import { HomeIcon } from '@/components/HomeIcon';
import { footerColumns, footerLinks, footerServices } from '@/data/ranrek-home-content';

const socialLinks = [
  { label: 'LinkedIn', href: null, Icon: Linkedin },
  {
    label: 'Instagram',
    href: 'https://www.instagram.com/lodhi2449?gwpx=NjE5NmcybnptdW1q',
    Icon: Instagram,
  },
  { label: 'Twitter/X', href: 'https://x.com/RanRekTechnolo', Icon: Twitter },
  { label: 'WhatsApp', href: 'https://wa.me/917692937264', Icon: MessageCircle },
];

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="home-footer" aria-label="RanRek Technologies footer">
      <div className="home-footer-inner">
        <div className="home-footer-top">
          <a href="#home" className="home-footer-brand" aria-label="RanRek Technologies home">
            <strong>RanRek Technologies</strong>
            <span>Rooted in Values. Driven by Technology.</span>
          </a>
        </div>
        <p className="home-footer-invitation">Let&apos;s build your next chapter.</p>
        <div className="home-footer-columns">
          <div>
            <h2>{footerColumns.about.title}</h2>
            <p>{footerColumns.about.body}</p>
            <nav className="home-footer-socials" aria-label="Social media">
              {socialLinks.map(({ label, href, Icon }) =>
                href ? (
                  <a
                    key={label}
                    href={href}
                    aria-label={label}
                    title={label}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Icon aria-hidden="true" />
                  </a>
                ) : (
                  <span
                    key={label}
                    aria-label={`${label} profile link not provided`}
                    aria-disabled="true"
                    title={`${label} profile link not provided`}
                  >
                    <Icon aria-hidden="true" />
                  </span>
                )
              )}
            </nav>
          </div>
          <div>
            <h2>QUICK LINKS</h2>
            <ul>
              {footerLinks.map((link) => (
                <li key={link.label}>
                  <a href={link.href}>{link.label}</a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2>OUR SERVICES</h2>
            <ul>
              {footerServices.map((service) => (
                <li key={service}>
                  <a href="#services">{service}</a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2>{footerColumns.contact.title}</h2>
            <p>{footerColumns.contact.body}</p>
            <dl className="home-footer-contact">
              <div>
                <dt>Email</dt>
                <dd>
                  <a href="mailto:lodhirahul7002@gmaill.com">lodhirahul7002@gmail.com</a>
                </dd>
              </div>
              <div>
                <dt>Phone</dt>
                <dd>
                  <a href="tel:+917692937264">+91 7692937264</a>
                </dd>
              </div>
              <div>
                <dt>Address</dt>
                <dd>
                  <address>Krishak Nagar Karond Bhopal Mp 462038</address>
                </dd>
              </div>
            </dl>
          </div>
        </div>
        <div className="home-footer-bottom">
          <p>Copyright {year} RanRek Technologies. All rights reserved.</p>
          <div>
            <a href="#contact">
              Discuss your project
              <HomeIcon />
            </a>
            <a href="#home" aria-label="Back to top">
              <HomeIcon name="arrow-up" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
