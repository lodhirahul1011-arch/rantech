"use client";
import Link from "next/link";
import { useRef, useState, useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { HomeIcon } from "./home-icon";
import type { PublicHomeData } from "@/lib/home/store";
const subscribe = () => () => {};
type SiteHeaderData = Pick<PublicHomeData, "companyName" | "logo" | "ticker" | "offers" | "navigation">;
const resolveNavigationLink = (item: SiteHeaderData["navigation"][number]) =>
  item.title.trim().toLowerCase() === "about us" && item.link === "/about" ? "/#about" : item.link;
const withServicesNavigation = (items: SiteHeaderData["navigation"]) => {
  if (items.some(item => item.link === "/services")) return items;
  const aboutIndex = items.findIndex(item => item.title.trim().toLowerCase() === "about us");
  const services = { title: "Services", link: "/services" };
  const next = [...items];
  next.splice(aboutIndex >= 0 ? aboutIndex + 1 : 1, 0, services);
  return next;
};

export function SiteHeader({ data }: { data: SiteHeaderData }) {
  const [tickerPaused, setTickerPaused] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);
  const details = useRef<HTMLDetailsElement>(null);
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  const navigation = withServicesNavigation(data.navigation);
  return <>
    {data.ticker && data.offers.length > 0 && <div className="home-ticker">
      <div className="home-ticker-inner">
        <span className="home-ticker-heading"><HomeIcon name="sparkle" />{data.ticker.title}</span>
        <div className="home-ticker-window" tabIndex={0} aria-label="Current offers. Animation pauses on focus.">
          <div className={"home-ticker-track" + (tickerPaused ? " is-paused" : "")}>{[0, 1].map(copy => <ul key={copy} aria-hidden={copy === 1 ? true : undefined}>{Array.from({ length: Math.max(1, Math.ceil(3 / data.offers.length)) }, (_, repeat) => data.offers.map(offer => <li key={repeat + offer.id} aria-hidden={repeat > 0 ? true : undefined}><span className="home-offer-percent">{offer.percent}%</span><span>{offer.text}</span><span className="home-ticker-dot" /></li>))}</ul>)}</div>
        </div>
        <button type="button" className="home-ticker-pause" aria-label={tickerPaused ? "Play offer ticker" : "Pause offer ticker"} onClick={() => setTickerPaused(!tickerPaused)}>{tickerPaused ? "▶" : "Ⅱ"}</button>
        {data.ticker.button && <Link href={data.ticker.button.href} className="home-ticker-link">{data.ticker.button.label}<HomeIcon /></Link>}
      </div>
    </div>}
    <header className="home-header">
      <div className="home-header-inner">
        <Link href="/" className="home-logo" aria-label={data.companyName}>
          {data.logo && !logoFailed ?
            // eslint-disable-next-line @next/next/no-img-element
            <img ref={node => { if (node?.complete && !node.naturalWidth) setLogoFailed(true); }} src={data.logo} alt={data.companyName} width={205} height={65} onError={() => setLogoFailed(true)} />
            : <span>{data.companyName}</span>}
        </Link>
        <nav aria-label="Main navigation" className="home-desktop-nav">{navigation.map(item => {
          const href = resolveNavigationLink(item);
          return <Link key={item.link + item.title} href={href} className={item.link === "/" ? "is-current" : undefined} aria-current={item.link === "/" ? "page" : undefined}>{item.title}</Link>;
        })}</nav>
        <div className="home-nav-actions"><button type="button" className="home-theme" disabled={!mounted} onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")} aria-label={mounted && resolvedTheme === "dark" ? "Switch to light mode" : "Switch to dark mode"}><HomeIcon name={mounted && resolvedTheme === "dark" ? "sun" : "moon"} /></button></div>
        <details className="home-mobile-menu" ref={details} onKeyDown={event => { if (event.key === "Escape") { details.current?.removeAttribute("open"); details.current?.querySelector("summary")?.focus(); } }}>
          <summary aria-label="Toggle navigation"><span /><span /><span /></summary>
          <nav aria-label="Mobile navigation">{navigation.map(item => <Link href={resolveNavigationLink(item)} key={item.link + item.title} onClick={() => details.current?.removeAttribute("open")}>{item.title}</Link>)}</nav>
        </details>
      </div>
    </header>
  </>;
}