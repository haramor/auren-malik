// import Link from "next/link";
import Image from "next/image";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
// import { Search, Sparkles, Users, Package, ChevronDown } from "lucide-react";
import { AnimatedTextSection } from "@/components/landing-page/AnimatedTextSection";
import { PricingSection } from "@/components/landing-page/PricingSection";
import { FAQSection } from "@/components/landing-page/FAQSection";
import { UseCasesSection } from "@/components/landing-page/UseCasesSection";
// import { FrameOne, FrameTwo, FrameThree, FrameFour, FrameFive } from "@/components/landing-page/Frame";
import HorizontalFrameScroller from "@/components/landing-page/HorizontalFrameScroller";
import WhatDoYouWantToCreateSection from "@/components/landing-page/WhatDoYouWantToCreateSection";
import TypedText from "@/components/landing-page/TypedText";
import { Header } from "@/components/landing-page/Header";
import { Footer } from "@/components/landing-page/Footer";
import { ParticleEffect } from "@/components/landing-page/ParticleEffect";
// import { TestimonialSection } from "@/components/landing-page/TestimonialSection";

export default function LandingPage() {
  return (
    <>
      <div className="overflow-x-hidden">
        
        {/* Hero Section with fixed height */}
        <div className="relative h-[800px] w-full">
          <Image
            src="/95d965c880ce29f7bfafb30ec774ec2cd92b3016-min.jpg"
            alt="Hero background"
            fill
            style={{
              objectFit: 'cover',     // cover & crop sides
              objectPosition: 'top',  // keep the top in frame
            }}
            className="opacity-30"
            priority
            sizes="100vw"
          />
        
          {/* Content wrapper */}
          <div className="relative z-10">
            {/* Gradient overlay at bottom - fades upward */}
            <div
              className="absolute inset-x-0"
              style={{
                height: "500px",
                background: "linear-gradient(to top, rgba(255, 255, 255, 1) 0%, rgba(255, 255, 255, 0.95) 40%, rgba(255, 255, 255, 0.7) 50%, rgba(255, 255, 255, 0) 100%)",
                bottom: "-100px",
                zIndex: 3,
              }}
            />

            {/* Main content container */}
            <div
              className="relative w-full h-full flex flex-col items-center"
              style={{ paddingTop: "16px" }}
            >
              {/* Navigation Header */}
              <Header />

              {/* Main Content */}
              <div
                className="flex flex-col items-center w-full max-w-7xl mt-16 md:mt-28"
                style={{
                  gap: "10px",
                }}
              >
                {/* Hero Section */}
                <div
                  className="flex flex-col items-center self-stretch px-4"
                  style={{ gap: "10px" }}
                >
                  {/* Subheading */}
                  <p className="relative w-full max-w-[780px] font-medium text-[#707c8e] text-sm md:text-base text-center tracking-[-0.48px] leading-5 md:leading-6">
                    The Fastest &amp; Easiest Way To Launch A Brand - For Free
                  </p>

                  {/* Main heading */}
                  <TypedText />
                </div>

                <WhatDoYouWantToCreateSection />
              </div>
            </div>
          </div>
        </div>
        
        {/* Rest of Content - Seamlessly integrated */}
        <div className="container mx-auto px-4 py-16 mt-6">
          <div className="max-w-7xl mx-auto space-y-8">
            {/* Particle Effect Section - Between waitlist and horizontal frames */}
            <div className="relative min-h-[400px] w-full">
              <ParticleEffect />
            </div>
            
            {/* Horizontal scrolling frames */}
            <div id="how-it-works">
              <HorizontalFrameScroller />
            </div>

            {/* Use Cases Section */}
            <UseCasesSection />

            {/* Value Proposition Section */}
            <div id="why-us">
              <AnimatedTextSection />
            </div>

            {/* Testimonial Section */}
            {/* <TestimonialSection /> */}

            {/* Pricing Section */}
            <div id="pricing">
              <PricingSection />
            </div>

            {/* FAQ Section */}
            <FAQSection />

            {/* Final CTA */}
            {/* VisionInput is now part of AnimatedTextSection */}
          </div>
        </div>
      </div>

      {/* Footer */}
      <Footer />
    </>
  );
}
