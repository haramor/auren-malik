import { ServicesSection } from '@/types/builder'
import * as Icons from 'lucide-react'

interface ServicesProps extends ServicesSection {
  isPreview?: boolean
  primaryColor?: string
  secondaryColor?: string
}

export function Services({ 
  title, 
  description, 
  services = [],
  isPreview = false,
  primaryColor = '#000000',
  secondaryColor = '#ffffff'
}: ServicesProps) {
  const getIcon = (iconName?: string) => {
    if (!iconName) return Icons.Star
    
    // Convert icon name to PascalCase and get from Icons
    const IconComponent = (Icons as any)[iconName] || Icons.Star
    return IconComponent
  }

  return (
    <section className="py-20 px-6 bg-gray-50">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-16">
          <h2 
            className="text-4xl md:text-5xl font-bold mb-6"
            style={{ color: primaryColor }}
          >
            {title || 'Our Services'}
          </h2>
          {description && (
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              {description}
            </p>
          )}
        </div>

        {/* Services Grid */}
        {services.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {services.map((service, index) => {
              const IconComponent = getIcon(service.icon)
              
              return (
                <div
                  key={index}
                  className="bg-white p-8 rounded-lg shadow-sm hover:shadow-md transition-shadow duration-300"
                >
                  <div className="flex items-center mb-4">
                    <div 
                      className="p-3 rounded-lg mr-4"
                      style={{ backgroundColor: primaryColor + '10' }}
                    >
                      <IconComponent 
                        className="w-6 h-6"
                        style={{ color: primaryColor }}
                      />
                    </div>
                    <div>
                      <h3 
                        className="text-xl font-semibold"
                        style={{ color: primaryColor }}
                      >
                        {service.title}
                      </h3>
                      {service.price && (
                        <div 
                          className="text-sm font-medium"
                          style={{ color: primaryColor }}
                        >
                          {service.price}
                        </div>
                      )}
                    </div>
                  </div>
                  <p className="text-gray-600 leading-relaxed">
                    {service.description}
                  </p>
                </div>
              )
            })}
          </div>
        ) : !isPreview ? (
          // Placeholder when no services and not in preview
          <div className="text-center py-16">
            <div 
              className="inline-flex items-center justify-center w-16 h-16 rounded-full mb-4"
              style={{ backgroundColor: primaryColor + '10' }}
            >
              <Icons.Plus 
                className="w-8 h-8"
                style={{ color: primaryColor }}
              />
            </div>
            <h3 
              className="text-xl font-semibold mb-2"
              style={{ color: primaryColor }}
            >
              Add Your Services
            </h3>
            <p className="text-gray-600">
              Click to add services you offer to your clients
            </p>
          </div>
        ) : null}
      </div>
    </section>
  )
} 