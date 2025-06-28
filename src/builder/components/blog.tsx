import { BlogSection } from '@/types/builder'
import Image from 'next/image'
import { Calendar } from 'lucide-react'

interface BlogProps extends BlogSection {
  isPreview?: boolean
  primaryColor?: string
  secondaryColor?: string
}

export function Blog({ 
  title, 
  description, 
  posts = [],
  isPreview = false,
  primaryColor = '#000000',
  secondaryColor: _secondaryColor = '#ffffff'
}: BlogProps) {
  return (
    <section className="py-20 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h2 
            className="text-4xl md:text-5xl font-bold mb-6"
            style={{ color: primaryColor }}
          >
            {title || 'Latest Posts'}
          </h2>
          {description && (
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              {description}
            </p>
          )}
        </div>

        {posts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {posts.map((post, index) => (
              <article
                key={index}
                className="bg-white rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-300"
              >
                {post.image?.src && (
                  <div className="relative aspect-video">
                    <Image
                      src={post.image.src}
                      alt={post.image.alt || post.title}
                      fill
                      className="object-cover"
                    />
                  </div>
                )}
                
                <div className="p-6">
                  <div className="flex items-center text-sm text-gray-500 mb-3">
                    <Calendar className="w-4 h-4 mr-2" />
                    {new Date(post.date).toLocaleDateString()}
                  </div>
                  
                  <h3 
                    className="text-xl font-semibold mb-3"
                    style={{ color: primaryColor }}
                  >
                    {post.title}
                  </h3>
                  
                  <p className="text-gray-600 leading-relaxed">
                    {post.excerpt}
                  </p>
                  
                  <div className="mt-4">
                    <span 
                      className="text-sm font-medium hover:underline cursor-pointer"
                      style={{ color: primaryColor }}
                    >
                      Read More →
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : !isPreview ? (
          <div className="text-center py-16">
            <div 
              className="inline-flex items-center justify-center w-16 h-16 rounded-full mb-4"
              style={{ backgroundColor: primaryColor + '10' }}
            >
              <span className="text-2xl" style={{ color: primaryColor }}>📝</span>
            </div>
            <h3 className="text-xl font-semibold mb-2" style={{ color: primaryColor }}>
              Add Blog Posts
            </h3>
            <p className="text-gray-600">Share your thoughts and expertise with your audience</p>
          </div>
        ) : null}
      </div>
    </section>
  )
} 