import React from "react";
import Image from "next/image";
// import x02 from "./02.png";
// import elevynLogoSweatshirtFrontAdjusted1 from "elevyn_logo_sweatshirt_front_adjusted.png";
// import loadingAnimated from "./loading-animated.svg";

export const FrameOne = ({ className = "" }: { className?: string }) => (
  <div
    className={`flex flex-col h-[623px] items-center gap-[17px] pt relative mx-auto ${className}`}
  >
    {/* Gradient "04" heading */}
    <div className="relative w-[79px] h-[57px] flex items-center justify-center">
      <span className="text-[56px] font-bold leading-none bg-gradient-to-b from-blue-300 to-purple-300 text-transparent bg-clip-text select-none">
        01
      </span>
    </div>

    <div className="inline-flex items-center justify-center gap-8">
      <h2 className="w-[474px] font-semibold text-gray-800 text-5xl text-center tracking-[-1.92px] leading-[57px]">
        Tell Us Your Vision
      </h2>
    </div>

    {/* Image mockup */}
    <Image
      src="/1-min.png"
      alt="Promote and Profit"
      width={822}
      height={387}
      className="w-[822px] h-[387px] rounded-3xl object-cover shadow-md"
      priority
    />
  </div>
);

export const FrameTwo = ({ className = "" }: { className?: string }) => (
  <div
    className={`flex flex-col h-[623px] items-center gap-[17px] pt relative mx-auto ${className}`}
  >
    {/* Gradient "04" heading */}
    <div className="relative w-[79px] h-[57px] flex items-center justify-center">
      <span className="text-[56px] font-bold leading-none bg-gradient-to-b from-blue-300 to-purple-300 text-transparent bg-clip-text select-none">
        02
      </span>
    </div>

    <div className="inline-flex items-center justify-center gap-8">
      <h2 className="w-[474px] font-semibold text-gray-800 text-5xl text-center tracking-[-1.92px] leading-[57px]">
        We Handle Production
      </h2>
    </div>

    {/* Image mockup */}
    <Image
      src="/2-min.png"
      alt="Promote and Profit"
      width={822}
      height={387}
      className="w-[822px] h-[387px] rounded-3xl object-cover shadow-md"
      priority
    />
  </div>
);

export const FrameThree = ({ className = "" }: { className?: string }) => (
  <div
    className={`flex flex-col h-[623px] items-center gap-[17px] pt relative mx-auto ${className}`}
  >
    {/* Gradient "04" heading */}
    <div className="relative w-[79px] h-[57px] flex items-center justify-center">
      <span className="text-[56px] font-bold leading-none bg-gradient-to-b from-blue-300 to-purple-300 text-transparent bg-clip-text select-none">
        03
      </span>
    </div>

    <div className="inline-flex items-center justify-center gap-8">
      <h2 className="w-[474px] font-semibold text-gray-800 text-5xl text-center tracking-[-1.92px] leading-[57px]">
        Your Website Is Live
      </h2>
    </div>

    {/* Image mockup */}
    <Image
      src="/3-min.png"
      alt="Promote and Profit"
      width={822}
      height={387}
      className="w-[822px] h-[387px] rounded-3xl object-cover shadow-md"
      priority
    />
  </div>
);

// export const FrameTwo = () => {
//   return (
//     <div className="inline-flex flex-col h-[623px] items-center gap-[17px] pt-16 pb-0 px-0 relative">
//       {/* Gradient "02" heading */}
//       <div className="relative w-[79px] h-[57px] flex items-center justify-center">
//         <span className="text-[56px] font-bold leading-none bg-gradient-to-b from-blue-300 to-purple-300 text-transparent bg-clip-text select-none">02</span>
//       </div>

//       <div className="inline-flex items-center justify-center gap-8 relative flex-[0_0_auto]">
//         <div className="relative w-[527px] mt-[-1.00px] font-semibold text-gray-800 text-5xl text-center tracking-[-1.92px] leading-[57px]">
//           We Handle Production
//         </div>
//       </div>

//       <div className="relative w-[822px] h-[387px] rounded-3xl overflow-hidden shadow-[0px_3px_1px_#1f29370a] bg-[url(/frame-21.png)] bg-cover bg-[50%_50%]">
//         <div className="absolute w-[640px] h-[84px] top-[395px] left-[91px] backdrop-blur-[2.8px] backdrop-brightness-[100%] bg-[linear-gradient(180deg,rgba(242,248,255,0)_0%,rgba(242,248,255,1)_100%)]" />

