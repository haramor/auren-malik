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
  
  const totalFrames = 5;
  const frameDuration = 3000; // 3 seconds per frame

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentFrame(prev => (prev + 1) % totalFrames);
    }, frameDuration);

    return () => clearInterval(interval);
  }, []);

  // Animation effect when frame changes
  useEffect(() => {
    frameRefs.current.forEach((frameRef, index) => {
      if (frameRef) {
        if (index === currentFrame) {
          gsap.to(frameRef, {
            opacity: 1,
            duration: 2.5,
            ease: "power2.out"
          });
        } else {
          gsap.to(frameRef, {
            opacity: 0,
            duration: 0.5,
            ease: "power2.out"
          });
        }
      }
    });
  }, [currentFrame]);

  const frames = [
    <FrameOne key="frame1" className="absolute inset-0 w-full h-full" />,
    <FrameTwo key="frame2" className="absolute inset-0 w-full h-full" />,
    <FrameThree key="frame3" className="absolute inset-0 w-full h-full" />,
    <FrameFour key="frame4" className="absolute inset-0 w-full h-full" />,
    <FrameFive key="frame5" className="absolute inset-0 w-full h-full" />
  ];

  return (
    <div className="relative mt-64">
      <section className="relative h-screen overflow-hidden">
        <div className="relative w-full h-full">
          {frames.map((frame, index) => (
            <div
              key={index}
              ref={(el) => { frameRefs.current[index] = el; }}
              className="absolute inset-0 w-full h-full"
              style={{
                opacity: index === 0 ? 1 : 0,
                zIndex: index === currentFrame ? 10 : 1
              }}
            >
              {frame}
            </div>
          ))}
        </div>
        
        {/* Frame indicator dots */}
        <div className="absolute bottom-80 left-1/2 transform -translate-x-1/2 flex space-x-3 z-20">
          {Array.from({ length: totalFrames }).map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentFrame(index)}
              className={`w-3 h-3 rounded-full transition-all duration-300 ${
                index === currentFrame
                  ? 'bg-gray-600 shadow-lg'
                  : 'bg-gray-300 hover:bg-gray-400'
              }`}
            />
          ))}
        </div>
      </section>
    </div>
  );
} 