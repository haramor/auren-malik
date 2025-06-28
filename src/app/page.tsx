// // import Link from "next/link";
// import Image from "next/image";
// // import { Button } from "@/components/ui/button";
// // import { Input } from "@/components/ui/input";
// // import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
// // import { Search, Sparkles, Users, Package, ChevronDown } from "lucide-react";
// import { AnimatedTextSection } from "@/components/landing-page/AnimatedTextSection";
// import { PricingSection } from "@/components/landing-page/PricingSection";
// import { FAQSection } from "@/components/landing-page/FAQSection";
// import { UseCasesSection } from "@/components/landing-page/UseCasesSection";
// // import { FrameOne, FrameTwo, FrameThree, FrameFour, FrameFive } from "@/components/landing-page/Frame";
// import HorizontalFrameScroller from "@/components/landing-page/HorizontalFrameScroller";
// import WhatDoYouWantToCreateSection from "@/components/landing-page/WhatDoYouWantToCreateSection";
// import TypedText from "@/components/landing-page/TypedText";
// import { Header } from "@/components/landing-page/Header";
// import { Footer } from "@/components/landing-page/Footer";
// import { ParticleEffect } from "@/components/landing-page/ParticleEffect";
// // import { TestimonialSection } from "@/components/landing-page/TestimonialSection";

// export default function LandingPage() {
//   return (
//     <>
//       <div className="overflow-x-hidden">

//         {/* Hero Section with fixed height */}
//         <div className="relative h-[800px] w-full">
//           <Image
//             src="/95d965c880ce29f7bfafb30ec774ec2cd92b3016-min.jpg"
//             alt="Hero background"
//             fill
//             style={{
//               objectFit: 'cover',     // cover & crop sides
//               objectPosition: 'top',  // keep the top in frame
//             }}
//             className="opacity-30"
//             priority
//             sizes="100vw"
//           />

//           {/* Content wrapper */}
//           <div className="relative z-10">
//             {/* Gradient overlay at bottom - fades upward */}
//             <div
//               className="absolute inset-x-0"
//               style={{
//                 height: "500px",
//                 background: "linear-gradient(to top, rgba(255, 255, 255, 1) 0%, rgba(255, 255, 255, 0.95) 40%, rgba(255, 255, 255, 0.7) 50%, rgba(255, 255, 255, 0) 100%)",
//                 bottom: "-100px",
//                 zIndex: 3,
//               }}
//             />

//             {/* Main content container */}
//             <div
//               className="relative w-full h-full flex flex-col items-center"
//               style={{ paddingTop: "16px" }}
//             >
//               {/* Navigation Header */}
//               <Header />

//               {/* Main Content */}
//               <div
//                 className="flex flex-col items-center w-full max-w-7xl mt-16 md:mt-28"
//                 style={{
//                   gap: "10px",
//                 }}
//               >
//                 {/* Hero Section */}
//                 <div
//                   className="flex flex-col items-center self-stretch px-4"
//                   style={{ gap: "10px" }}
//                 >
//                   {/* Subheading */}
//                   <p className="relative w-full max-w-[780px] font-medium text-[#707c8e] text-sm md:text-base text-center tracking-[-0.48px] leading-5 md:leading-6">
//                     The Fastest &amp; Easiest Way To Launch A Brand - For Free
//                   </p>

//                   {/* Main heading */}
//                   <TypedText />
//                 </div>

//                 <WhatDoYouWantToCreateSection />
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* Rest of Content - Seamlessly integrated */}
//         <div className="container mx-auto px-4 py-16 mt-6">
//           <div className="max-w-7xl mx-auto space-y-8">
//             {/* Particle Effect Section - Between waitlist and horizontal frames */}
//             <div className="relative min-h-[400px] w-full">
//               <ParticleEffect />
//             </div>

//             {/* Horizontal scrolling frames */}
//             <div id="how-it-works">
//               <HorizontalFrameScroller />
//             </div>

//             {/* Use Cases Section */}
//             <UseCasesSection />

//             {/* Value Proposition Section */}
//             <div id="why-us">
//               <AnimatedTextSection />
//             </div>

//             {/* Testimonial Section */}
//             {/* <TestimonialSection /> */}

//             {/* Pricing Section */}
//             <div id="pricing">
//               <PricingSection />
//             </div>

//             {/* FAQ Section */}
//             <FAQSection />

//             {/* Final CTA */}
//             {/* VisionInput is now part of AnimatedTextSection */}
//           </div>
//         </div>
//       </div>

//       {/* Footer */}
//       <Footer />
//     </>
//   );
// }

"use client";

