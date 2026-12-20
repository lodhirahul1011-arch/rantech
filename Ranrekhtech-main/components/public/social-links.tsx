type SocialLink = { platform: string; url: string };

function SocialIcon({ platform }: { platform: string }) {
  const name = platform.toLowerCase();
  if (name.includes("instagram")) return <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="18" cy="6" r="1" className="social-icon-dot" /></svg>;
  if (name.includes("whatsapp")) return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 11.8a8.5 8.5 0 0 1-12.6 7.4L3 20.5l1.3-4.7A8.5 8.5 0 1 1 20.5 11.8Z" /><path d="M9 8.2c.2-.4.4-.4.7-.4h.4c.2 0 .4.1.5.4l.8 1.8c.1.2.1.4 0 .5l-.6.7c-.2.2-.2.4-.1.6.5.9 1.2 1.6 2.1 2.1.2.1.4.1.6-.1l.7-.8c.2-.2.4-.2.6-.1l1.7.8c.3.1.4.3.4.5 0 .3-.2 1.2-.7 1.6-.5.5-1.2.7-1.9.6-1.1-.2-2.5-.8-3.9-2-1.1-1-2-2.3-2.3-3.4-.3-1.1.1-2.2.5-2.8Z" className="social-icon-fill" /></svg>;
  if (name.includes("facebook")) return <svg viewBox="0 0 24 24" aria-hidden="true"><path className="social-icon-fill" d="M13.5 21v-8h2.7l.4-3h-3.1V8.1c0-.9.3-1.5 1.6-1.5h1.7V3.9c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3V10H7.3v3h2.8v8h3.4Z" /></svg>;
  if (name.includes("twitter") || name === "x") return <svg viewBox="0 0 24 24" aria-hidden="true"><path className="social-icon-fill" d="M18.9 3H22l-6.8 7.8L23.2 21h-6.3L12 14.8 6.1 21H3l7.3-8.4L2.8 3h6.4l4.5 5.9L18.9 3Zm-1.1 16h1.7L8.3 4.9H6.5L17.8 19Z" /></svg>;
  return <span className="social-icon-fallback" aria-hidden="true">{platform.slice(0, 1).toUpperCase()}</span>;
}

export function SocialLinks({ links, label = "Social media" }: { links: SocialLink[]; label?: string }) {
  return <nav className="home-footer-socials" aria-label={label}>{links.map((link, index) => <a href={link.url} key={`${link.platform}-${index}`} target="_blank" rel="noopener noreferrer" aria-label={link.platform} title={link.platform}><SocialIcon platform={link.platform} /></a>)}</nav>;
}
