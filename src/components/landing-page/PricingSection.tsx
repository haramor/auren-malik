import React from "react";
import Link from "next/link";

export const PricingSection = () => {
  // Simple check SVG component to replace the imports
  const CheckIcon = () => (
    <svg
      width="10"
      height="11"
      viewBox="0 0 10 11"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="absolute w-2.5 h-2.5 top-1 left-[3px]"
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
    <div className="flex flex-col w-full items-center justify-center gap-16 pt-0 pb-[180px] px-4 relative mx-auto mt-32">
      <div className="relative font-semibold text-gray-800 text-5xl text-center tracking-[-1.92px] leading-[57px]">
        Pricing
      </div>

      <div className="flex flex-col items-center justify-center gap-[17px] relative w-full">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-[18px] w-full max-w-[900px]">
          {/* For Brand Builders Card */}
          <div 
            className="flex flex-col w-full lg:flex-1 lg:max-w-[419px] h-full items-start justify-between gap-[22px] px-7 py-6 relative rounded-3xl overflow-hidden shadow-[0px_3px_1px_#1f29370a]"
            style={{
              background: 'linear-gradient(135deg, #EBF8FF 0%, #DBEAFE 100%)',
            }}
          >
            <div className="flex flex-col items-start gap-4 relative w-full">
              <div className="flex flex-col items-start gap-[7px] relative">
                <div className="flex flex-col items-start gap-0.5 relative">
                  <div className="relative w-fit font-semibold text-gray-800 text-[21px] tracking-[-0.21px] leading-6 whitespace-nowrap">
                    For Brand Builders
                  </div>

                  <p className="relative font-medium text-transparent text-[40px] leading-[57px]">
                    <span className="text-gray-800 tracking-[-0.64px]">$0</span>
                    <span className="text-[#1f293780] text-2xl tracking-[0]">
                      &nbsp;
                    </span>
                    <span className="text-[#1f293780] text-[21px] tracking-[-0.04px]">
                      upfront
                    </span>
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-col items-start gap-3.5 relative w-full flex-1">
              <div className="flex items-start gap-[7px] relative">
                <p className="relative font-normal text-[#1f2937bf] text-lg tracking-[-0.18px] leading-[23px]">
                  Flexible pricing: We cover your upfront costs for a higher
                  sales commission — or you pay upfront and keep more. Your
                  choice.
                </p>
              </div>

              <div className="relative w-px h-[23px]" />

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
                <div key={index} className="flex items-center gap-[7px] relative">
                  <div className="relative w-[16.2px] h-[16.2px] rounded-[99.9px] overflow-hidden shadow-[0px_2.7px_0.9px_#1f29370a] bg-blue-500 flex items-center justify-center">
                    <CheckIcon />
                  </div>
                  <p className="relative font-normal text-[#1f293780] text-lg tracking-[-0.18px] leading-[23px]">
                    {feature}
                  </p>
                </div>
              ))}

              <div className="flex items-center gap-[7px] relative">
                <p className="relative font-normal text-[#1f293780] text-[10px] tracking-[-0.10px] leading-[23px]">
                  *Processing, shipping, & storage fees may apply monthly
                  based on sales volume
                </p>
              </div>
            </div>

            <Link href="/builder" className="no-underline">
              <div className="items-center gap-[9px] pt-2.5 pb-3 px-[11px] flex-[0_0_auto] rounded-[14px] shadow-[0px_3px_1px_#1f29370a] inline-flex relative cursor-pointer hover:opacity-90 transition-opacity"
                style={{
                  background: 'linear-gradient(135deg, #93C5FD 0%, #60A5FA 100%)',
                }}
              >
                <p className="relative w-[187px] mt-[-1.00px] font-semibold text-white text-lg tracking-[0] leading-[23px]">
                  Build My Brand Now
                </p>
              </div>
            </Link>
          </div>

          {/* One-Off Projects Card */}
          <div 
            className="flex flex-col w-full lg:flex-1 lg:max-w-[420px] h-full items-start justify-between px-7 py-6 relative rounded-3xl overflow-hidden shadow-[0px_3px_1px_#1f29370a]"
            style={{
              background: 'linear-gradient(135deg, #EBF8FF 0%, #DBEAFE 100%)',
            }}
          >
            <div className="flex flex-col items-start gap-[22px] relative w-full">
              <div className="flex flex-col items-start gap-4 relative">
                <div className="flex flex-col items-start gap-[7px] relative">
                  <div className="flex flex-col items-start gap-0.5 relative">
                    <div className="relative w-fit font-semibold text-gray-800 text-[21px] tracking-[-0.21px] leading-6 whitespace-nowrap">
                      One-Off Projects
                    </div>

                    <p className="relative font-medium text-transparent text-[40px] leading-[57px]">
                      <span className="text-gray-800 tracking-[-0.64px]">
                        $0
                      </span>
                      <span className="text-[#1f293780] text-2xl tracking-[-0.06px]">
                        &nbsp;
                      </span>
                      <span className="text-[#1f293780] text-[21px] tracking-[-0.04px]">
                        upfront
                      </span>
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-[76px] relative flex-1">
                <p className="relative font-normal text-[#1f2937bf] text-lg tracking-[-0.18px] leading-[23px]">
                  No subscriptions. No setup fees. Only pay for products you
                  order.
                </p>

                <div className="flex flex-col items-start gap-3.5 relative flex-1 justify-center">
                  {[
                    "Custom merch, gift sets, event kits",
                    "End-to-end production & logistics",
                    "Optional website or plug-in",
                    "24/7 access to expert support"
                  ].map((feature, index) => (
                    <div key={index} className="flex items-center gap-[7px] relative">
                      <div className="relative w-[16.2px] h-[16.2px] rounded-[99.9px] overflow-hidden shadow-[0px_2.7px_0.9px_#1f29370a] bg-blue-500 flex items-center justify-center">
                        <CheckIcon />
                      </div>
                      <p className="relative font-normal text-[#1f293780] text-lg tracking-[-0.18px] leading-[23px]">
                        {feature}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <Link href="/chat" className="no-underline">
              <div className="items-center gap-[9px] pt-2.5 pb-3 px-[11px] rounded-[14px] shadow-[0px_3px_1px_#1f29370a] inline-flex relative cursor-pointer hover:opacity-90 transition-opacity"
                style={{
                  background: 'linear-gradient(135deg, #93C5FD 0%, #60A5FA 100%)',
                }}
              >
                <div className="relative font-semibold text-white text-lg tracking-[0] leading-[23px] whitespace-nowrap">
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