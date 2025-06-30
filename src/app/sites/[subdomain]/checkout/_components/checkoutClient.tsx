"use client"

import { Section } from '@/builder/components/section'
import CheckoutForm from "./checkoutForm"
import { CartSummary } from "./cartSidebar"

interface CheckoutClientProps {
  site: any
  headerSection: any
  footerSection: any
}

export default function CheckoutClient({ site, headerSection, footerSection }: CheckoutClientProps) {
  return (
    <div className="min-h-screen bg-background">
      {/* Header Section */}
      {headerSection && site && (
        <Section
          section={headerSection}
          isPreview={false}
          primaryColor={site.primaryColor}
          secondaryColor={site.secondaryColor}
          siteId={site._id}
          site={{ subdomain: site.subdomain }}
        />
      )}
      
      {/* Main Checkout Content */}
      <div className="container mx-auto py-8">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold tracking-tight">Checkout</h1>
          <p className="text-muted-foreground mt-2">
            Complete your purchase by providing your information below
          </p>
        </div>
        
        {/* Grid Layout: Form on left, Cart on right */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <CheckoutForm />
          </div>
          <div className="lg:col-span-1">
            <CartSummary />
          </div>
        </div>
      </div>
      
      {/* Footer Section */}
      {footerSection && site && (
        <Section
          section={footerSection}
          isPreview={false}
          primaryColor={site.primaryColor}
          secondaryColor={site.secondaryColor}
          siteId={site._id}
          site={{ subdomain: site.subdomain }}
        />
      )}
    </div>
  )
}
