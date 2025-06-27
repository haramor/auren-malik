import React from "react";
import Link from "next/link";

export const PricingSection = () => {
  // Simple check SVG component to replace the imports
  const CheckIcon = () => (
    <svg
      width="8"
      height="9"
      viewBox="0 0 10 11"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="absolute w-2 h-2 top-0.5 left-[2px]"
    >
      <g clipPath="url(#clip0_165_604)">
        <path
          d="M8.29996 3.19971L3.89996 7.59971L1.89996 5.59971"
          stroke="white"
          strokeWidth="1.25"
          strokeLinecap="square"
          strokeLinejoin="round"
        />
      </g>
      <defs>
        <clipPath id="clip0_165_604">
          <rect
            width="9.6"
            height="9.6"
            fill="white"
            transform="translate(0.299988 0.799805)"
          />
        </clipPath>
      </defs>
    </svg>
  );

  return (
    <div className="flex flex-col w-full items-center justify-center gap-10 pt-0 pb-[120px] px-4 relative mx-auto mt-20">
      <div className="relative font-semibold text-gray-800 text-5xl text-center tracking-[-1.92px] leading-[57px]">
        Pricing
      </div>

      <div className="flex flex-col items-center justify-center gap-4 relative w-full">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 w-full max-w-[700px]">
          {/* For Brand Builders Card */}
          <div 
            className="flex flex-col w-full lg:flex-1 lg:max-w-[340px] h-full items-start justify-between gap-4 px-5 py-4 relative rounded-2xl overflow-hidden shadow-[0px_2px_1px_#1f29370a]"
            style={{
              background: 'linear-gradient(135deg, #EBF8FF 0%, #DBEAFE 100%)',
            }}
          >
            <div className="flex flex-col items-start gap-3 relative w-full">
              <div className="flex flex-col items-start gap-1 relative">
                <div className="flex flex-col items-start gap-0.5 relative">
                  <div className="relative w-fit font-semibold text-gray-800 text-lg tracking-[-0.18px] leading-5 whitespace-nowrap">
                    For Brand Builders
                  </div>

                  <p className="relative font-medium text-transparent text-3xl leading-10">
                    <span className="text-gray-800 tracking-[-0.48px]">$0</span>
                    <span className="text-[#1f293780] text-lg tracking-[0]">
                      &nbsp;
                    </span>
                    <span className="text-[#1f293780] text-base tracking-[-0.03px]">
                      upfront
                    </span>
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-col items-start gap-2.5 relative w-full flex-1">
              <div className="flex items-start gap-1 relative">
                <p className="relative font-normal text-[#1f2937bf] text-sm tracking-[-0.14px] leading-5">
                  Flexible pricing: We cover your upfront costs for a higher
                  sales commission — or you pay upfront and keep more. Your
                  choice.
                </p>
              </div>

              <div className="relative w-px h-4" />

              {/* Feature List */}
              {[
                "Custom product design & branding",
                "Website built for you",
                "End-to-end production & logistics",
                "Samples sent to your door",
                "Personalized launch & marketing strategy",
                "Legal, financing & retail distribution",
                "24/7 access to expert support"
              ].map((feature, index) => (
                <div key={index} className="flex items-center gap-1.5 relative">
                  <div className="relative w-3 h-3 rounded-full overflow-hidden shadow-[0px_1.5px_0.5px_#1f29370a] bg-blue-500 flex items-center justify-center">
                    <CheckIcon />
                  </div>
                  <p className="relative font-normal text-[#1f293780] text-sm tracking-[-0.14px] leading-5">
                    {feature}
                  </p>
                </div>
              ))}

              <div className="flex items-center gap-1 relative">
                <p className="relative font-normal text-[#1f293780] text-xs tracking-[-0.08px] leading-4">
                  *Processing, shipping, & storage fees may apply monthly
                  based on sales volume
                </p>
              </div>
            </div>

            <Link href="/builder" className="no-underline">
              <div className="items-center gap-2 pt-2 pb-2.5 px-3 flex-[0_0_auto] rounded-xl shadow-[0px_2px_1px_#1f29370a] inline-flex relative cursor-pointer hover:opacity-90 transition-opacity"
                style={{
                  background: 'linear-gradient(135deg, #93C5FD 0%, #60A5FA 100%)',
                }}
              >
                <p className="relative font-semibold text-white text-sm tracking-[0] leading-5">
                  Build My Brand Now
                </p>
              </div>
            </Link>
          </div>

          {/* One-Off Projects Card */}
          <div 
            className="flex flex-col w-full lg:flex-1 lg:max-w-[340px] h-full items-start justify-between px-5 py-4 relative rounded-2xl overflow-hidden shadow-[0px_2px_1px_#1f29370a]"
            style={{
              background: 'linear-gradient(135deg, #EBF8FF 0%, #DBEAFE 100%)',
            }}
          >
            <div className="flex flex-col items-start gap-4 relative w-full">
              <div className="flex flex-col items-start gap-3 relative">
                <div className="flex flex-col items-start gap-1 relative">
                  <div className="flex flex-col items-start gap-0.5 relative">
                    <div className="relative w-fit font-semibold text-gray-800 text-lg tracking-[-0.18px] leading-5 whitespace-nowrap">
                      One-Off Projects
                    </div>

                    <p className="relative font-medium text-transparent text-3xl leading-10">
                      <span className="text-gray-800 tracking-[-0.48px]">
                        $0
                      </span>
                      <span className="text-[#1f293780] text-lg tracking-[-0.05px]">
                        &nbsp;
                      </span>
                      <span className="text-[#1f293780] text-base tracking-[-0.03px]">
                        upfront
                      </span>
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-12 relative flex-1">
                <p className="relative font-normal text-[#1f2937bf] text-sm tracking-[-0.14px] leading-5">
                  No subscriptions. No setup fees. Only pay for products you
                  order.
                </p>

                <div className="flex flex-col items-start gap-2.5 relative flex-1 justify-center">
                  {[
                    "Custom merch, gift sets, event kits",
                    "End-to-end production & logistics",
                    "Optional website or plug-in",
                    "24/7 access to expert support"
                  ].map((feature, index) => (
                    <div key={index} className="flex items-center gap-1.5 relative">
                      <div className="relative w-3 h-3 rounded-full overflow-hidden shadow-[0px_1.5px_0.5px_#1f29370a] bg-blue-500 flex items-center justify-center">
                        <CheckIcon />
                      </div>
                      <p className="relative font-normal text-[#1f293780] text-sm tracking-[-0.14px] leading-5">
                        {feature}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <Link href="/chat" className="no-underline">
              <div className="items-center gap-2 pt-2 pb-2.5 px-3 rounded-xl shadow-[0px_2px_1px_#1f29370a] inline-flex relative cursor-pointer hover:opacity-90 transition-opacity"
                style={{
                  background: 'linear-gradient(135deg, #93C5FD 0%, #60A5FA 100%)',
                }}
              >
                <div className="relative font-semibold text-white text-sm tracking-[0] leading-5 whitespace-nowrap">
                  Create Custom Products Now
                </div>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}; 