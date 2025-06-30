import { builderAPI } from '@/lib/api'
import CheckoutClient from "./_components/checkoutClient"

interface CheckoutPageProps {
  params: Promise<{
    subdomain: string
  }>
}

export default async function CheckoutPage({ params }: CheckoutPageProps) {
  const { subdomain } = await params
  
  // Fetch site data to get header and footer sections
  let site = null
  let headerSection = null
  let footerSection = null
  
  try {
    site = await builderAPI.getSiteBySubdomain(subdomain)
    const homePage = site.pages?.find((page: any) => page.isHomePage)
    
    if (homePage?.sections) {
      headerSection = homePage.sections.find((section: any) => section._type === 'header')
      footerSection = homePage.sections.find((section: any) => section._type === 'footer')
    }
  } catch (error) {
    console.error('Error loading site data for checkout:', error)
  }

  return (
    <CheckoutClient 
      site={site}
      headerSection={headerSection}
      footerSection={footerSection}
    />
  );
}