//         <div className="absolute w-[313px] h-10 top-[198px] left-[69px]">
//           <div className="absolute top-0 left-[109px] font-medium text-white text-[11.1px] tracking-[-0.32px] leading-[14.3px] whitespace-nowrap">
//             Production
//           </div>

//           <div className="flex w-[313px] h-[39px] items-center gap-[5px] pl-[45px] pr-[7.13px] py-[3.96px] absolute top-px left-0 bg-[#101733] rounded-[289.83px] overflow-hidden border border-[#007aff] shadow-[0px_0px_15.84px_#007aff80] backdrop-blur-[3.96px]">
//             <div className="relative w-[11.09px] h-[11.09px] bg-[url(/group.png)] bg-[100%_100%]" />

//             <p className="relative w-fit font-medium text-white text-[13px] tracking-[-0.32px] leading-[14.3px] whitespace-nowrap">
//               Your sample has been shipped
//             </p>
//           </div>
//         </div>

//         <div className="flex w-[313px] h-[41px] items-center gap-[3.96px] pl-6 pr-[7.13px] py-[3.96px] absolute top-[130px] left-[69px] bg-[#101733] rounded-[289.83px] overflow-hidden border border-[#f5cc47] shadow-[0px_0px_15.84px_#007aff80] backdrop-blur-[3.96px]">
//           <div className="relative w-[11.09px] h-[11.09px] bg-[url(/group-2.png)] bg-[100%_100%]" />

//           <p className="relative w-fit font-medium text-white text-[13px] tracking-[-0.32px] leading-[14.3px] whitespace-nowrap">
//             Best rates have been negotiated for you
//           </p>
//         </div>

//         <div className="flex w-[313px] h-[39px] items-center gap-[3px] pl-[26px] pr-[7.13px] py-[3.96px] absolute top-[63px] left-[69px] bg-[#101733] rounded-[289.83px] overflow-hidden border border-[#6600ff] shadow-[0px_0px_15.84px_#007aff80] backdrop-blur-[3.96px]">
//           <div className="relative w-[11.09px] h-[11.09px] bg-[url(/image.png)] bg-[100%_100%]" />

//           <p className="relative w-fit font-medium text-white text-[13px] tracking-[-0.32px] leading-[14.3px] whitespace-nowrap">
//             Designs sent to our trusted manufacturers
//           </p>
//         </div>

//         <div className="flex w-[315px] h-[41px] items-center gap-0.5 pl-[63px] pr-[7.13px] py-[3.96px] absolute top-[265px] left-[66px] bg-[#101733] rounded-[289.83px] overflow-hidden border border-[#eb40ff] shadow-[0px_0px_15.84px_#007aff80] backdrop-blur-[3.96px]">
//           <img className="relative w-[11.59px] h-[11.59px]" alt="Loading animated" src="/loading-animated.svg" />

//           <p className="relative w-fit text-white text-[13px] leading-[14.3px] whitespace-nowrap">
//             Waiting on sample approval
//           </p>
//         </div>

//         <div className="absolute w-[355px] h-[345px] top-5 left-[442px] bg-white rounded-[12.67px] overflow-hidden border border-[#0000001a] opacity-80">
//           <div className="absolute w-[285px] h-[55px] top-[269px] left-0.5">
//             <div className="flex flex-col w-[225px] items-start gap-[12.67px] absolute top-[13px] left-0" />

//             <div className="flex w-[206px] h-[21px] items-center justify-center gap-[3.47px] px-[9.26px] py-[5.78px] absolute top-0 left-[79px] bg-[#edf6fe] rounded-[6.34px] overflow-hidden">
//               <p className="relative w-fit font-bold text-black text-[9.4px] text-center leading-[9.3px] whitespace-nowrap">
//                 I want to make changes &amp; reorder sample
//               </p>
//             </div>

//             <div className="flex w-[206px] h-[21px] items-center justify-center gap-[3.47px] px-[9.26px] py-[5.78px] absolute top-[34px] left-[79px] bg-[#eef6fe] rounded-[6.34px] overflow-hidden">
//               <p className="relative w-fit font-bold text-[#111111] text-[9.4px] text-center leading-[9.3px] whitespace-nowrap">
//                 Love the sample, build my storefront!
//               </p>
//             </div>
//           </div>

