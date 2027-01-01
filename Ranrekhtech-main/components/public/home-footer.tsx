"use client";
import { useState } from "react";
import Link from "next/link";
import type { PublicHomeData } from "@/lib/home/store";
import { HomeIcon } from "./home-icon";
import { SocialLinks } from "./social-links";
type FooterSection = {
  title: string;
  body: string;
  highlights: string[];
  buttons: Array<{ label: string; href: string }>;
  items: Array<{ title: string; body: string; buttons: Array<{ label: string; href: string }> }>;
};
type FooterProps = Pick<PublicHomeData, "companyName" | "logo" | "tagline" | "contact" | "socialLinks"> & { section: FooterSection };
export function HomeFooter({ section, companyName, logo, tagline, contact, socialLinks }: FooterProps) {
  const [failed, setFailed] = useState(false);
  const footerSocialLinks = socialLinks.length ? socialLinks : [
    { platform: "Instagram", url: "https://www.instagram.com/lodhi2449" },
    { platform: "Twitter/X", url: "https://x.com/RanRekTechnolo" },
    { platform: "WhatsApp", url: "https://wa.me/917974266346" },
  ];
  const footerContact = {
    email: contact.email || "info.ranrekhtech@gmail.com",
    phone: contact.phone || "+91 79742 66346",
    address: contact.address || "Krishak Nagar Karond Bhopal Mp 462038",
    whatsapp: contact.whatsapp || "+917974266346",
  };
  const copyright = section.body.replaceAll("{year}", String(new Date().getFullYear())).replaceAll("{company}", companyName);
  return <footer className="home-footer" aria-label={companyName + " footer"}><div className="home-footer-inner"><section className="pre-footer-cta" aria-labelledby="pre-footer-title"><div><p>Ready to Build Something Great?</p><h2 id="pre-footer-title">Turn your next idea into a reliable digital product.</h2></div><div><Link href="/contact" className="premium-button">Start Your Project</Link><Link href="/contact" className="premium-button secondary">Contact Us</Link></div></section><div className="home-footer-top"><Link href="/" className="home-footer-brand" aria-label={companyName}>{logo && !failed ?
    // eslint-disable-next-line @next/next/no-img-element
    <img src={logo} alt={companyName} width={240} height={80} onError={() => setFailed(true)} /> : <strong>{companyName}</strong>}{tagline && <span>{tagline}</span>}</Link></div>
    {section.title && <p className="home-footer-invitation">{section.title}</p>}
    <div className="home-footer-columns">{section.items.map((column, i) => <div key={i}><h2>{column.title}</h2>{column.body && <p>{column.body}</p>}{i === 0 && <SocialLinks links={footerSocialLinks} label="RanRek social media" />}{column.buttons.length > 0 && <ul>{column.buttons.map((button, b) => <li key={b}><Link href={button.href}>{button.label}</Link></li>)}</ul>}{i === 3 && <dl className="home-footer-contact"><div><dt>{section.highlights[0] || "Email"}</dt><dd><a href={"mailto:" + footerContact.email}>{footerContact.email}</a><a href="mailto:lodhirahul7002@gmail.com">lodhirahul7002@gmail.com</a></dd></div><div><dt>{section.highlights[1] || "Phone"}</dt><dd><a href={"tel:" + footerContact.phone.replace(/[^+0-9]/g, "")}>{footerContact.phone}</a><a href="tel:+917692937264">+91 76929 37264</a></dd></div><div><dt>{section.highlights[2] || "Address"}</dt><dd>{footerContact.address}</dd></div></dl>}</div>)}</div>
    <div className="home-footer-bottom"><p>{copyright} · <small>Version {process.env.NEXT_PUBLIC_SITE_VERSION}{process.env.NODE_ENV === "development" && " (local)"}</small></p><div>{section.buttons.map((button, i) => <Link href={button.href} key={i}>{button.label}<HomeIcon /></Link>)}</div></div>
  </div></footer>;
}
