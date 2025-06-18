import { Section as SectionType } from '@/types/builder'
import { Hero } from './hero'
import { About } from './about'
import { Services } from './services'
import { Portfolio } from './portfolio'
import { Testimonials } from './testimonials'
import { Contact } from './contact'
import { Blog } from './blog'
import { Custom } from './custom'

interface SectionProps {
  section: SectionType
  isPreview?: boolean
  primaryColor?: string
  secondaryColor?: string
  isSelected?: boolean
  onSelect?: (sectionId: string) => void
}

export function Section({ 
  section, 
  isPreview = false, 
  primaryColor, 
  secondaryColor,
  isSelected = false,
  onSelect
}: SectionProps) {
  const handleClick = () => {
    if (!isPreview && onSelect) {
      onSelect(section._key)
    }
  }

  const sectionProps = {
    ...section,
    isPreview,
    primaryColor,
    secondaryColor
  }

  const renderSection = () => {
    switch (section._type) {
      case 'hero':
        return <Hero {...sectionProps} />
      case 'about':
        return <About {...sectionProps} />
      case 'services':
        return <Services {...sectionProps} />
      case 'portfolio':
        return <Portfolio {...sectionProps} />
      case 'testimonials':
        return <Testimonials {...sectionProps} />
      case 'contact':
        return <Contact {...sectionProps} />
      case 'blog':
        return <Blog {...sectionProps} />
      case 'custom':
        return <Custom {...sectionProps} />
      default:
        return (
          <div className="min-h-[200px] flex items-center justify-center bg-gray-100">
            <p className="text-gray-500">Unknown section type: {section._type}</p>
          </div>
        )
    }
  }

  return (
    <div
      className={`relative ${!isPreview ? 'cursor-pointer' : ''} ${
        isSelected ? 'ring-2 ring-blue-500' : ''
      }`}
      onClick={handleClick}
    >
      {renderSection()}
      
      {/* Edit Overlay (shown when not in preview) */}
      {!isPreview && (
        <div className="absolute inset-0 bg-blue-500/10 opacity-0 hover:opacity-100 transition-opacity duration-200 flex items-center justify-center">
          <div className="bg-white px-3 py-1 rounded-md shadow-md text-sm font-medium text-gray-700">
            Click to edit {section._type}
          </div>
        </div>
      )}
    </div>
  )
} 