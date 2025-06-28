import { PortfolioSection } from '@/types/builder'
import Image from 'next/image'
import { ExternalLink } from 'lucide-react'

interface PortfolioProps extends PortfolioSection {
  isPreview?: boolean
  primaryColor?: string
  secondaryColor?: string
}

export function Portfolio({ 
  title, 
  description, 
  projects = [],
  isPreview = false,
  primaryColor = '#000000',
  secondaryColor = '#ffffff'
}: PortfolioProps) {
  return (
    <section className="py-20 px-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-16">
          <h2 
            className="text-4xl md:text-5xl font-bold mb-6"
            style={{ color: primaryColor }}
          >
            {title || 'Our Work'}
          </h2>
          {description && (
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              {description}
            </p>
          )}
        </div>

        {/* Projects Grid */}
        {projects.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {projects.map((project, index) => (
              <div
                key={index}
                className="group bg-white rounded-lg overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300"
              >
                {/* Project Image */}
                <div className="relative aspect-video bg-gray-100">
                  {project.image?.src ? (
                    <Image
                      src={project.image.src}
                      alt={project.image.alt || project.title}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <div className="text-4xl text-gray-300">🖼️</div>
                    </div>
                  )}
                  
                  {/* Overlay */}
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300" />
                  
                  {/* Link Icon */}
                  {project.link && (
                    <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <div 
                        className="p-2 rounded-full"
                        style={{ backgroundColor: secondaryColor }}
                      >
                        <ExternalLink 
                          className="w-4 h-4"
                          style={{ color: primaryColor }}
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Project Info */}
                <div className="p-6">
                  <h3 
                    className="text-xl font-semibold mb-3"
                    style={{ color: primaryColor }}
                  >
                    {project.title}
                  </h3>
                  <p className="text-gray-600 mb-4 leading-relaxed">
                    {project.description}
                  </p>
                  
                  {/* Tags */}
                  {project.tags && project.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {project.tags.map((tag, tagIndex) => (
                        <span
                          key={tagIndex}
                          className="px-3 py-1 text-xs font-medium rounded-full"
                          style={{ 
                            backgroundColor: primaryColor + '10',
                            color: primaryColor
                          }}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Click overlay for links */}
                {project.link && (
                  <a
                    href={project.link}
                    target={isPreview ? '_blank' : undefined}
                    rel="noopener noreferrer"
                    className="absolute inset-0 z-10"
                  />
                )}
              </div>
            ))}
          </div>
        ) : !isPreview ? (
          // Placeholder when no projects and not in preview
          <div className="text-center py-16">
            <div 
              className="inline-flex items-center justify-center w-16 h-16 rounded-full mb-4"
              style={{ backgroundColor: primaryColor + '10' }}
            >
              <span 
                className="text-2xl"
                style={{ color: primaryColor }}
              >
                🎨
              </span>
            </div>
            <h3 
              className="text-xl font-semibold mb-2"
              style={{ color: primaryColor }}
            >
              Showcase Your Work
            </h3>
            <p className="text-gray-600">
              Add projects to display your portfolio and attract clients
            </p>
          </div>
        ) : null}
      </div>
    </section>
  )
} 