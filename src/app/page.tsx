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
    <AuroraBackground className="bg-gradient-to-br from-stone-100 via-stone-50 to-neutral-100">
      {/* Absolute login button for desktop */}
      <a
        href="/auth/login"
        className="hidden md:block absolute top-4 right-6 z-30"
        style={{ textDecoration: "none" }}
      >
        <Button size="sm" className="bg-gray-400 hover:bg-gray-500 text-white">
          Log in
        </Button>
      </a>
      <div className="relative z-10 w-full font-bold italic">
        {/* Header */}
        <header className="w-full absolute top-0 left-0 right-0 z-20">
          <nav className="px-4 sm:px-6 lg:px-8 py-2">
            <div className="text-center">
              <div className="text-sm font-display tracking-wide text-black">
                elevyn
              </div>
            </div>
          </nav>
        </header>

        {/* Hero Section */}
        <section className="relative overflow-hidden pb-4 pt-12">
          <div className="max-w-xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="inline-flex items-center gap-1.5 bg-white/70 backdrop-blur-md border border-stone-200/50 rounded-full px-2 py-0.5 mb-3 animate-fade-in shadow-sm">
              <span className="text-black text-xs tracking-wide font-normal not-italic">
                The Fastest & Easiest Way To Launch A Brand - For Free
              </span>
            </div>

            <h1 className="text-3xl md:text-4xl lg:text-5xl font-display mb-4 leading-tight animate-fade-in tracking-tight">
              <span className="text-black font-semibold">Create</span>{" "}
              <span className="text-black font-semibold">
                <TypingAnimation texts={typingTexts} className="" />
              </span>
            </h1>

            {/* Compact Waitlist Card */}
            <div className="w-[340px] mx-auto animate-scale-in pt-2">
              <Card className="bg-white/40 backdrop-blur-xl shadow-lg shadow-stone-200/15 border-stone-200/30">
                <CardContent className="p-3">
                  <h2 className="text-base font-inter font-medium text-black mb-2 tracking-tight">
                    Join The Waitlist
                  </h2>

                  <p className="text-xs text-gray-600 mb-1 leading-relaxed tracking-wide max-w-xs mx-auto font-normal not-italic">
                    The only platform combining expert product teams, AI, and
                    premium manufacturing — to create, produce, and deliver your
                    products at scale.
                  </p>

                  <p className="text-xs text-gray-600 mb-3 tracking-wide font-normal not-italic">
                    Start selling in minutes, Zero upfront cost
                  </p>

                  {!isSubscribed ? (
                    <form
                      onSubmit={handleWaitlistSignup}
                      className="max-w-xs mx-auto mb-2"
                    >
                      <div className="flex gap-1">
                        <Input
                          type="email"
                          placeholder="Enter your email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="flex-1 h-8 text-xs border-stone-300/50 bg-white/70 backdrop-blur-sm text-gray-600 placeholder:text-gray-500 placeholder:text-xs focus:border-stone-400 focus:ring-stone-400/20 rounded-md not-italic font-normal"
                        />
                        <Button
                          type="submit"
                          size="sm"
                          className="h-8 px-2 bg-black hover:bg-gray-800 rounded-md text-xs tracking-wide shadow-md shadow-stone-200/20 hover:shadow-stone-200/30 transition-all duration-300 hover:scale-105 text-white"
                        >
                          <ArrowRight className="h-2 w-2" />
                        </Button>
                      </div>
                    </form>
                  ) : (
                    <div className="flex items-center justify-center p-1.5 bg-gradient-to-r from-green-100/60 to-emerald-100/60 border border-green-200/50 rounded-md max-w-xs mx-auto backdrop-blur-sm animate-scale-in mb-2">
                      <CheckCircle className="h-2.5 w-2.5 text-green-600 mr-1" />
                      <span className="text-green-700 text-xs tracking-wide">
                        You're on the list! We'll be in touch soon.
                      </span>
                    </div>
                  )}

                  <div className="inline-flex items-center gap-1 text-black">
                    <div className="flex -space-x-1">
                      <div className="w-5 h-5 bg-gradient-to-r from-gray-300 to-gray-400 rounded-full border-2 border-white"></div>
                      <div className="w-5 h-5 bg-gradient-to-r from-gray-400 to-gray-300 rounded-full border-2 border-white"></div>
                      <div className="w-5 h-5 bg-gradient-to-r from-gray-300 to-gray-400 rounded-full border-2 border-white"></div>
                    </div>
                    <span className="text-xs text-gray-600 font-normal not-italic">
                      <span className="font-normal not-italic text-black">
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
