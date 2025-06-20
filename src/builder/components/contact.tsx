import { ContactSection } from '@/types/builder'
import { Mail, Phone, MapPin } from 'lucide-react'

interface ContactProps extends ContactSection {
  isPreview?: boolean
  primaryColor?: string
  secondaryColor?: string
}

export function Contact({ 
  title, 
  description, 
  email, 
  phone, 
  address,
  showForm = true,
  isPreview = false,
  primaryColor = '#000000',
  secondaryColor: _secondaryColor = '#ffffff'
}: ContactProps) {
  return (
    <section className="py-20 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h2 
            className="text-4xl md:text-5xl font-bold mb-6"
            style={{ color: primaryColor }}
          >
            {title || 'Get In Touch'}
          </h2>
          {description && (
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              {description}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Contact Info */}
          <div>
            <div className="space-y-8">
              {email && (
                <div className="flex items-center">
                  <div 
                    className="p-3 rounded-lg mr-4"
                    style={{ backgroundColor: primaryColor + '10' }}
                  >
                    <Mail className="w-6 h-6" style={{ color: primaryColor }} />
                  </div>
                  <div>
                    <div className="font-semibold" style={{ color: primaryColor }}>Email</div>
                    <a href={`mailto:${email}`} className="text-gray-600 hover:underline">
                      {email}
                    </a>
                  </div>
                </div>
              )}
              
              {phone && (
                <div className="flex items-center">
                  <div 
                    className="p-3 rounded-lg mr-4"
                    style={{ backgroundColor: primaryColor + '10' }}
                  >
                    <Phone className="w-6 h-6" style={{ color: primaryColor }} />
                  </div>
                  <div>
                    <div className="font-semibold" style={{ color: primaryColor }}>Phone</div>
                    <a href={`tel:${phone}`} className="text-gray-600 hover:underline">
                      {phone}
                    </a>
                  </div>
                </div>
              )}
              
              {address && (
                <div className="flex items-start">
                  <div 
                    className="p-3 rounded-lg mr-4"
                    style={{ backgroundColor: primaryColor + '10' }}
                  >
                    <MapPin className="w-6 h-6" style={{ color: primaryColor }} />
                  </div>
                  <div>
                    <div className="font-semibold" style={{ color: primaryColor }}>Address</div>
                    <p className="text-gray-600">{address}</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Contact Form */}
          {showForm && (
            <div>
              <form className="space-y-6">
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: primaryColor }}>
                    Name
                  </label>
                  <input
                    type="text"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:border-transparent"
                    style={{ '--tw-ring-color': primaryColor } as React.CSSProperties}
                    disabled={!isPreview}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: primaryColor }}>
                    Email
                  </label>
                  <input
                    type="email"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:border-transparent"
                    style={{ '--tw-ring-color': primaryColor } as React.CSSProperties}
                    disabled={!isPreview}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: primaryColor }}>
                    Message
                  </label>
                  <textarea
                    rows={5}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:border-transparent"
                    style={{ '--tw-ring-color': primaryColor } as React.CSSProperties}
                    disabled={!isPreview}
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-3 px-6 rounded-lg font-semibold text-white"
                  style={{ backgroundColor: primaryColor }}
                  disabled={!isPreview}
                >
                  Send Message
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </section>
  )
} 