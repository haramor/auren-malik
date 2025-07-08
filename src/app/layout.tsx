import type { Metadata } from "next";
import { Geist, Geist_Mono, Inter } from "next/font/google";
import "./globals.css";
import { SessionProvider } from "next-auth/react";
import { auth } from "@/lib/auth";
import { Toaster } from "sonner";
import { Analytics } from "@vercel/analytics/next";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Elevyn",
  description: "Powered by Elevyn",
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
  ),
  // icons: {
  //   icon: '/4eb21e35-0019-41b4-9254-85c87efe2f45.png',
  //   shortcut: '/4eb21e35-0019-41b4-9254-85c87efe2f45.png',
  //   apple: '/apple-touch-icon-blue.png',
  // },
  // openGraph: {
  //   title: "Elevyn",
  //   description: "Powered by Elevyn",
  //   images: ['/4eb21e35-0019-41b4-9254-85c87efe2f45.png'],
  // },
  icons: {
    icon: "/android-chrome-512x512-circle.png",
    shortcut: "/android-chrome-512x512-circle.png",
    apple: "/apple-touch-icon-circle.png",
  },
  openGraph: {
    title: "Elevyn",
    description: "Powered by Elevyn",
    images: ["/elevynlogo-circle.png"],
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await auth();

  return (
    <SessionProvider session={session}>
      <Analytics />
      <html lang="en">
        <body
          className={`${geistSans.variable} ${geistMono.variable} ${inter.variable} antialiased`}
        >
          {children}
          <Toaster
            position="bottom-right"
            richColors
            expand={false}
            duration={4000}
          />
        </body>
      </html>
    </SessionProvider>
  );
}
