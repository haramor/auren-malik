import React from "react";

export const VisionInput = () => {
  return (
    <div className="flex flex-col w-[550px] max-w-full items-start gap-[102.3px] pl-[26.4px] pr-[13.2px] py-[13.2px] relative rounded-[122.1px] bg-white border-2 border-gray-200 shadow-lg">
      <div className="flex items-center justify-between relative self-stretch w-full flex-[0_0_auto]">
        <p className="relative w-fit font-normal text-[#1f2937b2] text-[19.8px] tracking-[-0.20px] leading-[25.3px] whitespace-nowrap">
          Tell us your vision — we'll bring it to life
        </p>
        
        {/* Placeholder for the image */}
        <div className="relative w-[48.2px] h-[50.2px] mb-[-4.00px] mr-[-1.00px] bg-gray-300 rounded-full flex items-center justify-center">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-search text-white"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
        </div>
      </div>
    </div>
  );
}; 