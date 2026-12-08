"use client";
import { useState } from "react";
import Link from "next/link";
import type { PublicHomeData } from "@/lib/home/store";
import { HomeIcon } from "./home-icon";
type FooterProps = Pick<PublicHomeData, "companyName" | "logo" | "tagline" | "contact" | "socialLinks"> & { section: NonNullable<PublicHomeData["footer"]> };
export function HomeFooter({ section, companyName, logo, tagline, contact, socialLinks }: FooterProps) {
  const [failed, setFailed] = useState(false);
  const copyright = section.body.replaceAll("{year}", String(new Date().getFullYear())).replaceAll("{company}", companyName);
  return <footer className="home-footer" aria-label={companyName + " footer"}><div className="home-footer-inner"><div className="home-footer-top"><Link href="/" className="home-footer-brand" aria-label={companyName}>{logo && !failed ?
    // eslint-disable-next-line @next/next/no-img-element
    <img src={logo} alt={companyName} width={240} height={80} onError={() => setFailed(true)} /> : <strong>{companyName}</strong>}{tagline && <span>{tagline}</span>}</Link>{socialLinks.length > 0 && <nav className="home-footer-socials" aria-label="Social links">{socialLinks.map((link, i) => <a href={link.url} key={i} target="_blank" rel="noopener noreferrer"><span aria-hidden="true">{link.platform.slice(0, 1).toUpperCase()}</span>{link.platform}</a>)}</nav>}</div>
    {section.title && <p className="home-footer-invitation">{section.title}</p>}
    <div className="home-footer-columns">{section.items.map((column, i) => <div key={i}><h2>{column.title}</h2>{column.body && <p>{column.body}</p>}{column.buttons.length > 0 && <ul>{column.buttons.map((button, b) => <li key={b}><Link href={button.href}>{button.label}</Link></li>)}</ul>}{i === 3 && <dl className="home-footer-contact">{contact.email && <div><dt>{section.highlights[0]}</dt><dd><a href={"mailto:" + contact.email}>{contact.email}</a></dd></div>}{contact.phone && <div><dt>{section.highlights[1]}</dt><dd><a href={"tel:" + contact.phone.replace(/[^+0-9]/g, "")}>{contact.phone}</a></dd></div>}{contact.address && <div><dt>{section.highlights[2]}</dt><dd>{contact.address}</dd></div>}{contact.whatsapp && <div><dt>{section.highlights[3]}</dt><dd><a href={"https://wa.me/" + contact.whatsapp.replace(/\D/g, "")} target="_blank" rel="noopener noreferrer">{contact.whatsapp}</a></dd></div>}</dl>}</div>)}</div>
    <div className="home-footer-bottom"><p>{copyright}</p><div>{section.buttons.map((button, i) => <Link href={button.href} key={i}>{button.label}<HomeIcon /></Link>)}</div></div>
  </div></footer>;
}
