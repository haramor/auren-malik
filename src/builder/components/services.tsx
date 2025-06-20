import { ServicesSection, Service } from '@/types/builder'

interface ServicesProps extends ServicesSection {
  isPreview?: boolean
  primaryColor?: string
  secondaryColor?: string
}

export function Services({ 
  title, 
  description, 
  services,
  isPreview = false,
  primaryColor = '#000000',
  secondaryColor: _secondaryColor = '#ffffff'
}: ServicesProps) {
  return (
    <section className="py-20 px-6">
      <div className="max-w-6xl mx-auto">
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

        {services && services.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {services.map((service: Service, index: number) => (
              <div 
                key={index}
                className="bg-white p-8 rounded-lg shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
              >
                {service.icon && (
                  <div className="text-4xl mb-4">{service.icon}</div>
                )}
                <h3 
                  className="text-xl font-bold mb-4"
                  style={{ color: primaryColor }}
                >
                  {service.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {service.description}
                </p>
                {service.price && (
                  <div 
                    className="mt-4 text-2xl font-bold"
                    style={{ color: primaryColor }}
                  >
                    {service.price}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : !isPreview ? (
          <div className="text-center py-16">
            <div className="text-4xl mb-4">💼</div>
            <p className="text-gray-500">Add your services here</p>
          </div>
        ) : null}
      </div>
    </section>
  )
} 