"use client";

import SplashCursor from "@/components/landing-page/splash-cursor";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CheckCircle, ArrowRight } from "lucide-react";
import { useWaitlistCount } from "@/hooks/use-waitlist-count";
// import { AnimatedCounter } from "@/components/ui/animated-counter";

const Index = () => {
  const [email, setEmail] = useState("");
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const { count: _waitlistCount, incrementCount } = useWaitlistCount();

  const handleWaitlistSignup = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !email.includes("@")) {
      setError("Please enter a valid email address");
      return;
    }

    setIsSubmitting(true);
    setError("");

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
        incrementCount();
        setEmail("");
      } else {
        throw new Error("Failed to join waitlist");
      }
    } catch (_error) {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background relative">
      <SplashCursor />
      {/* Main Container */}
      <div className="flex flex-col items-center justify-center min-h-screen px-8 max-w-4xl mx-auto">
        {/* Header Space */}
        <div className="flex-1 flex items-end pb-16">
          <h1 className="text-6xl md:text-7xl lg:text-8xl text-foreground tracking-wider font-normal">
            auren
          </h1>
        </div>

        {/* Main Content */}
        <div className="text-center space-y-12 pb-16">
          <p className="text-lg font-light leading-relaxed max-w-2xl text-gray-800 md:text-base">
            we are a creator fund working with select creators to launch
            multi-million dollar brands
          </p>

          <div className="space-y-6">
            <p className="text-sm text-muted-foreground font-light tracking-wide uppercase">
              BY INVITATION ONLY
            </p>

            {/* Waitlist Count */}
            {/* <div className="text-sm font-light text-foreground">
              <span className="text-muted-foreground">Join </span>
              <span className="font-medium">
                <AnimatedCounter value={waitlistCount} />
              </span>
              <span className="text-muted-foreground">
                {" "}
                others on the waitlist
              </span>
            </div> */}

            {/* Waitlist Form */}
            {!isSubscribed ? (
              <form
                onSubmit={handleWaitlistSignup}
                className="max-w-sm mx-auto"
              >
                <div className="flex gap-2">
                  <Input
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="flex-1 h-10 text-sm border-gray-300 bg-white/70 backdrop-blur-sm text-gray-600 placeholder:text-gray-500 focus:border-gray-400 focus:ring-gray-400/20 rounded-md font-light"
                  />
                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="h-10 px-4 bg-foreground hover:bg-foreground/90 rounded-md text-sm tracking-wide shadow-sm hover:shadow-md transition-all duration-200 text-background"
                  >
                    {isSubmitting ? (
                      "Joining..."
                    ) : (
                      <ArrowRight className="h-4 w-4" />
                    )}
                  </Button>
                </div>
                {error && (
                  <p className="text-red-500 text-xs mt-2 text-left">{error}</p>
                )}
              </form>
            ) : (
              <div className="flex items-center justify-center p-3 bg-green-50 border border-green-200 rounded-md max-w-sm mx-auto">
                <CheckCircle className="h-4 w-4 text-green-600 mr-2" />
                <span className="text-green-700 text-sm font-light">
                  You're on the list! We'll be in touch soon.
                </span>
              </div>
            )}

            <p className="text-sm font-light text-foreground">
              contact us at{" "}
              <a
                href="mailto:team@auren.co"
                className="text-foreground hover:text-muted-foreground transition-colors duration-200 underline decoration-1 underline-offset-4"
              >
                team@auren.co
              </a>
            </p>
          </div>
        </div>

        {/* Footer Space */}
        <div className="flex-1"></div>
      </div>
    </div>
  );
};

export default Index;