//           <div className="flex flex-col w-[224.59px] items-start gap-[9.26px] absolute top-[25px] left-[93px]">
//             <div className="flex items-start gap-[9.26px] w-full">
//               <div className="flex flex-col h-[55px] items-start gap-[2.31px] flex-1">
//                 <div className="inline-flex items-center gap-[2.31px] mb-[-18px]">
//                   <p className="w-[188px] h-[73px] font-bold text-black text-[15px] leading-[16.2px]">
//                     &nbsp;&nbsp;Received your sample?
//                     <br />
//                     <br />
//                     &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; Give us feedback!
//                   </p>
//                 </div>

//                 <p className="self-stretch h-6 mb-[-43.74px] font-medium text-black text-[8.1px] leading-[11.6px] mt-4">
//                   <br />
//                   &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;Premium organic cotton fleece sweatshirt
//                 </p>
//               </div>
//             </div>

//             <div className="flex flex-wrap h-[15px] items-start gap-[3.47px] w-full">
//               <div className="inline-flex items-center justify-center gap-[3.86px] px-[5.78px] py-[2.31px] bg-gray-100 rounded-[15.04px]">
//                 <div className="font-medium text-gray-900 text-[6.9px] leading-[9.3px] whitespace-nowrap">
//                   Ethically sourced
//                 </div>
//               </div>

//               <div className="inline-flex items-center justify-center gap-[3.86px] px-[5.78px] py-[2.31px] bg-gray-100 rounded-[15.04px]">
//                 <div className="font-medium text-gray-900 text-[6.9px] leading-[9.3px] whitespace-nowrap">
//                   Soft fleece interior
//                 </div>
//               </div>

//               <div className="inline-flex items-center justify-center gap-[3.86px] px-[5.78px] py-[2.31px] bg-gray-100 rounded-[15.04px]">
//                 <div className="font-medium text-gray-900 text-[6.9px] leading-[9.3px] whitespace-nowrap">
//                   Unisex fit
//                 </div>
//               </div>
//             </div>
//           </div>

//           <img className="absolute w-[157px] h-[157px] top-28 left-[106px] object-cover" alt="Elevyn logo" src="/elevyn_logo_sweatshirt_front_adjusted.png" />
//         </div>
//       </div>
//     </div>
//   );
// };

// // ---------------- FRAME THREE (03) ----------------

// export const FrameThree = () => {
//   return (
//     <div className="inline-flex flex-col h-[623px] items-center gap-[17px] pt-16 pb-0 px-0 relative">
//       {/* Gradient "03" heading */}
//       <div className="relative w-[79px] h-[57px] flex items-center justify-center">
//         <span className="text-[56px] font-bold leading-none bg-gradient-to-b from-blue-300 to-purple-300 text-transparent bg-clip-text select-none">03</span>
//       </div>

//       <div className="inline-flex items-center justify-center gap-8 relative flex-[0_0_auto]">
//         <div className="relative w-[493px] font-semibold text-gray-800 text-5xl text-center tracking-[-1.92px] leading-[57px]">
//           Your Website Is Live
//         </div>
//       </div>

//       {/* Main mockup container */}
//       {/* <div className="relative w-[822px] h-[387px] rounded-3xl overflow-hidden shadow-[0px_3px_1px_#1f29370a] bg-[url(/frame-21.png)] bg-cover bg-[50%_50%]"> */}
//       <div className="relative w-[822px] h-[387px] rounded-3xl overflow-hidden shadow-[0px_3px_1px_#1f29370a] bg-blue-500 bg-cover bg-[50%_50%]">
//         <div className="relative h-[533px] top-[-54px]">
//           <div className="absolute w-[640px] h-[84px] top-[449px] left-[91px] backdrop-blur-[2.8px] bg-gradient-to-b from-transparent to-[#f2f8ff]" />