import { useState } from "react";
import { ArrowRight, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";
import TypingAnimation from "@/components/landing-page/TypingAnimation";
import { AuroraBackground } from "@/components/landing-page/AuroraBackground";
import { useMobileDetect } from "@/hooks/use-mobile-detect";
import MobileLandingPage from "@/components/landing-page/MobileLandingPage";
import { useWaitlistCount } from "@/hooks/use-waitlist-count";
import { AnimatedCounter } from "@/components/ui/animated-counter";

const Index = () => {
  const isMobile = useMobileDetect(768); // 768px breakpoint
  const [email, setEmail] = useState("");
  const [isSubscribed, setIsSubscribed] = useState(false);
  const { count: waitlistCount, incrementCount } = useWaitlistCount();

  // Render mobile version for screens < 768px
  if (isMobile) {
    return <MobileLandingPage />;
  }

  const typingTexts = [
    "a clothing brand from scratch",
    "a beauty or skincare line",
    "a wellness brand - from gymwear to protein bars",
    "custom products your audience will love",
  ];

  const handleWaitlistSignup = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !email.includes("@")) {
      toast.error("Please enter a valid email address");
      return;
    }

    try {
      const response = await fetch("/api/waitlist", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          timestamp: new Date().toISOString(),
        }),
      });

      if (response.ok) {
        setIsSubscribed(true);
        incrementCount(); // Update count in real-time
        toast.success("🎉 You're on the waitlist!", {
          description: "We'll notify you as soon as we launch.",
        });
        setEmail("");
      } else {
        throw new Error("Failed to join waitlist");
      }
    } catch (_error) {
      toast.error("Something went wrong", {
        description: "Please try again later.",
      });
    }
  };

  return (
    <AuroraBackground className="bg-gradient-to-br from-blue-50 via-blue-100 to-indigo-100">
      <div className="relative z-10 w-full">
        {/* Header */}
        <header className="w-full absolute top-0 left-0 right-0 z-20">
          <nav className="px-4 sm:px-6 lg:px-8 py-4">
            <div className="text-center">
              <div className="text-2xl font-display font-semibold bg-gradient-to-r from-blue-300 to-indigo-300 bg-clip-text text-transparent">
                elevyn
              </div>
            </div>
          </nav>
        </header>

        {/* Hero Section */}
        <section className="relative overflow-hidden pb-16 pt-14">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="inline-flex items-center gap-2 bg-white/40 backdrop-blur-md border border-white/40 rounded-full px-3 py-1.5 mb-2 animate-fade-in shadow-sm">
              <span className="text-black text-xs font-medium">
                From Idea to Product - Powered by AI
              </span>
            </div>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-semibold mb-4 leading-tight animate-fade-in">
              <span className="text-black">Create</span>{" "}
              <span className="bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
                <TypingAnimation texts={typingTexts} />
              </span>
            </h1>

            {/* Compact Waitlist Card */}
            <div className="max-w-lg mx-auto animate-scale-in">
              <Card className="bg-white/20 backdrop-blur-xl shadow-xl shadow-blue-200/30">
                <CardContent className="">
                  <h2 className="text-xl font-sans font-semibold text-gray-900 mb-6">
                    Join The Waitlist
                  </h2>

                  <div className="flex justify-center mb-6">
                    <div
                      className="bg-gradient-to-br from-blue-100/80 to-indigo-100/80 backdrop-blur-sm border border-white/40 rounded-l p-4 text-center hover:scale-105 transition-all duration-300 hover:shadow-md hover:shadow-blue-200/40"
                      style={{ maxWidth: "360px" }}
                    >
                      <div className="flex flex-col items-center gap-2 mb-2">
                        <h3 className="font-sans font-semibold text-gray-900 text-sm">
                          Try the first AI team that designs, produces, and
                          ships your product, while building your website{" "}
                          <br></br>
                        </h3>
                      </div>
                      <p className="text-gray-600 text-xs leading-relaxed font-sans">
                        {/* For entrepreneurs & influencers ready to build something of their own */}
                        All in minutes, with zero upfront cost
                      </p>
                    </div>
                  </div>
                  {/* <div className="bg-gradient-to-br from-indigo-100/80 to-blue-100/80 backdrop-blur-sm border border-white/40 rounded-xl p-4 text-left hover:scale-105 transition-all duration-300 hover:shadow-md hover:shadow-indigo-200/40">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-sans font-semibold text-gray-900 text-sm">
                          A One Time Custom Order
                        </h3>
                      </div>
                      <p className="text-gray-600 text-xs leading-relaxed font-sans">
                        For businesses & individuals who want to create premium personalized products
                      </p>
                    </div> */}

                  {!isSubscribed ? (
                    <form
                      onSubmit={handleWaitlistSignup}
                      className="max-w-md mx-auto"
                    >
                      <div className="flex gap-3">
                        <Input
                          type="email"
                          placeholder="Enter your email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="flex-1 h-10 text-sm border-white/50 bg-white/40 backdrop-blur-sm text-gray-900 placeholder:text-gray-500 focus:border-blue-400 focus:ring-blue-400/25 rounded-lg"
                        />
                        <Button
                          type="submit"
                          size="sm"
                          className="h-10 px-4 bg-gradient-to-r from-blue-400 to-indigo-400 hover:from-blue-500 hover:to-indigo-500 rounded-lg font-medium text-sm shadow-lg shadow-blue-200/30 hover:shadow-blue-200/50 transition-all duration-300 hover:scale-105"
                        >
                          Join
                          <ArrowRight className="ml-1 h-3 w-3" />
                        </Button>
                      </div>
                    </form>
                  ) : (
                    <div className="flex items-center justify-center p-3 bg-gradient-to-r from-green-100/50 to-emerald-100/50 border border-green-200/60 rounded-lg max-w-md mx-auto backdrop-blur-sm animate-scale-in">
                      <CheckCircle className="h-4 w-4 text-green-600 mr-2" />
                      <span className="text-green-700 font-medium text-sm">
                        You're on the list! We'll be in touch soon.
                      </span>
                    </div>
                  )}

                  <div className="mt-4 inline-flex items-center gap-2 text-gray-600">
                    <div className="flex -space-x-1">
                      <div className="w-5 h-5 bg-gradient-to-r from-blue-300 to-indigo-300 rounded-full border border-white/60"></div>
                      <div className="w-5 h-5 bg-gradient-to-r from-indigo-300 to-blue-300 rounded-full border border-white/60"></div>
                      <div className="w-5 h-5 bg-gradient-to-r from-blue-300 to-indigo-300 rounded-full border border-white/60"></div>
                    </div>
                    <span className="text-xs">
                      Join{" "}
                      <span className="font-semibold text-gray-700">
                        <AnimatedCounter value={waitlistCount} />+
                      </span>{" "}
                      others waiting for early access
                    </span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>
      </div>
    </AuroraBackground>
  );
};

export default Index;
