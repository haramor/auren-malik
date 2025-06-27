import Link from "next/link";
import Image from "next/image";

export const Header = () => {
  return (
    <div className="flex justify-between items-center w-full max-w-8xl px-4 md:px-14 h-[42px]">
      {/* Logo */}
      <div className="flex items-center h-[28px]">
        <div className="relative w-[120px] md:w-[150px] h-[27px] pr-[30px] md:pr-[38.58px] pl-[10px] md:pl-[15px]">
          <Image
            src="/elevynlogo.png"
            alt="Elevyn Logo"
            width={27}
            height={24}
            className="absolute w-[20px] md:w-[27px] h-5 md:h-6 top-[1px] left-[-8px] md:left-[-10px] object-cover"
            priority
          />
          <span className="absolute left-[20px] md:left-[30px] top-[-7px] md:top-[-9px] font-medium text-gray-800 text-xl md:text-[28px]">
            elevyn
          </span>
        </div>
      </div>

      {/* Navigation Links and Login Button */}
      <div className="flex items-center gap-4 md:gap-8">
        {/* Navigation Links - Hidden on mobile */}
        <div className="hidden md:flex items-center gap-6">
          <Link
            href="#how-it-works"
            className="font-normal text-[#1f293799] text-lg text-center tracking-[-0.18px] leading-[26px] no-underline whitespace-nowrap"
          >
            How it Works
          </Link>
          <Link
            href="#why-us"
            className="font-normal text-[#1f293799] text-lg text-center tracking-[-0.18px] leading-[26px] no-underline whitespace-nowrap"
          >
            Why us?
          </Link>
        </div>

        {/* Login Button */}
        <Link
          href="/auth/login"
          className="inline-flex h-[35px] md:h-[42px] items-center gap-[6px] md:gap-[9px] pt-[3px] md:pt-[5px] pb-[5px] md:pb-[7px] px-[8px] md:px-[11px] relative rounded-[12px] md:rounded-[14px] shadow-[0px_3px_1px_#1f29370a] no-underline"
          style={{
            background: 'linear-gradient(135deg, #93C5FD 0%, #60A5FA 100%)',
          }}
        >
          <span className="relative w-fit font-bold text-white text-sm md:text-lg tracking-[0] leading-[20px] md:leading-[23px] whitespace-nowrap">
            Log in
          </span>
        </Link>
      </div>
    </div>
  );
}; 