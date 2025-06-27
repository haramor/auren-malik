'use client';

import React, { useState, useEffect } from 'react';

const phrases = [
  "a clothing brand from scratch.",
  "swag for your company, sorority, or student org.",
  "a beauty or skincare line.",
  "a gymwear brand.",
  "custom gifts & apparel for events.",
];

const TypedText = () => {
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [text, setText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const currentPhrase = phrases[phraseIndex];
    let timeoutId: NodeJS.Timeout;

    if (!isDeleting && text === currentPhrase) {
      // Finished typing, pause and then start deleting
      timeoutId = setTimeout(() => {
        setIsDeleting(true);
      }, 2000);
    } else if (isDeleting && text === '') {
      // Finished deleting, pause and then switch to next phrase
      timeoutId = setTimeout(() => {
        setIsDeleting(false);
        setPhraseIndex((prevIndex) => (prevIndex + 1) % phrases.length);
      }, 500);
    } else {
      // Currently typing or deleting
      const typingSpeed = isDeleting ? 50 : 100;
      timeoutId = setTimeout(() => {
        if (isDeleting) {
          setText(currentPhrase.substring(0, text.length - 1));
        } else {
          setText(currentPhrase.substring(0, text.length + 1));
        }
      }, typingSpeed);
    }

    return () => clearTimeout(timeoutId);
  }, [text, isDeleting, phraseIndex]);

  const isPaused = (!isDeleting && text === phrases[phraseIndex]) || (isDeleting && text === '');

  return (
    <h1 className="relative w-full max-w-[800px] min-h-[130px] sm:min-h-[120px] md:min-h-[100px] lg:min-h-[134px] font-semibold text-gray-800 text-2xl sm:text-3xl md:text-4xl lg:text-[50px] text-center tracking-[-1px] sm:tracking-[-1.5px] md:tracking-[-2px] lg:tracking-[-2.50px] leading-8 sm:leading-10 md:leading-12 lg:leading-[67px]">
      Create{' '}
      <span className="text-blue-400">{text}</span>
      <span
        className={`text-blue-400 ml-1 inline-block ${isPaused ? 'animate-blink' : ''}`}
        style={{ transform: 'translateY(-0.05em)' }}
      >
        |
      </span>
    </h1>
  );
};

export default TypedText; 