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
  return (
    <html lang="en" className="light">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <style dangerouslySetInnerHTML={{
          __html: `
            /* Complete CSS Variables Setup - Matching main app exactly */
            :root {
              /* Core Design System */
              --radius: 0.625rem;
              
              /* Light Theme Colors (oklch format) */
              --background: oklch(1 0 0);
              --foreground: oklch(0.13 0.028 261.692);
              --card: oklch(1 0 0);
              --card-foreground: oklch(0.13 0.028 261.692);
              --popover: oklch(1 0 0);
              --popover-foreground: oklch(0.13 0.028 261.692);
              --primary: oklch(0.21 0.034 264.665);
              --primary-foreground: oklch(0.985 0.002 247.839);
              --secondary: oklch(49.1% 0.27 292.581);
              --secondary-foreground: oklch(0.9706 0.0099 321.88);
              --muted: oklch(0.967 0.003 264.542);
              --muted-foreground: oklch(0.551 0.027 264.364);
              --accent: oklch(0.967 0.003 264.542);
              --accent-foreground: oklch(0.21 0.034 264.665);
              --destructive: oklch(0.577 0.245 27.325);
              --destructive-foreground: oklch(0.985 0.002 247.839);
              --border: oklch(0.928 0.006 264.531);
              --input: oklch(0.928 0.006 264.531);
              --ring: oklch(0.707 0.022 261.325);
              
              /* Chart Colors */
              --chart-1: oklch(0.646 0.222 41.116);
              --chart-2: oklch(0.6 0.118 184.704);
              --chart-3: oklch(0.398 0.07 227.392);
              --chart-4: oklch(0.828 0.189 84.429);
              --chart-5: oklch(0.769 0.188 70.08);
              
              /* Sidebar Colors */
              --sidebar: oklch(0.985 0.002 247.839);
              --sidebar-foreground: oklch(0.13 0.028 261.692);
              --sidebar-primary: oklch(0.21 0.034 264.665);
              --sidebar-primary-foreground: oklch(0.985 0.002 247.839);
              --sidebar-accent: oklch(0.967 0.003 264.542);
              --sidebar-accent-foreground: oklch(0.21 0.034 264.665);
              --sidebar-border: oklch(0.928 0.006 264.531);
              --sidebar-ring: oklch(0.707 0.022 261.325);
              
              /* Fallback HSL values for older browsers */
              --background-hsl: 0 0% 100%;
              --foreground-hsl: 222.2 84% 4.9%;
              --primary-hsl: 222.2 47.4% 11.2%;
              --primary-foreground-hsl: 210 40% 98%;
              --secondary-hsl: 210 40% 96%;
              --secondary-foreground-hsl: 222.2 84% 4.9%;
              --muted-hsl: 210 40% 96%;
              --muted-foreground-hsl: 215.4 16.3% 46.9%;
              --border-hsl: 214.3 31.8% 91.4%;
              --input-hsl: 214.3 31.8% 91.4%;
              
              /* Additional utility variables */
              --font-sans: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji";
              --font-mono: ui-monospace, SFMono-Regular, "SF Mono", Consolas, "Liberation Mono", Menlo, monospace;
            }
            
            /* Dark theme support */
            .dark {
              --background: oklch(0.13 0.028 261.692);
              --foreground: oklch(0.985 0.002 247.839);
              --card: oklch(0.21 0.034 264.665);
              --card-foreground: oklch(0.985 0.002 247.839);
              --popover: oklch(0.21 0.034 264.665);
              --popover-foreground: oklch(0.985 0.002 247.839);
              --primary: oklch(0.928 0.006 264.531);
              --primary-foreground: oklch(0.21 0.034 264.665);
              --secondary: oklch(49.1% 0.27 292.581);
              --secondary-foreground: oklch(0.9706 0.0099 321.88);
              --muted: oklch(0.278 0.033 256.848);
              --muted-foreground: oklch(0.707 0.022 261.325);
              --accent: oklch(0.278 0.033 256.848);
              --accent-foreground: oklch(0.985 0.002 247.839);
              --destructive: oklch(0.704 0.191 22.216);
              --border: oklch(1 0 0 / 10%);
              --input: oklch(1 0 0 / 15%);
              --ring: oklch(0.551 0.027 264.364);
            }
            
            /* Global resets and base styles */
            *, *::before, *::after {
              box-sizing: border-box;
              border-width: 0;
              border-style: solid;
              border-color: oklch(var(--border));
            }
            
            /* Fallback for browsers that don't support oklch */
            @supports not (color: oklch(1 0 0)) {
              *, *::before, *::after {
                border-color: hsl(var(--border-hsl));
              }
              
              body {
                background-color: hsl(var(--background-hsl)) !important;
                color: hsl(var(--foreground-hsl)) !important;
              }
            }
            
            html {
              font-family: var(--font-sans);
              line-height: 1.5;
              -webkit-text-size-adjust: 100%;
              -moz-tab-size: 4;
              tab-size: 4;
              font-feature-settings: normal;
              font-variation-settings: normal;
            }
            
            body {
              margin: 0;
              background-color: oklch(var(--background));
              color: oklch(var(--foreground));
              font-family: var(--font-sans);
              line-height: inherit;
              -webkit-font-smoothing: antialiased;
              -moz-osx-font-smoothing: grayscale;
            }
            
            /* Ensure proper text rendering */
            h1, h2, h3, h4, h5, h6 {
              font-size: inherit;
              font-weight: inherit;
              margin: 0;
              color: inherit;
            }
            
            p {
              margin: 0;
              color: inherit;
            }
            
            a {
              color: inherit;
              text-decoration: inherit;
            }
            
            button {
              font-family: inherit;
              font-size: 100%;
              font-weight: inherit;
              line-height: inherit;
              color: inherit;
              margin: 0;
              padding: 0;
              background-color: transparent;
              background-image: none;
              border: 0;
              cursor: pointer;
            }
            
            input, textarea, select {
              font-family: inherit;
              font-size: 100%;
              font-weight: inherit;
              line-height: inherit;
              color: inherit;
              margin: 0;
              padding: 0;
              background-color: transparent;
              border: 0;
            }
            
            /* Image optimization */
            img, svg {
              display: block;
              vertical-align: middle;
              max-width: 100%;
              height: auto;
            }
            
            /* Animation keyframes */
            @keyframes fadeIn {
              from {
                opacity: 0;
                transform: translateY(10px);
              }
              to {
                opacity: 1;
                transform: translateY(0);
              }
            }
            
            .animate-fade-in {
              animation: fadeIn 0.3s ease-out forwards;
            }
            
            .word-fade-in {
              animation: fadeIn 0.5s ease-out forwards;
            }
            
            /* Scrollbar styling */
            ::-webkit-scrollbar {
              width: 6px;
            }
            
            ::-webkit-scrollbar-track {
              background: transparent;
            }
            
            ::-webkit-scrollbar-thumb {
              background: oklch(var(--muted));
              border-radius: 3px;
            }
            
            ::-webkit-scrollbar-thumb:hover {
              background: oklch(var(--muted-foreground));
            }
            
            /* Focus styles */
            :focus-visible {
              outline: 2px solid oklch(var(--ring));
              outline-offset: 2px;
            }
            
            /* Loading state styles */
            .loading {
              opacity: 0.6;
              pointer-events: none;
            }
            
            /* Error state styles */
            .error {
              color: oklch(var(--destructive));
              background-color: oklch(var(--destructive) / 0.1);
              border-color: oklch(var(--destructive));
            }
            
            /* Ensure proper container behavior */
            .container {
              width: 100%;
              margin-left: auto;
              margin-right: auto;
              padding-left: 1rem;
              padding-right: 1rem;
            }
            
            /* Responsive container max-widths */
            @media (min-width: 640px) {
              .container {
                max-width: 640px;
              }
            }
            
            @media (min-width: 768px) {
              .container {
                max-width: 768px;
              }
            }
            
            @media (min-width: 1024px) {
              .container {
                max-width: 1024px;
              }
            }
            
            @media (min-width: 1280px) {
              .container {
                max-width: 1280px;
              }
            }
            
            @media (min-width: 1536px) {
              .container {
                max-width: 1536px;
              }
            }
            
            /* Print styles */
            @media print {
              * {
                color-adjust: exact;
              }
            }
            
            /* Reduce motion for accessibility */
            @media (prefers-reduced-motion: reduce) {
              *, *::before, *::after {
                animation-duration: 0.01ms !important;
                animation-iteration-count: 1 !important;
                transition-duration: 0.01ms !important;
                scroll-behavior: auto !important;
              }
            }
          `
        }} />
      </head>
      <body className={`${inter.className} antialiased min-h-screen bg-background text-foreground`}>
        <div id="__next" className="min-h-screen">
          {children}
        </div>
      </body>
    </html>
  )
} 