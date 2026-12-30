import type { ReactNode } from "react";
import { connection } from "next/server";
import { loadPublicHome, type PublicHomeData } from "@/lib/home/store";
import { SiteHeader } from "./site-header";
import { DetailFooter } from "./detail-pages";

type HeaderData = Pick<PublicHomeData, "companyName" | "logo" | "ticker" | "offers" | "navigation">;

export function headerDataFromHome(home: PublicHomeData | null): HeaderData {
  if (home) {
    return {
      companyName: home.companyName,
      logo: home.logo,
      ticker: home.ticker,
      offers: home.offers,
      navigation: home.navigation,
    };
  }
  return {
    companyName: "RanRek Technologies",
    logo: "",
    ticker: null,
    offers: [],
    navigation: [
      { title: "Home", link: "/" }, { title: "About Us", link: "/#about" }, { title: "Services", link: "/services" },
      { title: "Blogs", link: "/blog" }, { title: "Hiring Support", link: "/hiring" }, { title: "Offers", link: "/offers" }, { title: "Contact Us", link: "/contact" },
    ],
  };
}

/** Header + footer wrapper for standalone public pages (blog posts, legal). */
export async function PageShell({ children }: { children: ReactNode }) {
  await connection();
  const home = await loadPublicHome();
  return (
    <div className="home-site">
      <SiteHeader data={headerDataFromHome(home)} />
      {children}
      <DetailFooter home={home} />
    </div>
  );
}
