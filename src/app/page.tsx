import Link from "next/link";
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
// import { TestimonialSection } from "@/components/landing-page/TestimonialSection";

export default function LandingPage() {
  return (
    <>
      <div 
        style={{ 
          overflowX: "hidden",
        }}
      >
      
      {/* Hero Section with Background */}
      <div className="relative overflow-hidden">
        {/* Background image with Next.js Image component */}
        <div className="absolute inset-0 z-0">
          <Image
            src="/95d965c880ce29f7bfafb30ec774ec2cd92b3016-min.jpg"
            alt="Hero background"
            fill
            className="object-contain object-top opacity-30"
            priority
            sizes="100vw"
          />
        </div>
        
        {/* Content wrapper */}
        <div className="relative z-10">
        {/* Blurred overlay at bottom */}
        <div
          className="absolute inset-x-0"
          style={{
            height: "505px",
            background: "#FFF",
            filter: "blur(60px)",
            bottom: "-200px",
          }}
        />

        {/* Main content container */}
        <div
          className="relative w-full h-full flex flex-col items-center"
          style={{ paddingTop: "16px" }}
        >
          {/* Navigation Header */}
          <div className="flex justify-between items-center w-full max-w-6xl px-4 md:px-14 h-[42px]">
            {/* Logo */}
            <div className="flex items-center h-[28px]">
              <div className="relative w-[120px] md:w-[150px] h-[27px] pr-[30px] md:pr-[38.58px] pl-[10px] md:pl-[15px]">
                <Image
                  src="/elevynlogo.png"
                  alt="Elevyn Logo"
                  width={27}
                  height={24}
                  className="absolute w-[20px] md:w-[27px] h-5 md:h-6 top-[1px] left-[-8px] md:left-[-10px] object-cover"
                  priority
                />
                <span className="absolute left-[20px] md:left-[30px] top-[-7px] md:top-[-9px] font-medium text-gray-800 text-xl md:text-[28px]">
                  elevyn
                </span>
              </div>
            </div>

            {/* Navigation Links and Login Button */}
            <div className="flex items-center gap-4 md:gap-8">
              {/* Navigation Links - Hidden on mobile */}
              <div className="hidden md:flex items-center gap-6">
                <Link
                  href="#how-it-works"
                  className="font-normal text-[#1f293799] text-lg text-center tracking-[-0.18px] leading-[26px] no-underline whitespace-nowrap"
                >
                  How it Works
                </Link>
                <Link
                  href="#why-us"
                  className="font-normal text-[#1f293799] text-lg text-center tracking-[-0.18px] leading-[26px] no-underline whitespace-nowrap"
                >
                  Why us?
                </Link>
              </div>

              {/* Login Button */}
              <Link
                href="/auth/login"
                className="inline-flex h-[35px] md:h-[42px] items-center gap-[6px] md:gap-[9px] pt-[3px] md:pt-[5px] pb-[5px] md:pb-[7px] px-[8px] md:px-[11px] relative rounded-[12px] md:rounded-[14px] shadow-[0px_3px_1px_#1f29370a] no-underline"
                style={{
                  background: 'linear-gradient(135deg, #93C5FD 0%, #60A5FA 100%)',
                }}
              >
                <span className="relative w-fit font-bold text-white text-sm md:text-lg tracking-[0] leading-[20px] md:leading-[23px] whitespace-nowrap">
                  Log in
                </span>
              </Link>
            </div>
          </div>

          {/* Main Content */}
          <div
            className="flex flex-col items-center w-full max-w-6xl mt-16 md:mt-28"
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
              <h1 className="relative w-full max-w-[800px] font-semibold text-gray-800 text-2xl sm:text-3xl md:text-4xl lg:text-[50px] text-center tracking-[-1px] sm:tracking-[-1.5px] md:tracking-[-2px] lg:tracking-[-2.50px] leading-8 sm:leading-10 md:leading-12 lg:leading-[67px]">
                The First AI Team That Designs, Produces, &amp; Ships Your Product
              </h1>
            </div>

            {/* What do you want to create Section */}
            {/* <div
              className="flex flex-col w-[780px] items-start gap-8 p-6 mt-8 relative bg-white rounded-[18px] shadow-[0px_3px_1px_#1f29370d]"
            >
              <h2 className="relative w-[314px] font-normal text-[#1f293780] text-[15px] tracking-[-0.15px] leading-[23px]">
                What do you want to create?
              </h2>

              <div className="flex items-center justify-between relative self-stretch w-full">
                <Link href="/builder" className="no-underline">
                  <div
                    className="flex w-[344px] items-center gap-[42px] p-6 relative rounded-3xl overflow-hidden shadow-[0px_3px_1px_#1f29370a] cursor-pointer hover:opacity-90 transition-opacity"
                    style={{ background: 'linear-gradient(135deg, #EBF8FF 0%, #DBEAFE 100%)' }}
                  >
                    <div className="inline-flex flex-col items-start gap-[7px] relative">
                      <h3 className="relative w-fit font-semibold text-gray-800 text-lg tracking-[-0.36px] leading-6 whitespace-nowrap">
                        A Brand From Scratch
                      </h3>
                      <p className="relative w-[314px] font-normal text-[#1f293780] text-[15px] tracking-[-0.15px] leading-[23px]">
                        For entrepreneurs &amp; influencers ready to build something of their own
                      </p>
                    </div>
                  </div>
                </Link>

                <Link href="/chat" className="no-underline">
                  <div
                    className="flex w-[342px] items-center gap-[42px] p-6 relative rounded-3xl overflow-hidden shadow-[0px_3px_1px_#1f29370a] cursor-pointer hover:opacity-90 transition-opacity"
                    style={{ background: 'linear-gradient(135deg, #EBF8FF 0%, #DBEAFE 100%)' }}
                  >
                    <div className="inline-flex flex-col items-start gap-[7px] relative">
                      <h3 className="relative w-fit font-semibold text-gray-800 text-lg tracking-[-0.36px] leading-6 whitespace-nowrap">
                        A One Time Custom Order
                      </h3>
                      <p className="relative w-[314px] font-normal text-[#1f293780] text-[15px] tracking-[-0.15px] leading-[23px]">
                        For businesses, teams, &amp; individuals who<br />want to create premium personalized products
                      </p>
                    </div>
                  </div>
                </Link>
              </div>
            </div> */}
            <WhatDoYouWantToCreateSection />
            
          </div>
        </div>
      </div>
        
        {/* Rest of Content - Seamlessly integrated */}
        <div className="container mx-auto px-4 py-16">
          <div className="max-w-7xl mx-auto space-y-8">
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
      </div>

      {/* Footer */}
      <footer className="bg-gradient-to-t from-blue-200 to-white py-12">
        <div className="container mx-auto px-4 text-center">
          <div className="flex flex-wrap justify-center items-center gap-8 mb-6">
            <Link href="/privacy" className="text-gray-600 hover:text-gray-900 transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="text-gray-600 hover:text-gray-900 transition-colors">
              Terms of Service
        </Link>
            <a href="mailto:team@tryelevyn.com" className="text-gray-600 hover:text-gray-900 transition-colors">
            team@tryelevyn.com
            </a>
          </div>
          <p className="text-gray-500 text-sm">
            © 2025 Elevyn. All rights reserved.
          </p>
        </div>
      </footer>
    </>
  );
}
