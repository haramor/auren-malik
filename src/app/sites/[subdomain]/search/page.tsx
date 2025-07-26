import { notFound } from "next/navigation";
import { builderAPI, type Site } from "@/lib/api";
import SearchResultsClient from "./search-client";
import type { Metadata } from "next";

interface SearchPageProps {
  params: Promise<{
    subdomain: string;
  }>;
  searchParams: Promise<{
    q?: string;
  }>;
}

export async function generateMetadata({
  params,
  searchParams,
}: SearchPageProps): Promise<Metadata> {
  const { subdomain } = await params;
  const { q: query } = await searchParams;

  try {
    const site = await builderAPI.getSiteBySubdomain(subdomain);

    if (!query) {
      return {
        title: `Search - ${site.title}`,
        description: `Search for products on ${site.title}`,
      };
    }

    return {
      title: `Search results for "${query}" - ${site.title}`,
      description: `Search results for "${query}" on ${site.title}`,
    };
  } catch {
    return {
      title: "Search",
      description: "Search for products",
    };
  }
}

export default async function SearchPage({
  params,
  searchParams,
}: SearchPageProps) {
  try {
    const { subdomain } = await params;
    const { q: query } = await searchParams;

    if (!subdomain) {
      notFound();
    }

    // Load site data
    let site: Site | null = null;
    try {
      site = await builderAPI.getSiteBySubdomain(subdomain);
    } catch (error) {
      console.error("Failed to load site:", error);
      notFound();
    }

    if (!site) {
      notFound();
    }

    return (
      <SearchResultsClient
        subdomain={subdomain}
        site={site}
        query={query || ""}
      />
    );
  } catch (error) {
    console.error("Search page error:", error);
    notFound();
  }
}
