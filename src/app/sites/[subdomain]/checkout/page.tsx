import { builderAPI, type Site, type Page } from "@/lib/api";
import SecureCheckoutClient from "./_components/secureCheckoutClient";

interface CheckoutPageProps {
  params: Promise<{
    subdomain: string;
  }>;
}

export default async function CheckoutPage({ params }: CheckoutPageProps) {
  const { subdomain } = await params;

  // Fetch site data to get header and footer sections
  let site: Site | null = null;
  // let headerSection = null;
  // let footerSection = null;

  try {
    site = await builderAPI.getSiteBySubdomain(subdomain);
    const homePage = site.pages?.find((page: Page) => page.isHomePage);

    if (homePage?.sections) {
      // headerSection = homePage.sections.find(
      //   (section: any) => section._type === "header"
      // );
      // footerSection = homePage.sections.find(
      //   (section: any) => section._type === "footer"
      // );
    }
  } catch (error) {
    console.error("Error loading site data for checkout:", error);
  }

  return <SecureCheckoutClient siteId={site?._id} />;
}