//           {/* Screenshot / hero image */}
//           <div className="absolute w-[822px] h-[479px] top-0 left-0 rounded-3xl overflow-hidden shadow-[0px_3px_1px_#1f29370a] bg-[url(/image.png)] bg-cover bg-[50%_50%]">
//             {/* Product cards grid */}
//             <div className="absolute top-[160px] left-0 w-full flex justify-center gap-[24px]">
//               {/* Left card */}
//               <div className="w-[254px] h-[380px]">
//                 <ProductCard1 />
//               </div>
//               {/* Middle card */}
//               <div className="w-[254px] h-[380px]">
//                 <ProductCard1 />
//               </div>
//               {/* Right card */}
//               <div className="w-[254px] h-[380px]">
//                 <ProductCard1 />
//               </div>
//             </div>

//             {/* Brand name */}
//             <div className="absolute top-[65px] left-7 font-semibold text-[#111111] text-base tracking-[-0.80px] leading-normal">
//               elevyn apparel
//             </div>

//             {/* Simplified call-to-action */}
//             <div className="absolute top-[69px] left-[659px] text-[#111111] text-[10px] tracking-tight">
//               New Arrivals
//             </div>
//             <button className="absolute top-[66px] left-[722px] bg-[#111111] text-white text-[10px] px-2 py-1 rounded-sm">
//               Shop Now
//             </button>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// import React from "react";
// import cf41959C4654C84A4623Af1Ec0Ade341 from "./6cf41959-c465-4c84-a462-3af1ec0ade34-1.png";
// import screenshot20250625At94602Pm1 from "./screenshot-2025-06-25-at-9-46-02-PM-1.png";

export const ProductCard1 = () => {
  return (
    <div className="relative w-[253px] h-[331px] bg-white rounded-[12.67px] overflow-hidden border-[0.79px] border-solid border-[#0000001a]">
      <div className="flex flex-col w-[225px] items-start gap-[12.67px] absolute top-[264px] left-[9px]">
        <div className="flex flex-col h-[57px] items-start gap-[9.26px] relative self-stretch w-full">
          <div className="flex items-start gap-[9.26px] relative self-stretch w-full flex-[0_0_auto]">
            <div className="flex flex-col items-start gap-[2.31px] relative flex-1 grow">
              <div className="inline-flex items-center gap-[2.31px] relative flex-[0_0_auto]">
                <div className="relative w-fit mt-[-0.58px] [font-family:'Inter-Medium',Helvetica] font-medium text-tailwindcss-color-black text-[13.9px] tracking-[-0.23px] leading-[16.2px] whitespace-nowrap">
                  The elevyn sports bra
                </div>

                <div className="relative w-[13.88px] h-[13.88px]" />
              </div>

              <p className="relative self-stretch [font-family:'Inter-Medium',Helvetica] font-medium text-tailwindcss-color-black text-[8.1px] tracking-[-0.23px] leading-[11.6px]">
                Made to move, built to last
              </p>
            </div>

            <div className="relative w-fit mt-[-0.58px] [font-family:'Inter-Medium',Helvetica] font-medium text-tailwindcss-color-gray-600 text-[9.3px] tracking-[-0.23px] leading-[11.6px] whitespace-nowrap">
              $15
            </div>
          </div>

          <div className="flex flex-wrap items-start gap-[3.47px_3.47px] relative self-stretch w-full flex-[0_0_auto]">
            <div className="inline-flex items-center justify-center gap-[3.86px] px-[5.78px] py-[2.31px] relative flex-[0_0_auto] bg-tailwindcss-color-gray-100 rounded-[15.04px]">
              <div className="relative w-fit mt-[-0.39px] [font-family:'Inter-Medium',Helvetica] font-medium text-tailwindcss-color-gray-900 text-[6.9px] tracking-[-0.23px] leading-[9.3px] whitespace-nowrap">
                Sculpted support
              </div>
            </div>

            <div className="inline-flex items-center justify-center gap-[3.86px] px-[5.78px] py-[2.31px] relative flex-[0_0_auto] bg-tailwindcss-color-gray-100 rounded-[15.04px]">
              <div className="relative w-fit mt-[-0.39px] [font-family:'Inter-Medium',Helvetica] font-medium text-tailwindcss-color-gray-900 text-[6.9px] tracking-[-0.23px] leading-[9.3px] whitespace-nowrap">
                UV protection
              </div>
            </div>

            <div className="inline-flex items-center justify-center gap-[3.86px] px-[5.78px] py-[2.31px] relative flex-[0_0_auto] bg-tailwindcss-color-gray-100 rounded-[15.04px]">
              <div className="relative w-fit mt-[-0.39px] [font-family:'Inter-Medium',Helvetica] font-medium text-tailwindcss-color-gray-900 text-[6.9px] tracking-[-0.23px] leading-[9.3px] whitespace-nowrap">
                All-day comfort
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-start gap-[6.34px] relative self-stretch w-full flex-[0_0_auto]">
          <div className="flex w-[224.59px] h-[21.07px] items-center justify-center gap-[3.47px] px-[9.26px] py-[5.78px] relative bg-[#eaeaea] rounded-[6.34px] overflow-hidden">
            <div className="relative w-fit mt-[-0.83px] [font-family:'Inter-Medium',Helvetica] font-medium text-[#111111] text-[9.4px] text-center tracking-[-0.23px] leading-[9.3px] whitespace-nowrap">
              In production process
            </div>
          </div>
        </div>
      </div>

      <div className="absolute w-[206px] h-[264px] top-0 left-[47px]">
        {/* Placeholder images removed to comply with Next.js image rules */}
      </div>
    </div>
  );
};

