'use client'

import { useRouter } from 'next/navigation'
import { useEffect, use } from 'react'

interface PublicPageProps {
  params: Promise<{
    subdomain: string
    pageSlug: string
  }>
}

export default function PublicPage({ params }: PublicPageProps) {
  const { subdomain: _subdomain, pageSlug: _pageSlug } = use(params)
  const router = useRouter()

  useEffect(() => {
    // For now, redirect to dashboard since the public site API isn't implemented yet
    router.push('/dashboard')
  }, [router])

  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto mb-4"></div>
        <p>Loading page...</p>
      </div>
    </div>
  )
} 