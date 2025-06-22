'use client'

import { Section as SectionComponent } from '@/builder/components/section'

interface PublicSiteClientProps {
  site: any
  homePage: any
  subdomain: string
}

export default function PublicSiteClient({ site, homePage, subdomain: _subdomain }: PublicSiteClientProps) {
  return (
    <div className="min-h-screen bg-white">
      {/* Render the page sections */}
      <div 
        className="w-full"
        style={{ 
          '--primary-color': site.primaryColor || '#000000', 
          '--secondary-color': site.secondaryColor || '#ffffff' 
        } as any}
      >
        {homePage.sections?.map((section: any) => (
          <SectionComponent
            key={section._key}
            section={section}
            isPreview={true}
            primaryColor={site.primaryColor || '#000000'}
            secondaryColor={site.secondaryColor || '#ffffff'}
            isSelected={false}
            onSelect={() => {}}
          />
        ))}
        
        {/* Footer */}
        <footer className="bg-gray-900 text-white py-8 mt-16">
          <div className="max-w-6xl mx-auto px-4 text-center">
            <p className="text-sm opacity-75">
              Powered by <a href="https://getelevyn.com" className="hover:underline text-blue-400">Elevyn</a>
            </p>
          </div>
        </footer>
      </div>
    </div>
  )
} 