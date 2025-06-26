"use client";

import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Observer } from "gsap/Observer";

// Register plugins
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, Observer);
}

interface AnimatedTextSectionProps {
  className?: string;
}

export const AnimatedTextSection: React.FC<AnimatedTextSectionProps> = ({ className }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const visionInputRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLDivElement>(null);
  const wordsRefs = useRef<HTMLSpanElement[]>([]);
  
  // Define the text blocks
  const textBlocks = [
    "It's never been this easy to launch a brand.",
    "We're the first — and only — platform with trained AI agents that design, produce, and ship your product, in minutes.",
    "No factories to chase. No confusing software. No middlemen.",
    "We've already done the hard work: built relationships with top factories, negotiated the best rates, and built a system that takes you from idea to product to profit — fast, and for free.",
    "Launching a brand or just want custom apparel? We Got You."
  ];

  // Create a flat array of all words with their original sentence index
  // const allWords = textBlocks.flatMap((sentence, sentenceIndex) => 
  //   sentence.split(' ').map(word => ({
  //     word: word,
  //     sentenceIndex,
  //     isSpecial: word.includes('free.')
  //   }))
  // );

  useEffect(() => {
    if (!containerRef.current || !triggerRef.current) return;

    let curIndex = 0;
    const words = wordsRefs.current;
    
    // Create master timeline for the word animations
    const masterTL = gsap.timeline({
      paused: true,
      onComplete: () => {
        scrollObserver.disable();
        curIndex = 1;
      },
    });

    // Add word color animations to timeline
    words.forEach((word, i) => {
      if (word) {
        const isSpecial = word.textContent?.includes('free.');
        const finalColor = isSpecial ? "rgb(147, 197, 253)" : "rgb(17, 24, 39)";
        
        masterTL.to(word, {
          color: finalColor,
          duration: 0.1,
          ease: "none"
        }, i * 0.02); // Stagger the animations
      }
    });

    // Create scroll observer for wheel/touch control
    let restoreScroll: (() => void) | null = null;
    
    const scrollObserver = Observer.create({
      type: "wheel,touch",
      wheelSpeed: -1,
      debounce: false,
      dragMinimum: 2,
      preventDefault: true,
      onDown: () => {
        if (masterTL.progress() > 0) {
          const currentProgress = masterTL.progress();
          const decrement = 0.005; // Slower animation - reduced from 0.015
          masterTL.progress(Math.max(0, currentProgress - decrement));
        }
      },
      onUp: () => {
        if (masterTL.progress() < 1) {
          const currentProgress = masterTL.progress();
          const increment = 0.005; // Slower animation - reduced from 0.015
          masterTL.progress(Math.min(1, currentProgress + increment));
        }
      },
      onEnable(self) {
        // Save scroll position and freeze it
        const savedScroll = self.scrollY();
        restoreScroll = () => self.scrollY(savedScroll);
        document.addEventListener("scroll", restoreScroll, { passive: false });
      },
      onDisable() {
        if (restoreScroll) {
          document.removeEventListener("scroll", restoreScroll);
          restoreScroll = null;
        }
      }
    });

    scrollObserver.disable();

    // Create ScrollTrigger to activate when invisible trigger comes into view
    const sectionST = ScrollTrigger.create({
      trigger: triggerRef.current,
      start: "top bottom", // Trigger when invisible element top reaches bottom of viewport
      onEnter: (self) => {
        if (curIndex === 0) {
          self.scroll(self.start + 1);
          if (masterTL.progress() < 1) {
            scrollObserver.enable();
          }
        }
      },
      onLeave: () => {
        scrollObserver.disable();
      },
      onEnterBack: () => {
        if (masterTL.progress() < 1) {
          scrollObserver.enable();
        }
      },
      onLeaveBack: () => {
        scrollObserver.disable();
      }
    });

    // Cleanup function
    return () => {
      sectionST.kill();
      scrollObserver.kill();
      masterTL.kill();
    };
  }, []);

  return (
    <div ref={containerRef} className={`mt-32 mb-16 max-w-4xl mx-auto px-4 ${className}`}>
      <div className="space-y-8 text-left">
        {textBlocks.map((sentence, sentenceIndex) => {
          const words = sentence.split(' ');
          
          return (
            <p key={sentenceIndex} className="text-2xl md:text-3xl lg:text-3xl font-bold leading-tight">
              {words.map((word, wordIndex) => {
                const globalWordIndex = textBlocks.slice(0, sentenceIndex)
                  .reduce((acc, s) => acc + s.split(' ').length, 0) + wordIndex;
                
                return (
                  <span
                    key={`${sentenceIndex}-${wordIndex}`}
                    ref={(el) => {
                      if (el) wordsRefs.current[globalWordIndex] = el;
                    }}
                    className="inline-block mr-1"
                    style={{ color: "rgba(147, 197, 253, 0.3)" }}
                  >
                    {word}
                    {wordIndex < words.length - 1 ? ' ' : ''}
                  </span>
                );
              })}
            </p>
          );
        })}
      </div>
      
      {/* Vision Input - always visible */}
      <div ref={visionInputRef} className="mt-16 flex justify-center">
        <div className="flex flex-col w-[550px] max-w-full items-start gap-[102.3px] pl-[26.4px] pr-[13.2px] py-[13.2px] relative rounded-[122.1px] bg-white border-2 border-gray-200 shadow-lg">
          <div className="flex items-center justify-between relative self-stretch w-full flex-[0_0_auto]">
            <p className="relative w-fit font-normal text-[#1f2937b2] text-[19.8px] tracking-[-0.20px] leading-[25.3px] whitespace-nowrap">
              Tell us your vision — we'll bring it to life
            </p>
            
            {/* Search icon */}
            <div className="relative w-[48.2px] h-[50.2px] mb-[-4.00px] mr-[-1.00px] bg-gray-300 rounded-full flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-search text-white">
                <circle cx="11" cy="11" r="8"/>
                <path d="m21 21-4.3-4.3"/>
              </svg>
            </div>
          </div>
        </div>
      </div>
      
      {/* Invisible trigger element 20px below VisionInput */}
      <div ref={triggerRef} className="w-full h-px" style={{ marginTop: '60px' }} />
    </div>
  );
}; 