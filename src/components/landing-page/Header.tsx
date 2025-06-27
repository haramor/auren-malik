import Link from "next/link";
import Image from "next/image";

export const Header = () => {
  return (
    <div className="flex justify-between items-center w-full max-w-8xl px-4 md:px-8 h-[32px]">
      {/* Logo */}
      <div className="flex items-center h-[20px]">
        <div className="relative w-[90px] md:w-[110px] h-[20px] pr-[20px] md:pr-[28px] pl-[6px] md:pl-[10px]">
          <Image
            src="/elevynlogo.png"
            alt="Elevyn Logo"
            width={20}
            height={18}
            className="absolute w-[16px] md:w-[20px] h-4 md:h-[18px] top-[1px] left-[-6px] md:left-[-8px] object-cover"
            priority
          />
          <span className="absolute left-[16px] md:left-[22px] top-[-5px] md:top-[-6px] font-medium text-gray-800 text-lg md:text-xl">
            elevyn
          </span>
        </div>
      </div>

      {/* Navigation Links and Login Button */}
      <div className="flex items-center gap-3 md:gap-6">
        {/* Navigation Links - Hidden on mobile */}
        <div className="hidden md:flex items-center gap-4">
          <Link
            href="#how-it-works"
            className="font-normal text-[#1f293799] text-sm text-center tracking-[-0.16px] leading-[20px] no-underline whitespace-nowrap"
          >
            How it Works
          </Link>
          <Link
            href="#why-us"
            className="font-normal text-[#1f293799] text-sm text-center tracking-[-0.16px] leading-[20px] no-underline whitespace-nowrap"
          >
            Why us?
          </Link>
        </div>

        {/* Login Button */}
        {/* <Link
          href="/auth/login"
          className="inline-flex h-[28px] md:h-[32px] items-center gap-[4px] md:gap-[6px] pt-[2px] md:pt-[3px] pb-[3px] md:pb-[4px] px-[6px] md:px-[8px] relative rounded-[10px] md:rounded-[12px] shadow-[0px_2px_1px_#1f29370a] no-underline"
          style={{
            background: 'linear-gradient(135deg, #93C5FD 0%, #60A5FA 100%)',
          }}
        >
          <span className="relative w-fit font-bold text-white text-xs md:text-sm tracking-[0] leading-[16px] md:leading-[18px] whitespace-nowrap">
            Log in
          </span>
        </Link> */}
      </div>
    </div>
  );
}; 