import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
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

export const metadata: Metadata = {
  title: "Elevyn",
  description: "Powered by Elevyn",
  icons: {
    icon: '/elevynlogo.png',
    shortcut: '/elevynlogo.png',
    apple: '/apple-touch-icon.png',
  },
  openGraph: {
    title: "Elevyn",
    description: "Powered by Elevyn",
    images: ['/elevynlogo.png'],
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
          className={`${geistSans.variable} ${geistMono.variable} antialiased`}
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
