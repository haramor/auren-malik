import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "@/app/globals.css";
import { builderAPI } from "@/lib/api";

const inter = Inter({ subsets: ["latin"] });

interface SubdomainLayoutProps {
  children: React.ReactNode;
  params: Promise<{ subdomain: string }>;
}

export async function generateMetadata({
  params,
}: SubdomainLayoutProps): Promise<Metadata> {
  const { subdomain } = await params;

  try {
    const site = await builderAPI.getSiteBySubdomain(subdomain);

    // Use site logo as favicon if available, otherwise fall back to default
    const faviconUrl = site.logo?.src || "/android-chrome-512x512-circle.png";
    return {
      title: site.title || "Site",
      description: site.description || `Welcome to ${site.title}`,
      icons: {
        icon: faviconUrl,
        shortcut: faviconUrl,
        apple: faviconUrl,
      },
      openGraph: {
        title: site.title || "Site",
        description: site.description || `Welcome to ${site.title}`,
        images: [faviconUrl],
      },
    };
  } catch (_error) {
    // Fallback to default favicon if site data can't be loaded
    return {
      title: "Site",
      description: "A beautiful site powered by Elevyn",
      icons: {
        icon: "/android-chrome-512x512-circle.png",
        shortcut: "/android-chrome-512x512-circle.png",
        apple: "/android-chrome-512x512-circle.png",
      },
    };
  }
}

export default function SubdomainLayout({ children }: SubdomainLayoutProps) {
  // Nested layouts should not render their own <html> or <head> elements.
  // Instead, we rely on the root `app/layout.tsx` for those tags and for loading global CSS (including Tailwind).
  return <div className={inter.className + " light"}>{children}</div>;
}
