import { Section, HeroSection, AboutSection } from '@/types/builder'
import { Button } from '@/components/ui/button'
import { useState } from 'react'

interface SectionEditorProps {
  section?: Section
  onUpdate: (section: Section) => void
}

export function SectionEditor({ section, onUpdate }: SectionEditorProps) {
  if (!section) return null

  const [localSection, setLocalSection] = useState(section)

  const handleSave = () => {
    onUpdate(localSection)
  }

  const renderEditor = () => {
    switch (section._type) {
      case 'hero':
        const heroSection = localSection as HeroSection
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Headline
              </label>
              <input
                type="text"
                value={heroSection.headline || ''}
                onChange={(e) => setLocalSection({
                  ...heroSection,
                  headline: e.target.value
                })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Subheadline
              </label>
              <textarea
                value={heroSection.subheadline || ''}
                onChange={(e) => setLocalSection({
                  ...heroSection,
                  subheadline: e.target.value
                })}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Call to Action Text
              </label>
              <input
                type="text"
                value={heroSection.ctaText || ''}
                onChange={(e) => setLocalSection({
                  ...heroSection,
                  ctaText: e.target.value
                })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                CTA Link
              </label>
              <input
                type="url"
                value={heroSection.ctaLink || ''}
                onChange={(e) => setLocalSection({
                  ...heroSection,
                  ctaLink: e.target.value
                })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="https://..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Layout
              </label>
              <select
                value={heroSection.layout}
                onChange={(e) => setLocalSection({
                  ...heroSection,
                  layout: e.target.value as 'center' | 'left' | 'right'
                })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
              >
                <option value="center">Center</option>
                <option value="left">Left</option>
                <option value="right">Right</option>
              </select>
            </div>
          </div>
        )

      case 'about':
        const aboutSection = localSection as AboutSection
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Title
              </label>
              <input
                type="text"
                value={aboutSection.title || ''}
                onChange={(e) => setLocalSection({
                  ...aboutSection,
                  title: e.target.value
                })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Content
              </label>
              <textarea
                value={aboutSection.content?.[0]?.children?.[0]?.text || ''}
                onChange={(e) => setLocalSection({
                  ...aboutSection,
                  content: [{
                    _type: 'block',
                    children: [{ _type: 'span', text: e.target.value }]
                  }]
                })}
                rows={5}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Layout
              </label>
              <select
                value={aboutSection.layout}
                onChange={(e) => setLocalSection({
                  ...aboutSection,
                  layout: e.target.value as 'image-left' | 'image-right' | 'image-top'
                })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
              >
                <option value="image-left">Image Left</option>
                <option value="image-right">Image Right</option>
                <option value="image-top">Image Top</option>
              </select>
            </div>
          </div>
        )

      default:
        return (
          <div className="text-center py-8 text-gray-500">
            <p>Editing for {section._type} sections coming soon!</p>
          </div>
        )
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-medium text-gray-900 capitalize">
          {section._type} Section
        </h3>
      </div>
      
      {renderEditor()}
      
      <div className="pt-4 border-t border-gray-200">
        <Button onClick={handleSave} className="w-full">
          Update Section
        </Button>
      </div>
    </div>
  )
} 