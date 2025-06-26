"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";

interface FAQItem {
  question: string;
  answer: string;
}

const faqData: FAQItem[] = [
  {
    question: "How Do I Get Started? How Fast Can I Launch?",
    answer: "Just tell us your idea — or describe your vibe, and we'll help you shape it. Our AI designs your product, builds your website, and handles logistics — all in about 10 minutes.\n\nOnce you're happy, we'll send you a sample. Approve it, and you can start selling right away. Every step is overseen by our expert human team to make sure everything runs smoothly."
  },
  {
    question: "How much does it cost?",
    answer: "**For entrepreneurs launching a brand with us:**\n\nWe provide custom product design, branding, a full website, samples, shipping, logistics, and 24/7 expert support — all done for you with zero upfront cost.\n\nUnlike other platforms that don't offer true end-to-end service — and still charge huge upfront fees and bill you for every step — we only earn when you do. It's completely free until you start selling. Once you do, we take a simple 15% commission. That's it.\n\nWe are the cheapest all-in-one solution to launching a brand.\n\n**For short-term or one-off projects:**\n\nOnce a customer places an order, your earnings are processed through our payments system. You can choose to transfer your profits to your bank account daily, weekly, or monthly — whatever works best for you."
  },
  {
    question: "When do I get Paid?",
    answer: "Once a customer places an order, your earnings are processed through our payments system. You can choose to transfer your profits to your bank account daily, weekly, or monthly — whatever works best for you."
  },
  {
    question: "Who Handles Everything?",
    answer: "You don't need to manage a thing. We handle it all.\n\nOur AI handles everything — from product development to sending final specs to our trusted manufacturing partners. These vetted suppliers are already under contract, so production starts fast with no back-and-forth. And because they're our partners, you get the best possible prices.\n\nThere's no need to order or store inventory. Once your product is ready, we keep it in our warehouse and ship it directly to your customers as orders come in through your website.\n\nEvery step is overseen by our expert human support team to ensure your product is handled with care, shipped efficiently, and delivered smoothly.\n\nWe do the heavy lifting so you don't have to."
  },
  {
    question: "How do you Ensure Speed and Quality?",
    answer: "We combine the speed and precision of AI with real human expertise to deliver high-quality results, fast.\n\nWe are the first ever platform with an AI team purpose-built for product design, branding, website creation, and supplier coordination, so you get brand-ready output that's far beyond what a generic model can offer.\n\nOnce your product is designed, our AI agents automatically generate production files and coordinate with our trusted manufacturers — handling everything from factory handoff to fulfilment. Behind the scenes, our expert team oversees every step to ensure quality control and smooth execution. And with 24/7 support, you're never left on your own."
  },
  {
    question: "What Kinds of Products can I Launch?",
    answer: "You can launch custom apparel, accessories, cosmetics (skincare/makeup), beauty products, gift sets, packaging, and more.\n\nWe partner with ethical, top-tier manufacturers, and for beauty products, we work with New York–based labs specializing in high quality custom formulations developed by expert R&D teams.\n\nNo brand? No problem. Our AI helps you create product ideas, designs, and a website — so you can launch in minutes."
  }
];

export const FAQSection = () => {
  const [openItem, setOpenItem] = useState<number | null>(null);

  const toggleItem = (index: number) => {
    setOpenItem(prev => prev === index ? null : index);
  };

  const formatAnswer = (answer: string) => {
    return answer.split('\n').map((line, index) => {
      if (line.startsWith('**') && line.endsWith('**')) {
        return (
          <span key={index} className="font-semibold text-gray-800">
            {line.slice(2, -2)}
          </span>
        );
      }
      return (
        <span key={index} className="text-[#1f293780]">
          {line}
        </span>
      );
    }).reduce((acc, curr, index) => {
      if (index === 0) return [curr];
      return [...acc, <br key={`br-${index}`} />, curr];
    }, [] as React.ReactNode[]);
  };

  return (
    <div className="flex flex-col w-full items-center gap-16 py-16 px-4 relative mx-auto">
      {/* Title */}
      <div className="relative font-semibold text-gray-800 text-5xl text-center tracking-[-1.92px] leading-[57px] max-w-[629px]">
        Frequently Asked Questions
      </div>

      {/* FAQ Items */}
      <div className="flex flex-col w-full max-w-[712px] items-start gap-4 relative">
        {faqData.map((item, index) => (
          <div
            key={index}
            className="flex flex-col items-start justify-end gap-5 px-7 py-6 relative self-stretch w-full rounded-3xl overflow-hidden shadow-[0px_3px_1px_#1f29370a] cursor-pointer transition-all duration-300"
            style={{
              background: 'linear-gradient(135deg, #EBF8FF 0%, #DBEAFE 100%)',
            }}
            onClick={() => toggleItem(index)}
          >
            {/* Question Header */}
            <div className="flex items-center justify-between relative self-stretch w-full">
              <p className="relative font-semibold text-gray-800 text-xl tracking-[-0.20px] leading-6 flex-1 pr-4">
                {item.question}
              </p>
              
              <ChevronDown 
                className={`w-[17px] h-[17px] text-gray-600 transition-transform duration-700 ease-in-out ${
                  openItem === index ? 'rotate-180' : ''
                }`}
              />
            </div>

            {/* Answer Content */}
            <div 
              className={`overflow-hidden transition-all duration-700 ease-in-out ${
                openItem === index ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
              }`}
            >
              <div 
                className={`relative self-stretch font-normal text-lg tracking-[0] leading-6 transform transition-all duration-700 ease-in-out ${
                  openItem === index 
                    ? 'translate-y-0 opacity-100' 
                    : '-translate-y-4 opacity-0'
                }`}
              >
                {formatAnswer(item.answer)}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}; 