"use client";

import { useState } from "react";
import { ArrowRight, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";
import TypingAnimation from "@/components/landing-page/TypingAnimation";
import { AuroraBackground } from "@/components/landing-page/AuroraBackground";
import { useWaitlistCount } from "@/hooks/use-waitlist-count";
import { AnimatedCounter } from "@/components/ui/animated-counter";

const MobileLandingPage = () => {
  const [email, setEmail] = useState("");
  const [isSubscribed, setIsSubscribed] = useState(false);
  const { count: waitlistCount, incrementCount } = useWaitlistCount();

  const typingTexts = [
    "a clothing brand from scratch.",
    "swag for your company, sorority, student org.",
    "a beauty or skincare line.",
    "a gymwear brand.",
    "custom gifts & apparel for events."
  ];

  const handleWaitlistSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !email.includes("@")) {
      toast.error("Please enter a valid email address");
      return;
    }

    try {
      const response = await fetch('/api/waitlist', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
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
        throw new Error('Failed to join waitlist');
      }
    } catch (_error) {
      toast.error("Something went wrong", {
        description: "Please try again later.",
      });
    }
  };

  return (
    <AuroraBackground className="bg-gradient-to-br from-blue-50 via-blue-100 to-indigo-100">
      <div className="relative z-10 w-full min-h-screen flex flex-col">
        {/* Mobile Header */}
        <header className="w-full px-4 py-3">
          <div className="text-center">
            <div className="text-xl font-display font-semibold bg-gradient-to-r from-blue-300 to-indigo-300 bg-clip-text text-transparent">
              elevyn
            </div>
          </div>
        </header>

        {/* Mobile Hero Section */}
        <section className="flex-1 flex flex-col justify-center px-4 pb-8">
          <div className="max-w-sm mx-auto text-center space-y-4">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 bg-white/40 backdrop-blur-md border border-white/40 rounded-full px-3 py-1 mb-2 shadow-sm">
              <span className="text-black text-xs font-medium">From Idea to Product - Powered by AI</span>
            </div>
            
            {/* Main Heading */}
            <h1 className="text-2xl font-display font-semibold leading-tight">
              <span className="text-black">Create</span>{" "}
              <span className="bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
                <TypingAnimation texts={typingTexts} />
              </span>
            </h1>

            {/* Mobile Waitlist Card */}
            <Card className="bg-white/20 backdrop-blur-xl shadow-xl shadow-blue-200/30 mt-6">
              <CardContent className="p-4">
                <h2 className="text-lg font-sans font-semibold text-gray-900 mb-4">
                  Join The Waitlist
                </h2>

                {/* Mobile Options Grid */}
                <div className="space-y-3 mb-4">
                  <div className="bg-gradient-to-br from-blue-100/80 to-indigo-100/80 backdrop-blur-sm border border-white/40 rounded-lg p-3 text-left">
                    <h3 className="font-sans font-semibold text-gray-900 text-sm mb-1">
                      A Brand From Scratch
                    </h3>
                    <p className="text-gray-600 text-xs leading-relaxed font-sans">
                      For entrepreneurs & influencers ready to build something of their own
                    </p>
                  </div>
                  <div className="bg-gradient-to-br from-indigo-100/80 to-blue-100/80 backdrop-blur-sm border border-white/40 rounded-lg p-3 text-left">
                    <h3 className="font-sans font-semibold text-gray-900 text-sm mb-1">
                      A One Time Custom Order
                    </h3>
                    <p className="text-gray-600 text-xs leading-relaxed font-sans">
                      For businesses & individuals who want to create premium personalized products
                    </p>
                  </div>
                </div>

                {!isSubscribed ? (
                  <form onSubmit={handleWaitlistSignup} className="space-y-3">
                    <Input
                      type="email"
                      placeholder="Enter your email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full h-10 text-sm border-white/50 bg-white/40 backdrop-blur-sm text-gray-900 placeholder:text-gray-500 focus:border-blue-400 focus:ring-blue-400/25 rounded-lg"
                    />
                    <Button 
                      type="submit" 
                      size="sm"
                      className="w-full h-10 bg-gradient-to-r from-blue-400 to-indigo-400 hover:from-blue-500 hover:to-indigo-500 rounded-lg font-medium text-sm shadow-lg shadow-blue-200/30 hover:shadow-blue-200/50 transition-all duration-300"
                    >
                      Join Waitlist
                      <ArrowRight className="ml-1 h-3 w-3" />
                    </Button>
                  </form>
                ) : (
                  <div className="flex items-center justify-center p-3 bg-gradient-to-r from-green-100/50 to-emerald-100/50 border border-green-200/60 rounded-lg backdrop-blur-sm">
                    <CheckCircle className="h-4 w-4 text-green-600 mr-2" />
                    <span className="text-green-700 font-medium text-sm">You're on the list!</span>
                  </div>
                )}

                {/* Mobile Social Proof */}
                                 <div className="mt-3 flex items-center justify-center gap-2 text-gray-600">
                   <div className="flex -space-x-1">
                     <div className="w-4 h-4 bg-gradient-to-r from-blue-300 to-indigo-300 rounded-full border border-white/60"></div>
                     <div className="w-4 h-4 bg-gradient-to-r from-indigo-300 to-blue-300 rounded-full border border-white/60"></div>
                     <div className="w-4 h-4 bg-gradient-to-r from-blue-300 to-indigo-300 rounded-full border border-white/60"></div>
                   </div>
                   <span className="text-xs">
                     <span className="font-semibold text-gray-700"><AnimatedCounter value={waitlistCount} />+</span> others waiting
                   </span>
                 </div>
              </CardContent>
            </Card>
          </div>
        </section>
      </div>
    </AuroraBackground>
  );
};

export default MobileLandingPage; 