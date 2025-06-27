'use client';

import { useRef, useEffect, useState } from 'react';
import { gsap } from "gsap";
import {
  FrameOne,
  FrameTwo,
  FrameThree,
  FrameFour,
  FrameFive,
} from './Frame';

export default function HorizontalFrameScroller() {
  const [currentFrame, setCurrentFrame] = useState(0);
  const frameRefs = useRef<(HTMLDivElement | null)[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  
  // const totalFrames = 5;

  // Scroll-based frame detection
  useEffect(() => {
    const handleScroll = () => {
      if (!containerRef.current) return;

      // const containerRect = containerRef.current.getBoundingClientRect();
      const viewportCenter = window.innerHeight / 2;
      let closestFrameIndex = 0;
      let closestDistance = Infinity;

      frameRefs.current.forEach((frameRef, index) => {
        if (frameRef) {
          const frameRect = frameRef.getBoundingClientRect();
          const frameCenter = frameRect.top + frameRect.height / 2;
          const distanceFromCenter = Math.abs(frameCenter - viewportCenter);
          
          if (distanceFromCenter < closestDistance) {
            closestDistance = distanceFromCenter;
            closestFrameIndex = index;
          }
        }
      });

      if (closestFrameIndex !== currentFrame) {
        setCurrentFrame(closestFrameIndex);
      }
    };

    // Add scroll listener
    window.addEventListener('scroll', handleScroll);
    // Initial check
    handleScroll();

    return () => window.removeEventListener('scroll', handleScroll);
  }, [currentFrame]);

  // Animation effect when frame changes
  useEffect(() => {
    frameRefs.current.forEach((frameRef, index) => {
      if (frameRef) {
        const isActive = index === currentFrame;
        
        gsap.to(frameRef, {
          scale: isActive ? 0.7 : 0.4, // Active frame is full size, others are smaller
          opacity: isActive ? 1 : 0.4, // Active frame is fully opaque, others more faded
          duration: 0.2,
          ease: "power2.out"
        });
      }
    });
  }, [currentFrame]);

  const frames = [
    <FrameOne key="frame1" />,
    <FrameTwo key="frame2" />,
    <FrameThree key="frame3" />,
    <FrameFour key="frame4" />,
    <FrameFive key="frame5" />
  ];

  return (
    <div className="relative -mt-72">
      <section className="relative py-20" ref={containerRef}>
        {/* Frames container - separated and centered */}
        <div className="flex flex-col items-center space-y-0 max-w-6xl mx-auto px-4">
          {frames.map((frame, index) => (
            <div
              key={index}
              ref={(el) => { frameRefs.current[index] = el; }}
              className="w-full max-w-4xl transition-all duration-300 -mt-54"
              style={{
                transform: `scale(${index === currentFrame ? 0.7 : 0.7})`,
                opacity: index === currentFrame ? 1 : 0.4
              }}
            >
              <div className="w-full h-auto">
                {frame}
              </div>
            </div>
          ))}
        </div>

        {/* Simple step indicator */}
        {/* <div className="absolute top-8 left-1/2 transform -translate-x-1/2 z-20">
          <div className="bg-white/90 backdrop-blur-sm rounded-lg px-6 py-3 shadow-lg">
            <p className="text-lg font-medium text-gray-800">
              Step {currentFrame + 1} of {totalFrames}
            </p>
          </div>
        </div> */}
      </section>
    </div>
  );
} 