'use client'

import { Section as SectionComponent } from '@/builder/components/section'

interface PublicSiteClientProps {
  site: any
  homePage: any
  subdomain: string
}

export default function PublicSiteClient({ site, homePage, subdomain: _subdomain }: PublicSiteClientProps) {
  return (
    <div className="min-h-screen">
      <head>
        <title>{homePage.seoTitle || site.title}</title>
        <meta name="description" content={homePage.seoDescription || `Welcome to ${site.title}`} />
      </head>
      
      {/* Render the page sections */}
      <div style={{ '--primary-color': site.primaryColor, '--secondary-color': site.secondaryColor } as any}>
        {homePage.sections?.map((section: any) => (
          <SectionComponent
            key={section._key}
            section={section}
            isPreview={true}
            primaryColor={site.primaryColor}
            secondaryColor={site.secondaryColor}
            isSelected={false}
            onSelect={() => {}}
          />
        ))}
        
        {/* Footer */}
        <footer className="bg-gray-900 text-white py-8 mt-16">
          <div className="max-w-6xl mx-auto px-4 text-center">
            <p className="text-sm opacity-75">
              Powered by <a href="https://getelevyn.com" className="hover:underline">Elevyn</a>
            </p>
          </div>
        </footer>
      </div>
    </div>
  )
} 