// ---------------- PLACEHOLDER SOCIAL/UTILITY COMPONENTS ----------------
const Placeholder = () => null;
export const Cursors = Placeholder;
export const Facebook = Placeholder;
export const Facebook1 = Placeholder;
export const Facebook2 = Placeholder;
export const Facebook3 = Placeholder;
export const FacebookWrapper = ({
  children,
}: {
  children?: React.ReactNode;
}) => <>{children}</>;
export const IconComponentNode = Placeholder;
export const Instagram = Placeholder;
export const Instagram1 = Placeholder;
export const Instagram2 = Placeholder;
export const Instagram3 = Placeholder;
export const Instagram4 = Placeholder;
export const Instagram5 = Placeholder;
export const InstagramWrapper = ({
  children,
}: {
  children?: React.ReactNode;
}) => <>{children}</>;
export const Tiktok = Placeholder;
export const Tiktok1 = Placeholder;
export const TiktokWrapper = ({ children }: { children?: React.ReactNode }) => (
  <>{children}</>
);
export const Twitter = Placeholder;
export const Twitter1 = Placeholder;
export const TwitterWrapper = ({
  children,
}: {
  children?: React.ReactNode;
}) => <>{children}</>;
export const TypeSelectorWrapper = ({
  children,
}: {
  children?: React.ReactNode;
}) => <>{children}</>;

// ---------------- FRAME FOUR (04) ----------------

export const FrameFour = ({ className = "" }: { className?: string }) => (
  <div
    className={`flex flex-col h-[623px] items-center gap-[17px] pt relative mx-auto ${className}`}
  >
    {/* Gradient "04" heading */}
    <div className="relative w-[79px] h-[57px] flex items-center justify-center">
      <span className="text-[56px] font-bold leading-none bg-gradient-to-b from-blue-300 to-purple-300 text-transparent bg-clip-text select-none">
        04
      </span>
    </div>

    <div className="inline-flex items-center justify-center gap-8">
      <h2 className="w-[474px] font-semibold text-gray-800 text-5xl text-center tracking-[-1.92px] leading-[57px]">
        Promote &amp; Profit
      </h2>
    </div>

    {/* Image mockup */}
    <Image
      src="/4-min.png"
      alt="Promote and Profit"
      width={822}
      height={387}
      className="w-[822px] h-[387px] rounded-3xl object-cover shadow-md"
      priority
    />
  </div>
);

export const FrameFive = ({ className = "" }: { className?: string }) => (
  <div
    className={`flex flex-col h-[623px] items-center gap-[17px] pt relative mx-auto ${className}`}
  >
    {/* Gradient "04" heading */}
    <div className="relative w-[79px] h-[57px] flex items-center justify-center">
      <span className="text-[56px] font-bold leading-none bg-gradient-to-b from-blue-300 to-purple-300 text-transparent bg-clip-text select-none">
        05
      </span>
    </div>

    <div className="inline-flex items-center justify-center gap-8">
      <h2 className="w-[474px] font-semibold text-gray-800 text-5xl text-center tracking-[-1.92px] leading-[57px]">
        Grow
      </h2>
    </div>

    {/* Image mockup */}
    <Image
      src="/5-min.png"
      alt="Promote and Profit"
      width={822}
      height={387}
      className="w-[822px] h-[387px] rounded-3xl object-cover shadow-md"
      priority
    />
  </div>
);
