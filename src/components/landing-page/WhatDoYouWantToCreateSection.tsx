'use client';

import { Card, CardContent } from "@/components/ui/card";
import React, { useState } from "react";
import WaitlistModal from "@/components/WaitlistModal";

// const cardData = [
//   {
//     title: "A Brand From Scratch",
//     description:
//       "For entrepreneurs & influencers ready to build something of their own",
//   },
//   {
//     title: "A One Time Custom Order",
//     description:
//       "For businesses, teams, & individuals who want to create premium personalized products",
//   },
// ];

export default function WhatDoYouWantToCreateSection() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedOption, setSelectedOption] = useState<'brand' | 'custom' | null>(null);

  const openModal = (option: 'brand' | 'custom') => {
    setSelectedOption(option);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedOption(null);
  };

  return (
    <>
      <Card className="w-[780px] h-auto bg-white rounded-[18px] p-6 mt-16">
        <CardContent className="flex flex-col items-center gap-6 p-0">
          <header className="text-center">
            <h1 className="[font-family:'Inter-Bold',Helvetica] font-bold text-[#1f2937bf] text-2xl tracking-[-0.24px] leading-[23px] mb-4">
              Join The Waitlist
            </h1>
            <p className="[font-family:'Inter-Regular',Helvetica] font-normal text-[#1f2937bf] text-[15px] tracking-[-0.15px] leading-[23px]">
              We'll help you create
            </p>
          </header>

          <section className="flex gap-4 w-full">
            {/* {cardData.map((card, index) => (
              <Card
                key={index}
                className="flex-1 rounded-3xl overflow-hidden shadow-[0px_3px_1px_#1f29370a] bg-gradient-to-br from-blue-50 to-blue-100"
              >
                <CardContent className="p-6">
                  <div className="flex flex-col gap-[7px]">
                    <h2 className="[font-family:'Inter-SemiBold',Helvetica] font-semibold text-gray-800 text-lg tracking-[-0.36px] leading-6">
                      {card.title}
                    </h2>
                    <p className="[font-family:'Inter-Regular',Helvetica] font-normal text-[#1f293780] text-[15px] tracking-[-0.15px] leading-[23px]">
                      {card.description}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))} */}
                         <div className="flex items-center justify-between relative self-stretch w-full">
                 <button onClick={() => openModal('brand')} className="no-underline">
                   <div
                     className="flex w-[344px] items-center gap-[42px] p-6 relative rounded-3xl overflow-hidden shadow-[0px_3px_1px_#1f29370a] cursor-pointer hover:opacity-90 transition-opacity"
                     style={{ background: 'linear-gradient(135deg, #EBF8FF 0%, #DBEAFE 100%)' }}
                   >
                     <div className="inline-flex flex-col items-start gap-[7px] relative">
                       <h3 className="relative w-fit font-semibold text-gray-800 text-lg tracking-[-0.36px] leading-6 whitespace-nowrap">
                         A Brand From Scratch
                       </h3>
                       <p className="relative w-[314px] font-normal text-[#1f293780] text-[15px] tracking-[-0.15px] leading-[23px] text-left">
                         For entrepreneurs &amp; influencers ready to build something of their own
                       </p>
                     </div>
                   </div>
                 </button>

                 <button onClick={() => openModal('custom')} className="no-underline">
                   <div
                     className="flex w-[342px] items-center gap-[42px] p-6 relative rounded-3xl overflow-hidden shadow-[0px_3px_1px_#1f29370a] cursor-pointer hover:opacity-90 transition-opacity"
                     style={{ background: 'linear-gradient(135deg, #EBF8FF 0%, #DBEAFE 100%)' }}
                   >
                     <div className="inline-flex flex-col items-start gap-[7px] relative">
                       <h3 className="relative w-fit font-semibold text-gray-800 text-lg tracking-[-0.36px] leading-6 whitespace-nowrap">
                         A One Time Custom Order
                       </h3>
                       <p className="relative w-[314px] font-normal text-[#1f293780] text-[15px] tracking-[-0.15px] leading-[23px] text-left">
                         For businesses, teams, &amp; individuals who<br />want to create premium personalized products
                       </p>
                     </div>
                   </div>
                 </button>
               </div>
                    </section>
        </CardContent>
      </Card>
      
      <WaitlistModal 
        isOpen={isModalOpen}
        onClose={closeModal}
        selectedOption={selectedOption}
      />
    </>
  );
} 