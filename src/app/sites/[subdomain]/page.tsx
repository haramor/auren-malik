import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { builderAPI, type Page } from "@/lib/api";
import SubdomainClient from "./client";
import type { Metadata } from "next";

interface SubdomainPageProps {
  params: Promise<{
    subdomain: string;
  }>;
}

// Extract subdomain from host header
// function extractSubdomain(host: string): string | null {
//   // console.log("🔍 Extracting subdomain from host:", host);

//   // Remove port if present
//   const cleanHost = host.split(":")[0];

//   // Handle localhost and IP addresses
//   if (cleanHost === "localhost" || /^\d+\.\d+\.\d+\.\d+$/.test(cleanHost)) {
//     return null;
//   }

//   // Split by dots and check if we have a subdomain
//   const parts = cleanHost.split(".");

//   // For domains like subdomain.example.com or subdomain.example.co.uk
//   if (parts.length >= 3) {
//     const subdomain = parts[0];
//     // console.log("🔍 Extracted subdomain:", subdomain);
//     return subdomain;
//   }

//   return null;
// }

export async function generateMetadata({
  params,
}: SubdomainPageProps): Promise<Metadata> {
  const { subdomain: paramSubdomain } = await params;
  const headersList = await headers();
  const host = headersList.get("host") || "";

  let extractedSubdomain = "";
  if (host.includes(".tryelevyn.com")) {
    const parts = host.split(".");
    if (parts.length >= 3 && parts[0] !== "www") {
      extractedSubdomain = parts[0];
    }
  }

  const finalSubdomain = paramSubdomain || extractedSubdomain;

  try {
    const site = await builderAPI.getSiteBySubdomain(finalSubdomain);
    const homePage =
      site.pages?.find((p: Page) => p.isHomePage) || site.pages?.[0];

    return {
      title: homePage?.seoTitle || site.title || "Site",
      description:
        homePage?.seoDescription ||
        site.description ||
        `Welcome to ${site.title}`,
    };
  } catch {
    return {
      title: "Site",
      description: "A beautiful site powered by Elevyn",
    };
  }
}

export default async function SubdomainPage({ params }: SubdomainPageProps) {
  try {
    // Get the subdomain from the URL params
    const { subdomain } = await params;
    // console.log("🔍 Subdomain from params:", subdomain);

    // Also try to extract from headers as a fallback/validation
    // const headersList = await headers();
    // const host = headersList.get("host") || "";
    // const extractedSubdomain = extractSubdomain(host);

    // console.log("🔍 Host header:", host);
    // console.log("🔍 Extracted subdomain from host:", extractedSubdomain);

    // Use the subdomain from params (more reliable in this context)
    const finalSubdomain = subdomain;

    if (!finalSubdomain) {
      // console.log("🔍 No subdomain found, showing 404");
      notFound();
    }

    // Try to load site data on the server side for better performance
    let initialData = null;
    try {
      // console.log(
      //   "🔍 Server: Attempting to load site data for subdomain:",
      //   finalSubdomain
      // );
      initialData = await builderAPI.getSiteBySubdomain(finalSubdomain);
      // console.log("🔍 Server: Site data loaded successfully");
    } catch (_error) {
      // console.log(
      //   "🔍 Server: Failed to load site data, will load on client side:",
      //   error
      // );
      // Don't throw here - let the client handle the loading and error states
    }

    // Generate metadata for the site
    // const title = initialData?.title ? `${initialData.title}` : 'Site'
    // const description = initialData?.description || 'A beautiful site powered by Elevyn'

    return (
      <>
        <SubdomainClient subdomain={finalSubdomain} initialData={initialData} />
      </>
    );
  } catch (error) {
    console.error("�� Page: Error in SubdomainPage:", error);

    // Return a fallback error page
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="text-center space-y-4 max-w-md p-8">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto">
            <svg
              className="w-8 h-8 text-red-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
              />
            </svg>
          </div>
          <h1 className="text-xl font-semibold text-gray-900">
            Something went wrong
          </h1>
          <p className="text-gray-600">
            We encountered an error while loading this site. Please try again
            later.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="inline-flex items-center px-4 py-2 bg-gray-900 text-white text-sm font-medium rounded-lg hover:bg-gray-800 transition-colors"
          >
            Reload Page
          </button>
        </div>
      </div>
    );
  }
}
