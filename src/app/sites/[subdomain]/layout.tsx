import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import '@/app/globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Site',
  description: 'A beautiful site powered by Elevyn',
}

export default function SubdomainLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // Nested layouts should not render their own <html> or <head> elements.
  // Instead, we rely on the root `app/layout.tsx` for those tags and for loading global CSS (including Tailwind).
  return (
    <div className={inter.className + " light"}>
          {children}
        </div>
  )
} 