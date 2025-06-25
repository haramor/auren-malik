import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Search, Sparkles, Users, Package, ChevronDown } from "lucide-react";

export default function LandingPage() {
  return (
    <>
      <div 
        style={{ 
          overflowX: "hidden",
          background: "linear-gradient(135deg, #EBF8FF 0%, #DBEAFE 50%, #BFDBFE 100%)",
        }}
      >
      
      {/* Hero Section with Background */}
      <div>
        {/* Blurred overlay at bottom */}
        <div
          className="absolute inset-x-0"
          style={{
            height: "505px",
            background: "#FFF",
            filter: "blur(60px)",
            bottom: "-200px",
          }}
        />

        {/* Main content container */}
        <div
          className="relative w-full h-full flex flex-col items-center"
          style={{ paddingTop: "16px" }}
        >
          {/* Navigation Header */}
          <div className="flex justify-between items-center w-full max-w-6xl px-14 h-[42px]">
            {/* Logo */}
            <div className="flex items-center h-[28px]">
              <div className="relative w-[150px] h-[27px] pr-[38.58px] pl-[15px]">
                <img
                  className="absolute w-[27px] h-6 top-[1px] left-[-10px] object-cover"
                  alt="Elevyn Logo"
                  src="https://cdn.builder.io/api/v1/image/assets/TEMP/50beb20379f78981f564c2dfc8886b1d30d351aa"
                />
                <span className="absolute left-[30px] top-[-9px] font-medium text-gray-800 text-[28px]">
                  elevyn
                </span>
              </div>
            </div>

            {/* Navigation Links and Login Button */}
            <div className="flex items-center gap-8">
              {/* Navigation Links */}
              <div className="flex items-center gap-6">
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
                <Link
                  href="#pricing"
                  className="font-normal text-[#1f293799] text-lg text-center tracking-[-0.18px] leading-[26px] no-underline whitespace-nowrap"
                >
                  Pricing
                </Link>
              </div>

              {/* Login Button */}
              <Link
                href="/auth/login"
                className="inline-flex h-[42px] items-center gap-[9px] pt-[5px] pb-[7px] px-[11px] relative rounded-[14px] shadow-[0px_3px_1px_#1f29370a] no-underline"
                style={{
                  background: 'linear-gradient(135deg, #93C5FD 0%, #60A5FA 100%)',
                }}
              >
                <span className="relative w-fit font-bold text-white text-lg tracking-[0] leading-[23px] whitespace-nowrap">
                  Log in
                </span>
              </Link>
            </div>
          </div>

          {/* Main Content */}
          <div
            className="flex flex-col items-center w-full max-w-6xl"
            style={{
              marginTop: "112px",
              gap: "10px",
            }}
          >
            {/* Hero Section */}
            <div
              className="flex flex-col items-center self-stretch"
              style={{ gap: "10px" }}
            >
              {/* Subheading */}
              <p className="relative w-[780px] font-medium text-[#707c8e] text-base text-center tracking-[-0.48px] leading-6">
                The Fastest &amp; Easiest Way To Launch A Brand - For Free
              </p>

              {/* Main heading */}
              <h1 className="relative w-[800px] font-semibold text-gray-800 text-[50px] text-center tracking-[-2.50px] leading-[67px]">
                The First AI Team That Designs, Produces, &amp; Ships Your Product
              </h1>
            </div>

            {/* What do you want to create Section */}
            <div
              className="flex flex-col w-[780px] items-start gap-8 p-6 mt-8 relative bg-white rounded-[18px] shadow-[0px_3px_1px_#1f29370d]"
            >
              {/* Question */}
              <h2 className="relative w-[314px] font-normal text-[#1f293780] text-[15px] tracking-[-0.15px] leading-[23px]">
                What do you want to create?
              </h2>

              {/* Option Cards */}
              <div className="flex items-center justify-between relative self-stretch w-full">
                {/* Brand From Scratch Card */}
                <Link href="/builder" className="no-underline">
                  <div
                    className="flex w-[344px] items-center gap-[42px] p-6 relative rounded-3xl overflow-hidden shadow-[0px_3px_1px_#1f29370a] cursor-pointer hover:opacity-90 transition-opacity"
                    style={{ background: 'linear-gradient(135deg, #EBF8FF 0%, #DBEAFE 100%)' }}
                  >
                    <div className="inline-flex flex-col items-start gap-[7px] relative">
                      <h3 className="relative w-fit font-semibold text-gray-800 text-lg tracking-[-0.36px] leading-6 whitespace-nowrap">
                        A Brand From Scratch
                      </h3>
                      <p className="relative w-[314px] font-normal text-[#1f293780] text-[15px] tracking-[-0.15px] leading-[23px]">
                        For entrepreneurs &amp; influencers ready to build something of their own
                      </p>
                    </div>
                  </div>
                </Link>

                {/* Custom Order Card */}
                <Link href="/chat" className="no-underline">
                  <div
                    className="flex w-[342px] items-center gap-[42px] p-6 relative rounded-3xl overflow-hidden shadow-[0px_3px_1px_#1f29370a] cursor-pointer hover:opacity-90 transition-opacity"
                    style={{ background: 'linear-gradient(135deg, #EBF8FF 0%, #DBEAFE 100%)' }}
                  >
                    <div className="inline-flex flex-col items-start gap-[7px] relative">
                      <h3 className="relative w-fit font-semibold text-gray-800 text-lg tracking-[-0.36px] leading-6 whitespace-nowrap">
                        A One Time Custom Order
                      </h3>
                      <p className="relative w-full font-normal text-[#1f293780] text-[15px] tracking-[-0.15px] leading-[23px]">
                        For businesses, teams, &amp; individuals who want to create premium personalized products
                      </p>
                    </div>
                  </div>
                </Link>
              </div>
            </div>
          </div>

          {/* Logo icons */}
          <img
            src="https://cdn.builder.io/api/v1/image/assets/TEMP/50beb20379f78981f564c2dfc8886b1d30d351aa"
            alt=""
            style={{
              width: "27px",
              height: "24px",
              position: "absolute",
              left: "49px",
              top: "5px",
            }}
          />
      </div>
        
        {/* Rest of Content - Seamlessly integrated */}
        <div className="container mx-auto px-4 py-16">
          <div className="max-w-4xl mx-auto space-y-8">
            {/* Process Section */}
            <div className="mt-32 mb-16">
              <div className="relative">
                <div className="text-center">
                  <span className="text-8xl md:text-9xl font-bold text-blue-100 absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 z-0">
                    01
                  </span>
                  <h2 className="text-4xl md:text-5xl font-bold text-gray-900 relative z-10 pt-8">
                    Tell Us Your Vision
                  </h2>
                </div>
              </div>
            </div>

            {/* Use Cases Section */}
            <div
              className="flex flex-col justify-center items-center max-w-[1100px] mx-auto px-4 mt-128"
              style={{
                paddingBottom: "180px",
                gap: "82px",
              }}
            >
              {/* Use Cases Title */}
              <h2
                style={{
                  color: "#1F2937",
                  textAlign: "center",
                  fontFamily: "Inter, -apple-system, Roboto, Helvetica, sans-serif",
                  fontSize: "clamp(32px, 7vw, 58px)",
                  fontWeight: "700",
                  lineHeight: "clamp(40px, 7.2vw, 57px)",
                  letterSpacing: "clamp(-1.2px, -0.04em, -2.32px)",
                }}
              >
                Use Cases
              </h2>
              
              {/* Use Cases Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 w-full" style={{ gap: "17px" }}>
                {/* Beauty Brand Card */}
                <div
                  className="relative overflow-hidden"
                  style={{
                    height: "334px",
                    borderRadius: "24px",
                    backgroundImage:
                      "url('https://cdn.builder.io/api/v1/image/assets/TEMP/8c521e42e44279fa6c23f50cb9e979d61e1e067c')",
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                    boxShadow: "0px 3px 1px 0px rgba(31, 41, 55, 0.04)",
                  }}
                >
                  {/* Product Grid */}
                  <div
                    className="absolute flex flex-wrap"
                    style={{
                      width: "596px",
                      height: "596px",
                      left: "28px",
                      top: "22px",
                      gap: "17px",
                    }}
                  >
                    {/* Product Cards */}
                    {[
                      {
                        img: "https://cdn.builder.io/api/v1/image/assets/TEMP/d87699753d9e9d8108f5b5ccabfbcebede32298b",
                        title: "Lavender Breeze Soothing Balm",
                        category: "Skincare",
                        opacity: 0.1,
                      },
                      {
                        img: "https://cdn.builder.io/api/v1/image/assets/TEMP/b0199c064352a8d9f1fc79d75427a406a18ce506",
                        title: "Lavender Breeze Night Repair Serum",
                        category: "Serums",
                        opacity: 1,
                      },
                      {
                        img: "https://cdn.builder.io/api/v1/image/assets/TEMP/a296c3a6cd1d77a49a66ba25e007839ab2951575",
                        title: "Lavender Breeze Hydrating Cleansing Oil",
                        category: "Cleansers",
                        opacity: 0.1,
                      },
                      {
                        img: "https://cdn.builder.io/api/v1/image/assets/TEMP/93de98206b558e1f285812eeab8009e5e2eb3c74",
                        title: "Lavender Breeze Night Repair Serum",
                        category: "Serums",
                        opacity: 1,
                      },
                      {
                        img: "https://cdn.builder.io/api/v1/image/assets/TEMP/153f9272346d5a845d3a58cf027df1fa18db6b92",
                        title: "Lavender Breeze Hydrating Cleansing Oil",
                        category: "Cleansers",
                        opacity: 1,
                      },
                      {
                        img: "https://cdn.builder.io/api/v1/image/assets/TEMP/91c2d6548cde6d5ef34375aae21dd301e02a8993",
                        title: "Lavender Breeze Soothing Balm",
                        category: "Skincare",
                        opacity: 1,
                      },
                    ].map((product, index) => (
                      <div
                        key={index}
                        className="flex flex-col justify-end items-center"
                        style={{
                          width: "187px",
                          height: "187px",
                          padding: "11px",
                          borderRadius: "13px",
                          backgroundImage: `linear-gradient(180deg, rgba(0, 0, 0, 0.00) 58.55%, rgba(0, 0, 0, 0.40) 100.29%), url('${product.img}')`,
                          backgroundSize: "cover",
                          backgroundPosition: "center",
                          opacity: product.opacity,
                          gap: "11px",
                        }}
                      >
                        <div
                          className="flex flex-col w-full"
                          style={{ gap: "3px" }}
                        >
                          <div
                            style={{
                              color: "#FFF",
                              fontFamily:
                                "Inter, -apple-system, Roboto, Helvetica, sans-serif",
                              fontSize: "11px",
                              fontWeight: "500",
                              lineHeight: "14px",
                              letterSpacing: "-0.065px",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {product.title}
                        </div>
                          <div
                            style={{
                              color: "#FFF",
                              fontFamily:
                                "Inter, -apple-system, Roboto, Helvetica, sans-serif",
                              fontSize: "9px",
                              fontWeight: "400",
                              lineHeight: "12px",
                            }}
                          >
                            {product.category}
                      </div>
                    </div>
                      </div>
                    ))}
                  </div>

                  {/* Blur overlay */}
                  <div
                    className="absolute"
                    style={{
                      width: "832px",
                      height: "172px",
                      background: "#F3F7FE",
                      filter: "blur(16px)",
                      left: "-71px",
                      top: "185px",
                    }}
                  />

                  {/* Text Content */}
                  <h3
                    className="absolute"
                    style={{
                      left: "28px",
                      top: "210px",
                      color: "#1F2937",
                      fontFamily:
                        "Inter, -apple-system, Roboto, Helvetica, sans-serif",
                      fontSize: "24px",
                      fontWeight: "700",
                      lineHeight: "24px",
                      letterSpacing: "-0.48px",
                    }}
                  >
                    Beauty Brand
                  </h3>
                  <p
                    className="absolute"
                    style={{
                      left: "28px",
                      top: "241px",
                      width: "425px",
                      color: "rgba(31, 41, 55, 0.50)",
                      fontFamily:
                        "Inter, -apple-system, Roboto, Helvetica, sans-serif",
                      fontSize: "18px",
                      fontWeight: "400",
                      lineHeight: "23px",
                      letterSpacing: "-0.18px",
                    }}
                  >
                    Create your own beauty line with our expert R&D scientists at
                    top US labs. Custom formulas. Clean ingredients. Built for you.
                  </p>
                </div>

                {/* Apparel Brands Card */}
                <div
                  className="relative overflow-hidden"
                  style={{
                    height: "334px",
                    borderRadius: "24px",
                    backgroundImage:
                      "url('https://cdn.builder.io/api/v1/image/assets/TEMP/f94eb94b7159e0caaf2ae00af76981998bf5bebb')",
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                    boxShadow: "0px 3px 1px 0px rgba(31, 41, 55, 0.04)",
                  }}
                >
                  {/* Product Grid */}
                  <div
                    className="absolute flex flex-wrap"
                    style={{
                      width: "596px",
                      height: "636px",
                      left: "24px",
                      top: "16px",
                      gap: "17px",
                    }}
                  >
                    {[
                      {
                        img: "https://cdn.builder.io/api/v1/image/assets/TEMP/8bb18bcf9e2a577f8971053bd661c318132b59ff",
                        title: "Logo Tee",
                        category: "Apparel",
                        opacity: 0.1,
                      },
                      {
                        img: "https://cdn.builder.io/api/v1/image/assets/TEMP/28d2575c88be7897d06b3d531310645522261ab9",
                        title: "Essentials Pack",
                        category: "Apparel",
                        opacity: 1,
                      },
                      {
                        img: "https://cdn.builder.io/api/v1/image/assets/TEMP/d54ee34ace3bd0658e639cd72e5d78fddd7933d4",
                        title: "Hang-tag Classic Tee",
                        category: "Apparel",
                        opacity: 0.1,
                      },
                    ].map((product, index) => (
                      <div
                        key={index}
                        className="flex flex-col justify-end items-center"
                        style={{
                          width: "187px",
                          height: "187px",
                          padding: "11px",
                          borderRadius: "13px",
                          backgroundImage: `linear-gradient(180deg, rgba(0, 0, 0, 0.00) 58.55%, rgba(0, 0, 0, 0.40) 100.29%), url('${product.img}')`,
                          backgroundSize: "cover",
                          backgroundPosition: "center",
                          opacity: product.opacity,
                          gap: "11px",
                        }}
                      >
                        <div
                          className="flex flex-col w-full"
                          style={{ gap: "3px" }}
                        >
                          <div
                            style={{
                              color: "#FFF",
                              fontFamily:
                                "Inter, -apple-system, Roboto, Helvetica, sans-serif",
                              fontSize: "11px",
                              fontWeight: "500",
                              lineHeight: "14px",
                              letterSpacing: "-0.065px",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {product.title}
                        </div>
                          <div
                            style={{
                              color: "#FFF",
                              fontFamily:
                                "Inter, -apple-system, Roboto, Helvetica, sans-serif",
                              fontSize: "9px",
                              fontWeight: "400",
                              lineHeight: "12px",
                            }}
                          >
                            {product.category}
                      </div>
                    </div>
                      </div>
                    ))}
                  </div>

                  {/* Blur overlay */}
                  <div
                    className="absolute"
                    style={{
                      width: "832px",
                      height: "172px",
                      background: "#F3F7FE",
                      filter: "blur(16px)",
                      left: "-71px",
                      top: "185px",
                    }}
                  />

                  {/* Text Content */}
                  <h3
                    className="absolute"
                    style={{
                      left: "28px",
                      top: "210px",
                      color: "#1F2937",
                      fontFamily:
                        "Inter, -apple-system, Roboto, Helvetica, sans-serif",
                      fontSize: "24px",
                      fontWeight: "700",
                      lineHeight: "24px",
                      letterSpacing: "-0.48px",
                    }}
                  >
                    Apparel Brands
                  </h3>
                  <p
                    className="absolute"
                    style={{
                      left: "28px",
                      top: "241px",
                      width: "544px",
                      color: "rgba(31, 41, 55, 0.50)",
                      fontFamily:
                        "Inter, -apple-system, Roboto, Helvetica, sans-serif",
                      fontSize: "18px",
                      fontWeight: "400",
                      lineHeight: "23px",
                      letterSpacing: "-0.18px",
                    }}
                  >
                    All kinds of garments, made from scratch to match your vision.
                    Best quality. Best rates. Fully custom — cut, sewn, and ready to
                    go.
                  </p>
                </div>

                {/* Special Occasions Card */}
                <div
                  className="relative overflow-hidden"
                  style={{
                    height: "334px",
                    borderRadius: "24px",
                    backgroundImage:
                      "url('https://cdn.builder.io/api/v1/image/assets/TEMP/c93a441b095a2599d5517c7067bd19934cd60105')",
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                    boxShadow: "0px 3px 1px 0px rgba(31, 41, 55, 0.04)",
                  }}
                >
                  {/* Product Detail Card */}
                  <div
                    className="absolute bg-white border-2 border-gray-100 rounded-[21px]"
                    style={{
                      width: "474px",
                      height: "369px",
                      left: "90px",
                      top: "28px",
                    }}
                  >
                    {/* Product Image */}
                    <img
                      src="https://cdn.builder.io/api/v1/image/assets/TEMP/8a73e4978691d392141d6af402bb64989d6ac439"
                      alt="Special Occasion Gift Set"
                      className="absolute rounded-[22px]"
                      style={{
                        width: "184px",
                        height: "363px",
                        left: "3px",
                        top: "3px",
                      }}
                    />

                    {/* Product Info */}
                    <div
                      className="absolute flex flex-col"
                      style={{
                        width: "255px",
                        left: "203px",
                        top: "16px",
                        gap: "11px",
                      }}
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex flex-col" style={{ gap: "3px" }}>
                          <h4
                            style={{
                              color: "#000",
                              fontFamily:
                                "Inter Display, -apple-system, Roboto, Helvetica, sans-serif",
                              fontSize: "16px",
                              fontWeight: "500",
                              lineHeight: "18px",
                              letterSpacing: "-0.26px",
                            }}
                          >
                          Special Occasion Gift Set
                          </h4>
                          <p
                            style={{
                              color: "#000",
                              fontFamily:
                                "Inter Display, -apple-system, Roboto, Helvetica, sans-serif",
                              fontSize: "9px",
                              fontWeight: "500",
                              lineHeight: "13px",
                              letterSpacing: "-0.26px",
                            }}
                          >
                            Perfectly wrapped keepsake with balm
                          </p>
                        </div>
                        <span
                          style={{
                            color: "#4A5565",
                            fontFamily:
                              "Inter Display, -apple-system, Roboto, Helvetica, sans-serif",
                            fontSize: "11px",
                            fontWeight: "500",
                            lineHeight: "13px",
                            letterSpacing: "-0.26px",
                          }}
                        >
                          $59/set
                        </span>
                      </div>

                      {/* Tags */}
                      <div className="flex flex-wrap" style={{ gap: "4px" }}>
                        {["Gift-Ready Packaging", "Limited-Edition Ribbon"].map(
                          (tag, index) => (
                            <div
                              key={index}
                              className="flex items-center justify-center bg-gray-100 rounded-[17px]"
                              style={{
                                padding: "3px 7px",
                                gap: "4px",
                              }}
                            >
                              <span
                                style={{
                                  color: "#101828",
                                  fontFamily:
                                    "Inter Display, -apple-system, Roboto, Helvetica, sans-serif",
                                  fontSize: "8px",
                                  fontWeight: "500",
                                  lineHeight: "11px",
                                  letterSpacing: "-0.26px",
                                }}
                              >
                                {tag}
                              </span>
                    </div>
                          ),
                        )}
                      </div>
                    </div>

                    {/* Submit Button */}
                    <button
                      className="absolute flex items-center justify-center bg-blue-500 rounded-[7px]"
                      style={{
                        width: "255px",
                        height: "24px",
                        left: "201px",
                        top: "332px",
                        padding: "7px 11px",
                        gap: "4px",
                        boxShadow:
                          "0px 0.44px 0.44px 0px rgba(255, 255, 255, 0.20) inset, 0px 2.63px 5.27px 0px rgba(255, 255, 255, 0.12) inset, 0px 0.44px 0.88px 0px rgba(8, 8, 8, 0.20), 0px 1.76px 1.76px 0px rgba(8, 8, 8, 0.08)",
                      }}
                    >
                      <span
                        style={{
                          color: "#FFF",
                          fontFamily:
                            "Inter Display, -apple-system, Roboto, Helvetica, sans-serif",
                          fontSize: "11px",
                          fontWeight: "500",
                          lineHeight: "11px",
                          letterSpacing: "-0.26px",
                        }}
                      >
                        Submit
                      </span>
                    </button>
                      </div>

                  {/* Blur overlay */}
                  <div
                    className="absolute"
                    style={{
                      width: "832px",
                      height: "172px",
                      background: "#F3F7FE",
                      filter: "blur(16px)",
                      left: "-71px",
                      top: "185px",
                    }}
                  />

                  {/* Text Content */}
                  <h3
                    className="absolute"
                    style={{
                      left: "28px",
                      top: "233px",
                      color: "#1F2937",
                      fontFamily:
                        "Inter, -apple-system, Roboto, Helvetica, sans-serif",
                      fontSize: "24px",
                      fontWeight: "700",
                      lineHeight: "24px",
                      letterSpacing: "-0.48px",
                    }}
                  >
                    Special Occasions
                  </h3>
                  <p
                    className="absolute"
                    style={{
                      left: "28px",
                      top: "264px",
                      width: "544px",
                      color: "rgba(31, 41, 55, 0.50)",
                      fontFamily:
                        "Inter, -apple-system, Roboto, Helvetica, sans-serif",
                      fontSize: "18px",
                      fontWeight: "400",
                      lineHeight: "23px",
                      letterSpacing: "-0.18px",
                    }}
                  >
                    Perfect, high-quality custom apparel for every meaningful
                    moment. Design once. Celebrate forever.
                  </p>
                    </div>

                {/* For Businesses Card */}
                <div
                  className="relative overflow-hidden"
                  style={{
                    height: "334px",
                    borderRadius: "24px",
                    backgroundImage:
                      "url('https://cdn.builder.io/api/v1/image/assets/TEMP/01fa68d008df62542b2e720959288f3b8cdcd9d4')",
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                    boxShadow: "0px 3px 1px 0px rgba(31, 41, 55, 0.04)",
                  }}
                >
                  {/* Product Stack */}
                  <div
                    className="absolute"
                    style={{
                      width: "395px",
                      height: "360px",
                      left: "41px",
                      top: "24px",
                    }}
                  >
                    {[
                      {
                        img: "https://cdn.builder.io/api/v1/image/assets/TEMP/5cb66df10f76000d83b02f06025aa14c0c681410",
                        left: "0px",
                        top: "70px",
                      },
                      {
                        img: "https://cdn.builder.io/api/v1/image/assets/TEMP/ea1f723a6fa7377e761434495a08853d67fcd6cd",
                        left: "30px",
                        top: "40px",
                      },
                      {
                        img: "https://cdn.builder.io/api/v1/image/assets/TEMP/289ca739938665cf38051d1c9da6b92bf38f7821",
                        left: "208px",
                        top: "40px",
                      },
                      {
                        img: "https://cdn.builder.io/api/v1/image/assets/TEMP/a7d3e8c5133fa5a14b05cc18e7fde72c5b78ccbb",
                        left: "70px",
                        top: "20px",
                      },
                      {
                        img: "https://cdn.builder.io/api/v1/image/assets/TEMP/6b586ce9db11aa2d554259591b59ba6433887d46",
                        left: "168px",
                        top: "20px",
                      },
                      {
                        img: "https://cdn.builder.io/api/v1/image/assets/TEMP/3c9c622920c775e3a4bf657550c230ac7d142a9a",
                        left: "119px",
                        top: "0px",
                      },
                    ].map((product, index) => (
                      <img
                        key={index}
                        src={product.img}
                        alt=""
                        className="absolute rounded-[13px] border border-black/10"
                        style={{
                          width: "187px",
                          height: "290px",
                          left: product.left,
                          top: product.top,
                        }}
                      />
                    ))}
                  </div>

                  {/* Blur overlay */}
                  <div
                    className="absolute"
                    style={{
                      width: "832px",
                      height: "172px",
                      background: "#F3F7FE",
                      filter: "blur(16px)",
                      left: "-71px",
                      top: "185px",
                    }}
                  />

                  {/* Text Content */}
                  <h3
                    className="absolute"
                    style={{
                      left: "28px",
                      top: "210px",
                      color: "#1F2937",
                      fontFamily:
                        "Inter, -apple-system, Roboto, Helvetica, sans-serif",
                      fontSize: "24px",
                      fontWeight: "700",
                      lineHeight: "24px",
                      letterSpacing: "-0.48px",
                    }}
                  >
                    For Businesses
                  </h3>
                  <p
                    className="absolute"
                    style={{
                      left: "28px",
                      top: "241px",
                      width: "425px",
                      color: "rgba(31, 41, 55, 0.50)",
                      fontFamily:
                        "Inter, -apple-system, Roboto, Helvetica, sans-serif",
                      fontSize: "18px",
                      fontWeight: "400",
                      lineHeight: "23px",
                      letterSpacing: "-0.18px",
                    }}
                  >
                    Branded apparel your community will love. For local businesses
                    ready to sell more — with no upfront costs or logistical stress.
                  </p>
                </div>
              </div>
            </div>

            {/* Value Proposition Section */}
            <div className="mt-32 mb-16 max-w-4xl mx-auto px-4">
              <div className="space-y-8 text-left">
                <h2 className="text-3xl md:text-4xl font-bold text-gray-900 leading-tight">
                  It's never been this easy to launch a brand.
                </h2>
                
                <p className="text-2xl md:text-3xl font-bold text-gray-900 leading-tight">
                  We're the first — and only — platform with trained AI agents that design, 
                  produce, and ship your product, in minutes.
                </p>
                
                <p className="text-2xl md:text-3xl font-bold text-gray-900 leading-tight">
                  No factories to chase. No confusing software. No middlemen.
                </p>
                
                <div className="space-y-2">
                  <p className="text-2xl md:text-3xl font-bold text-gray-900 leading-tight">
                    We've already done the hard work: built relationships with top factories, 
                    negotiated the best rates,{" "}
                    <span className="text-blue-300">
                      and built a system that takes you from idea to 
                      product to profit — fast, and for free.
                    </span>
                  </p>
                </div>
                
                <p className="text-2xl md:text-3xl font-bold text-blue-300 leading-tight">
                  Launching a brand or just want custom apparel? We Got You.
                </p>
              </div>
              
              {/* Vision Input */}
              <div className="mt-16 max-w-2xl mx-auto">
                <div className="relative">
                  <Input
                    placeholder="Tell us your vision — we'll bring it to life"
                    className="pl-6 pr-16 py-6 text-lg rounded-full border-2 border-gray-200 focus:border-indigo-500 bg-white shadow-lg"
                  />
                  <Button 
                    size="sm"
                    className="absolute right-2 top-1/2 transform -translate-y-1/2 rounded-full w-12 h-12 bg-indigo-600 hover:bg-indigo-700"
                  >
                    <Search className="w-5 h-5" />
                  </Button>
                </div>
              </div>
            </div>

            {/* Testimonial Section */}
            <div className="relative mt-32 mb-16 h-[500px]">
              {/* Main testimonial content */}
              <div
                className="absolute flex flex-col items-center"
                style={{
                  width: "786px",
                  height: "334px",
                  left: "50%",
                  top: "60px",
                  transform: "translateX(-50%)",
                  gap: "96px",
                }}
              >
                {/* Content container */}
                <div className="flex flex-col items-center" style={{ gap: "56px" }}>
                  {/* Avatar row */}
                  <div className="flex items-start" style={{ gap: "16.2px" }}>
                    {[
                      "https://cdn.builder.io/api/v1/image/assets/TEMP/990464288dd717ad879b1c5f9da7857c485b4127",
                      "https://cdn.builder.io/api/v1/image/assets/TEMP/0b6877288a8b600e39900b2b70709c6ece866f46",
                      "https://cdn.builder.io/api/v1/image/assets/TEMP/f1b1d3f17b62af0fd5fab784874da0c990fec11f",
                      "https://cdn.builder.io/api/v1/image/assets/TEMP/0b48db737afbcdf70e6f61d310db3643eb455b1d",
                      "https://cdn.builder.io/api/v1/image/assets/TEMP/148e87238364c4c3c87cc734704c6b68f0109981",
                      "https://cdn.builder.io/api/v1/image/assets/TEMP/990464288dd717ad879b1c5f9da7857c485b4127",
                      "https://cdn.builder.io/api/v1/image/assets/TEMP/0b6877288a8b600e39900b2b70709c6ece866f46",
                    ].map((avatar, index) => (
                      <img
                        key={index}
                        src={avatar}
                        alt=""
                        className="rounded-full"
                        style={{
                          width: "16.2px",
                          height: "16.2px",
                          boxShadow: "0px 2.7px 0.9px 0px rgba(31, 41, 55, 0.04)",
                        }}
                      />
                    ))}
              </div>
              
                  {/* Testimonial quote */}
                  <h2
                    style={{
                      width: "786px",
                      color: "#1F2937",
                      textAlign: "center",
                      fontFamily:
                        "Inter, -apple-system, Roboto, Helvetica, sans-serif",
                      fontSize: "clamp(32px, 7vw, 58px)",
                      fontWeight: "700",
                      lineHeight: "clamp(40px, 7.2vw, 57px)",
                      letterSpacing: "clamp(-1.2px, -0.04em, -2.32px)",
                    }}
                  >
                    "I've never felt this in control.{"\\n"}
                Brand told me what to do."
                  </h2>
                </div>

                {/* Author info */}
                <div
                  className="flex justify-center items-center"
                  style={{ gap: "14px" }}
                >
                  <img
                    src="https://cdn.builder.io/api/v1/image/assets/TEMP/5ec40ba07cc128ab186b55032ad62fadfae8fa8f"
                    alt="Marcel Kargul"
                    className="rounded-full"
                    style={{
                      width: "52px",
                      height: "52px",
                    }}
                  />
                  <div className="flex flex-col" style={{ gap: "4px" }}>
                    <div
                      style={{
                        color: "#1F2937",
                        fontFamily:
                          "Inter, -apple-system, Roboto, Helvetica, sans-serif",
                        fontSize: "22px",
                        fontWeight: "700",
                        lineHeight: "24px",
                        letterSpacing: "-0.44px",
                      }}
                    >
                      Marcel Kargul
                </div>
                    <div
                      style={{
                        color: "rgba(31, 41, 55, 0.50)",
                        fontFamily:
                          "Inter, -apple-system, Roboto, Helvetica, sans-serif",
                        fontSize: "20px",
                        fontWeight: "400",
                        lineHeight: "24px",
                      }}
                    >
                      Founder, Mimic Design
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Pricing Section */}
            <div className="mt-32 mb-16 max-w-6xl mx-auto px-4">
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 text-center mb-16">
                Pricing
              </h2>
              
              {/* Pricing Cards Container */}
              <div
                className="flex flex-col justify-center items-center w-full"
                style={{ gap: "17px" }}
              >
                {/* Top Row - Two Main Cards */}
                <div
                  className="flex justify-center items-center"
                  style={{ gap: "18px" }}
                >
                  {/* For Brand Builders Card */}
                  <div
                    className="flex flex-col justify-end items-start"
                    style={{
                      width: "419px",
                      padding: "24px 28px",
                      gap: "22px",
                      borderRadius: "24px",
                      boxShadow: "0px 3px 1px 0px rgba(31, 41, 55, 0.04)",
                    }}
                  >
                    {/* Header */}
                    <div
                      className="flex flex-col items-start"
                      style={{ gap: "16px" }}
                    >
                      <div
                        className="flex flex-col items-start"
                        style={{ gap: "7px" }}
                      >
                        <div
                          className="flex flex-col items-start"
                          style={{ gap: "2px" }}
                        >
                          <h3
                            style={{
                              color: "#1F2937",
                              fontFamily:
                                "Inter, -apple-system, Roboto, Helvetica, sans-serif",
                              fontSize: "24px",
                              fontWeight: "700",
                              lineHeight: "24px",
                              letterSpacing: "-0.24px",
                            }}
                          >
                      For Brand Builders
                          </h3>
                          <div
                            style={{
                              width: "415px",
                              fontFamily:
                                "Inter, -apple-system, Roboto, Helvetica, sans-serif",
                              fontSize: "24px",
                              fontWeight: "500",
                              lineHeight: "57px",
                              letterSpacing: "-0.24px",
                            }}
                          >
                            <span
                              style={{
                                fontSize: "40px",
                                color: "#1F2937",
                                fontWeight: "400",
                              }}
                            >
                              $0
                            </span>
                            <span
                              style={{
                                fontSize: "24px",
                                color: "rgba(31, 41, 55, 0.50)",
                                fontWeight: "400",
                              }}
                            >
                              {" "}
                              upfront
                            </span>
                    </div>
                      </div>
                    </div>
                      </div>

                    {/* Features */}
                    <div
                      className="flex flex-col items-start"
                      style={{ gap: "14px" }}
                    >
                      {/* Description */}
                      <div
                        className="flex justify-center items-center"
                        style={{ gap: "7px" }}
                      >
                        <p
                          style={{
                            width: "380px",
                            height: "71px",
                            color: "rgba(31, 41, 55, 0.50)",
                            fontFamily:
                              "Inter, -apple-system, Roboto, Helvetica, sans-serif",
                            fontSize: "18px",
                            fontWeight: "400",
                            lineHeight: "23px",
                            letterSpacing: "-0.18px",
                          }}
                        >
                          Flexible pricing: We cover your upfront costs for a higher
                          sales commission — or you pay upfront and keep more. Your
                          choice.
                        </p>
                    </div>

                      {/* Feature List */}
                      {[
                        "Custom product design & branding",
                        "Website built for you",
                        "End-to-end production & logistics",
                        "Samples sent to your door",
                        "Personalized launch & marketing strategy",
                        "Legal, financing & retail distribution",
                        "24/7 access to expert support",
                      ].map((feature, index) => (
                        <div
                          key={index}
                          className="flex justify-center items-center"
                          style={{ gap: "7px" }}
                        >
                          <div
                            className="flex justify-center items-center rounded-full"
                            style={{
                              width: "16.2px",
                              height: "16.2px",
                              padding: "3.8px 3.3px 2.8px 3.3px",
                              backgroundImage:
                                "url('https://cdn.builder.io/api/v1/image/assets/TEMP/8057e99f465e9c8f095a6b24a334275fb70e88f0')",
                              backgroundSize: "cover",
                              backgroundPosition: "center",
                              boxShadow: "0px 2.7px 0.9px 0px rgba(31, 41, 55, 0.04)",
                            }}
                          >
                            <svg
                              width="10"
                              height="11"
                              viewBox="0 0 10 11"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg"
                              style={{
                                width: "10px",
                                height: "10px",
                                position: "absolute",
                                left: "3px",
                                top: "4px",
                              }}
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
                      </div>
                          <span
                            style={{
                              color: "rgba(31, 41, 55, 0.50)",
                              fontFamily:
                                "Inter, -apple-system, Roboto, Helvetica, sans-serif",
                              fontSize: "18px",
                              fontWeight: "400",
                              lineHeight: "23px",
                              letterSpacing: "-0.18px",
                            }}
                          >
                            {feature}
                          </span>
                    </div>
                      ))}

                      {/* Fine print */}
                      <div
                        className="flex justify-center items-center"
                        style={{ gap: "7px", width: "638px" }}
                      >
                        <p
                          style={{
                            width: "647px",
                            height: "23px",
                            color: "rgba(31, 41, 55, 0.50)",
                            fontFamily:
                              "Inter, -apple-system, Roboto, Helvetica, sans-serif",
                            fontSize: "10px",
                            fontWeight: "400",
                            lineHeight: "23px",
                            letterSpacing: "-0.1px",
                          }}
                        >
                          *Processing, shipping, & storage fees may apply monthly
                          based on sales volume
                        </p>
                      </div>
                    </div>

                    {/* CTA Button */}
                    <button
                      className="flex items-center"
                      style={{
                        padding: "10px 11px 12px 11px",
                        gap: "9px",
                        borderRadius: "14px",
                        backgroundImage:
                          "url('https://cdn.builder.io/api/v1/image/assets/TEMP/cb2cf06b2db6c7e36e50c9fcb474d986efd0608c')",
                        backgroundSize: "cover",
                        backgroundPosition: "center",
                        backgroundColor: "#FFF",
                        boxShadow: "0px 3px 1px 0px rgba(31, 41, 55, 0.04)",
                        border: "none",
                        cursor: "pointer",
                      }}
                    >
                      <span
                        style={{
                          color: "#FFF",
                          fontFamily:
                            "Inter, -apple-system, Roboto, Helvetica, sans-serif",
                          fontSize: "18px",
                          fontWeight: "700",
                          lineHeight: "23px",
                        }}
                      >
                        Get Started Today
                      </span>
                    </button>
                      </div>

                  {/* One-Off Projects Card */}
                  <div
                    className="flex flex-col justify-between items-start"
                    style={{
                      width: "420px",
                      height: "624px",
                      padding: "24px 28px",
                      borderRadius: "24px",
                      boxShadow: "0px 3px 1px 0px rgba(31, 41, 55, 0.04)",
                    }}
                  >
                    {/* Header */}
                    <div
                      className="flex flex-col items-start"
                      style={{ gap: "22px" }}
                    >
                      <div
                        className="flex flex-col items-start"
                        style={{ gap: "16px", height: "83px" }}
                      >
                        <div
                          className="flex flex-col items-start"
                          style={{ gap: "7px", height: "96px" }}
                        >
                          <div
                            className="flex flex-col items-start"
                            style={{ gap: "2px", height: "69px" }}
                          >
                            <h3
                              style={{
                                color: "#1F2937",
                                fontFamily:
                                  "Inter, -apple-system, Roboto, Helvetica, sans-serif",
                                fontSize: "24px",
                                fontWeight: "700",
                                lineHeight: "24px",
                                letterSpacing: "-0.24px",
                              }}
                            >
                              One-Off Projects
                            </h3>
                            <div
                              style={{
                                width: "417px",
                                fontFamily:
                                  "Inter, -apple-system, Roboto, Helvetica, sans-serif",
                                fontSize: "24px",
                                fontWeight: "500",
                                lineHeight: "57px",
                                letterSpacing: "-0.24px",
                              }}
                            >
                              <span
                                style={{
                                  fontSize: "40px",
                                  color: "#1F2937",
                                  fontWeight: "400",
                                }}
                              >
                                $0
                              </span>
                              <span
                                style={{
                                  fontSize: "24px",
                                  color: "rgba(31, 41, 55, 0.50)",
                                  fontWeight: "400",
                                }}
                              >
                                {" "}
                                upfront
                              </span>
                    </div>
                      </div>
                    </div>
                    </div>
                    
                      {/* Features */}
                      <div
                        className="flex flex-col justify-between items-center"
                        style={{ height: "469px" }}
                      >
                        <div
                          className="flex flex-col items-start"
                          style={{ gap: "32px" }}
                        >
                          {/* Description */}
                          <p
                            style={{
                              width: "380px",
                              color: "rgba(31, 41, 55, 0.50)",
                              fontFamily:
                                "Inter, -apple-system, Roboto, Helvetica, sans-serif",
                              fontSize: "18px",
                              fontWeight: "400",
                              lineHeight: "23px",
                              letterSpacing: "-0.18px",
                            }}
                          >
                            No subscriptions. No setup fees. Only pay for products you
                            order.
                          </p>

                          {/* Feature List */}
                          <div
                            className="flex flex-col items-start"
                            style={{ gap: "14px" }}
                          >
                            {[
                              "Custom merch, gift sets, event kits",
                              "End-to-end production & logistics",
                              "Optional website or plug-in",
                              "24/7 access to expert support",
                            ].map((feature, index) => (
                              <div
                                key={index}
                                className="flex justify-center items-center"
                                style={{ gap: "7px" }}
                              >
                                <div
                                  className="flex justify-center items-center rounded-full"
                                  style={{
                                    width: "16.2px",
                                    height: "16.2px",
                                    padding: "3.8px 3.3px 2.8px 3.3px",
                                    backgroundImage:
                                      "url('https://cdn.builder.io/api/v1/image/assets/TEMP/8057e99f465e9c8f095a6b24a334275fb70e88f0')",
                                    backgroundSize: "cover",
                                    backgroundPosition: "center",
                                    boxShadow:
                                      "0px 2.7px 0.9px 0px rgba(31, 41, 55, 0.04)",
                                  }}
                                >
                                  <svg
                                    width="10"
                                    height="11"
                                    viewBox="0 0 10 11"
                                    fill="none"
                                    xmlns="http://www.w3.org/2000/svg"
                                    style={{
                                      width: "10px",
                                      height: "10px",
                                      position: "absolute",
                                      left: "3px",
                                      top: "4px",
                                    }}
                                  >
                                    <g clipPath="url(#clip0_165_624)">
                                      <path
                                        d="M8.29996 3.19971L3.89996 7.59971L1.89996 5.59971"
                                        stroke="white"
                                        strokeWidth="1.25"
                                        strokeLinecap="square"
                                        strokeLinejoin="round"
                                      />
                                    </g>
                                    <defs>
                                      <clipPath id="clip0_165_624">
                                        <rect
                                          width="9.6"
                                          height="9.6"
                                          fill="white"
                                          transform="translate(0.299988 0.799805)"
                                        />
                                      </clipPath>
                                    </defs>
                                  </svg>
                    </div>
                                <span
                                  style={{
                                    color: "rgba(31, 41, 55, 0.50)",
                                    fontFamily:
                                      "Inter, -apple-system, Roboto, Helvetica, sans-serif",
                                    fontSize: "18px",
                                    fontWeight: "400",
                                    lineHeight: "23px",
                                    letterSpacing: "-0.18px",
                                  }}
                                >
                                  {feature}
                                </span>
                      </div>
                            ))}
                    </div>
                      </div>
                    </div>
                      </div>

                    {/* CTA Button */}
                    <button
                      className="flex items-center"
                      style={{
                        padding: "10px 11px 12px 11px",
                        gap: "9px",
                        borderRadius: "14px",
                        backgroundImage:
                          "url('https://cdn.builder.io/api/v1/image/assets/TEMP/cb2cf06b2db6c7e36e50c9fcb474d986efd0608c')",
                        backgroundSize: "cover",
                        backgroundPosition: "center",
                        backgroundColor: "#FFF",
                        boxShadow: "0px 3px 1px 0px rgba(31, 41, 55, 0.04)",
                        border: "none",
                        cursor: "pointer",
                      }}
                    >
                      <span
                        style={{
                          color: "#FFF",
                          fontFamily:
                            "Inter, -apple-system, Roboto, Helvetica, sans-serif",
                          fontSize: "18px",
                          fontWeight: "700",
                          lineHeight: "23px",
                        }}
                      >
                        Get Started Today
                      </span>
                    </button>
                    </div>
                      </div>
              </div>
            </div>

            {/* FAQ Section */}
            <div className="mt-32 mb-16 max-w-4xl mx-auto px-4">
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 text-center mb-16">
                Frequently Asked Questions
              </h2>
              
              <div className="space-y-4">
                {[
                  { question: "When do I get Paid?", answer: "You get paid when customers purchase your products. For brand builders, payments are processed weekly. For one-off projects, payment is made upon order completion." },
                  { question: "How long does production take?", answer: "Production times vary by product type. Typically, custom apparel takes 7-14 days, while beauty products may take 2-4 weeks for formulation and production." },
                  { question: "What if I don't like my samples?", answer: "We offer unlimited revisions on your samples until you're completely satisfied. Your success is our priority." },
                  { question: "Can I sell internationally?", answer: "Yes! We can ship to most countries worldwide. International shipping costs and delivery times vary by destination." },
                  { question: "Do I need business experience?", answer: "Not at all! Our AI agents handle the complex parts while our expert team guides you through every step of building your brand." },
                ].map((faq, index) => (
                  <details key={index} className="group">
                    <summary className="flex items-center justify-between p-6 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors">
                      <span className="font-semibold text-gray-900">{faq.question}</span>
                      <ChevronDown className="w-5 h-5 text-gray-600 group-open:rotate-180 transition-transform" />
                    </summary>
                    <div className="p-6 bg-white border-l-4 border-indigo-500">
                      <p className="text-gray-700 leading-relaxed">{faq.answer}</p>
                    </div>
                  </details>
                ))}
              </div>
            </div>

            {/* Final CTA */}
            <div className="mt-24 mb-16 max-w-2xl mx-auto px-4">
              <div className="relative">
                <Input
                  placeholder="Tell us your vision — we'll bring it to life"
                  className="pl-6 pr-16 py-6 text-lg rounded-full border-2 border-gray-200 focus:border-indigo-500 bg-white shadow-lg"
                />
                <Button 
                  size="sm"
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 rounded-full w-12 h-12 bg-indigo-600 hover:bg-indigo-700"
                >
                  <Search className="w-5 h-5" />
            </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-100 py-12">
        <div className="container mx-auto px-4 text-center">
          <div className="flex flex-wrap justify-center items-center gap-8 mb-6">
            <Link href="/privacy" className="text-gray-600 hover:text-gray-900 transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="text-gray-600 hover:text-gray-900 transition-colors">
              Terms of Service
        </Link>
            <a href="mailto:hello@elevyn.com" className="text-gray-600 hover:text-gray-900 transition-colors">
              hello@elevyn.com
            </a>
          </div>
          <p className="text-gray-500 text-sm">
            © 2025 Elevyn. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
    </>
  );
}
