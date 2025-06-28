import { TestimonialsSection } from '@/types/builder'
import Image from 'next/image'
import { Star } from 'lucide-react'

interface TestimonialsProps extends TestimonialsSection {
  isPreview?: boolean
  primaryColor?: string
  secondaryColor?: string
}

export function Testimonials({ 
  title, 
  testimonials = [],
  isPreview = false,
  primaryColor = '#000000',
  secondaryColor: _secondaryColor = '#ffffff'
}: TestimonialsProps) {
  return (
    <section className="py-20 px-6 bg-gray-50">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h2 
            className="text-4xl md:text-5xl font-bold mb-6"
            style={{ color: primaryColor }}
          >
            {title || 'What Clients Say'}
          </h2>
        </div>

        {testimonials.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <div
                key={index}
                className="bg-white p-8 rounded-lg shadow-sm"
              >
                <div className="flex mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-5 h-5 ${i < testimonial.rating ? '' : 'text-gray-300'}`}
                      style={{ color: i < testimonial.rating ? primaryColor : undefined }}
                      fill={i < testimonial.rating ? primaryColor : 'none'}
                    />
                  ))}
                </div>
                <p className="text-gray-600 mb-6 italic">"{testimonial.testimonial}"</p>
                <div className="flex items-center">
                  {testimonial.avatar?.src ? (
                    <Image
                      src={testimonial.avatar.src}
                      alt={testimonial.avatar.alt || testimonial.name}
                      width={48}
                      height={48}
                      className="rounded-full mr-4"
                    />
                  ) : (
                    <div className="w-12 h-12 bg-gray-200 rounded-full mr-4 flex items-center justify-center">
                      <span className="text-gray-500">👤</span>
                    </div>
                  )}
                  <div>
                    <div 
                      className="font-semibold"
                      style={{ color: primaryColor }}
                    >
                      {testimonial.name}
                    </div>
                    <div className="text-sm text-gray-500">
                      {testimonial.role} {testimonial.company && `at ${testimonial.company}`}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : !isPreview ? (
          <div className="text-center py-16">
            <div 
              className="inline-flex items-center justify-center w-16 h-16 rounded-full mb-4"
              style={{ backgroundColor: primaryColor + '10' }}
            >
              <span className="text-2xl" style={{ color: primaryColor }}>💬</span>
            </div>
            <h3 className="text-xl font-semibold mb-2" style={{ color: primaryColor }}>
              Add Testimonials
            </h3>
            <p className="text-gray-600">Showcase client feedback to build trust</p>
          </div>
        ) : null}
      </div>
    </section>
  )
} 