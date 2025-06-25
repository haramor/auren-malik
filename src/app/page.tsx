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
      <div
        className="relative"
        style={{
          overflowX: "hidden",
        }}
      >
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
          <div
            className="flex justify-between items-center w-full max-w-6xl"
            style={{ height: "42px", paddingLeft: "56px", paddingRight: "56px" }}
          >
            {/* Logo */}
            <div className="flex items-center" style={{ height: "28px" }}>
              <div
                className="relative"
                style={{
                  width: "150px",
                  height: "27px",
                  padding: "0px 38.58px 2px 15px",
                }}
              >
                <span
                  style={{
                    color: "#1F2937",
                    fontFamily:
                      "Inter, -apple-system, Roboto, Helvetica, sans-serif",
                    fontSize: "28px",
                    fontWeight: "500",
                    position: "absolute",
                    left: "15px",
                    top: "-9px",
                    width: "96px",
                    height: "34px",
                  }}
                >
                  elevyn
                </span>
              </div>
            </div>

            {/* Navigation Links and Login Button */}
            <div
              className="flex items-center"
              style={{ width: "318.71px", gap: "32px" }}
            >
              {/* Navigation Links */}
              <div className="flex items-center" style={{ gap: "24px" }}>
                <Link
                  href="#how-it-works"
                  style={{
                    color: "rgba(31, 41, 55, 0.60)",
                    textAlign: "center",
                    fontFamily:
                      "Inter, -apple-system, Roboto, Helvetica, sans-serif",
                    fontSize: "18px",
                    fontWeight: "400",
                    lineHeight: "26px",
                    letterSpacing: "-0.18px",
                    textDecoration: "none",
                  }}
                >
                  How it Works
                </Link>
                <Link
                  href="#why-us"
                  style={{
                    color: "rgba(31, 41, 55, 0.60)",
                    textAlign: "center",
                    fontFamily:
                      "Inter, -apple-system, Roboto, Helvetica, sans-serif",
                    fontSize: "18px",
                    fontWeight: "400",
                    lineHeight: "26px",
                    letterSpacing: "-0.18px",
                    textDecoration: "none",
                  }}
                >
                  Why us?
                </Link>
                <Link
                  href="#pricing"
                  style={{
                    color: "rgba(31, 41, 55, 0.60)",
                    textAlign: "center",
                    fontFamily:
                      "Inter, -apple-system, Roboto, Helvetica, sans-serif",
                    fontSize: "18px",
                    fontWeight: "400",
                    lineHeight: "26px",
                    letterSpacing: "-0.18px",
                    textDecoration: "none",
                  }}
                >
                  Pricing
                </Link>
              </div>

              {/* Login Button */}
              <Link
                href="/auth/login"
                className="flex items-center"
                                  style={{
                    height: "42px",
                    padding: "5px 11px 7px 11px",
                    gap: "9px",
                    borderRadius: "14px",
                    background: "linear-gradient(135deg, #93C5FD 0%, #60A5FA 100%)",
                    boxShadow: "0px 3px 1px 0px rgba(31, 41, 55, 0.04)",
                    border: "none",
                    textDecoration: "none",
                  }}
              >
                <span
                  style={{
                    color: "#FFF",
                    fontFamily:
                      "Manrope, -apple-system, Roboto, Helvetica, sans-serif",
                    fontSize: "18px",
                    fontWeight: "700",
                    lineHeight: "23px",
                  }}
                >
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
              gap: "92px",
            }}
          >
            {/* Hero Section */}
            <div
              className="flex flex-col items-center self-stretch"
              style={{ gap: "10px" }}
            >
              {/* Subheading */}
              <p
                style={{
                  width: "780px",
                  color: "#707D8E",
                  textAlign: "center",
                  fontFamily:
                    "Inter, -apple-system, Roboto, Helvetica, sans-serif",
                  fontSize: "16px",
                  fontWeight: "400",
                  lineHeight: "24px",
                  letterSpacing: "-0.48px",
                }}
              >
                The Fastest &amp; Easiest Way To Launch A Brand - For Free
              </p>

              {/* Main heading */}
              <h1
                style={{
                  width: "800px",
                  height: "188px",
                  color: "#1F2937",
                  textAlign: "center",
                  fontFamily:
                    "Inter, -apple-system, Roboto, Helvetica, sans-serif",
                  fontSize: "clamp(32px, 8vw, 64px)",
                  fontWeight: "700",
                  lineHeight: "clamp(38px, 8.4vw, 67px)",
                  letterSpacing: "clamp(-1.6px, -0.05em, -3.2px)",
                }}
              >
                The First AI Team That Designs, Produces, &amp; Ships Your Product
          </h1>
            </div>

            {/* What do you want to create Section */}
            <div
              className="flex flex-col"
              style={{
                padding: "24px",
                gap: "32px",
                borderRadius: "18px",
                background: "#FFF",
                boxShadow: "0px 3px 1px 0px rgba(31, 41, 55, 0.05)",
              }}
            >
              {/* Question */}
              <h2
                style={{
                  width: "314px",
                  color: "rgba(31, 41, 55, 0.50)",
                  fontFamily:
                    "Inter, -apple-system, Roboto, Helvetica, sans-serif",
                  fontSize: "18px",
                  fontWeight: "400",
                  lineHeight: "23px",
                  letterSpacing: "-0.18px",
                }}
              >
                What do you want to create?
              </h2>

              {/* Option Cards */}
              <div
                className="flex justify-between items-center"
                style={{ width: "708px" }}
              >
                {/* Brand From Scratch Card */}
                <Link href="/builder" style={{ textDecoration: "none" }}>
                  <div
                    className="flex items-center cursor-pointer hover:opacity-90 transition-opacity"
                    style={{
                      width: "344px",
                      padding: "24px",
                      gap: "42px",
                      borderRadius: "24px",
                      background: "linear-gradient(135deg, #EBF8FF 0%, #DBEAFE 100%)",
                      boxShadow: "0px 3px 1px 0px rgba(31, 41, 55, 0.04)",
                    }}
                  >
                    <div className="flex flex-col" style={{ gap: "7px" }}>
                      <h3
                        style={{
                          color: "#1F2937",
                          fontFamily:
                            "Inter, -apple-system, Roboto, Helvetica, sans-serif",
                          fontSize: "24px",
                          fontWeight: "700",
                          lineHeight: "24px",
                          letterSpacing: "-0.48px",
                        }}
                      >
                        A Brand From Scratch
                      </h3>
                      <p
                        style={{
                          width: "314px",
                          color: "rgba(31, 41, 55, 0.50)",
                          fontFamily:
                            "Inter, -apple-system, Roboto, Helvetica, sans-serif",
                          fontSize: "18px",
                          fontWeight: "400",
                          lineHeight: "23px",
                          letterSpacing: "-0.18px",
                        }}
                      >
                        For entrepreneurs &amp; influencers ready to build something
                        of their own
                      </p>
                    </div>
                  </div>
                </Link>

                {/* Custom Order Card */}
                <Link href="/chat" style={{ textDecoration: "none" }}>
                  <div
                    className="flex items-center cursor-pointer hover:opacity-90 transition-opacity"
                    style={{
                      width: "342.32px",
                      padding: "24px",
                      gap: "42px",
                      borderRadius: "24px",
                      background: "linear-gradient(135deg, #EBF8FF 0%, #DBEAFE 100%)",
                      boxShadow: "0px 3px 1px 0px rgba(31, 41, 55, 0.04)",
                    }}
                  >
                    <div className="flex flex-col" style={{ gap: "7px" }}>
                      <h3
                        style={{
                          color: "#1F2937",
                          fontFamily:
                            "Inter, -apple-system, Roboto, Helvetica, sans-serif",
                          fontSize: "24px",
                          fontWeight: "700",
                          lineHeight: "24px",
                          letterSpacing: "-0.48px",
                        }}
                      >
                        A One Time Custom Order
                      </h3>
                      <p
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
                        For businesses, teams, &amp; individuals who want to create
                        premium personalized products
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
            <div className="mt-32 mb-16">
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 text-center mb-16">
                Use Cases
              </h2>
              
              <div className="grid md:grid-cols-2 gap-8 max-w-6xl mx-auto">
                {/* Beauty Brand */}
                <Card className="group hover:shadow-xl transition-all duration-300 border-2 hover:border-indigo-200 bg-gradient-to-br from-purple-50 to-pink-50 overflow-hidden">
                  <CardContent className="p-8">
                    <div className="h-48 bg-gradient-to-br from-purple-100 to-pink-100 rounded-lg mb-6 flex items-center justify-center">
                      <div className="w-24 h-32 bg-white rounded-lg shadow-lg flex flex-col items-center justify-center">
                        <div className="w-16 h-20 bg-gradient-to-b from-purple-200 to-purple-300 rounded-md mb-2"></div>
                        <div className="text-xs text-gray-600 text-center px-2">
                          Lavender Breeze Night Repair
                        </div>
                      </div>
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-4">Beauty Brand</h3>
                    <p className="text-gray-600 leading-relaxed">
                      Create your own beauty line with our expert R&D scientists at top US labs. Custom formulas. Clean ingredients. Built for you.
                    </p>
                  </CardContent>
                </Card>

                {/* Apparel Brands */}
                <Card className="group hover:shadow-xl transition-all duration-300 border-2 hover:border-indigo-200 bg-gradient-to-br from-blue-50 to-indigo-50 overflow-hidden">
                  <CardContent className="p-8">
                    <div className="h-48 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-lg mb-6 flex items-center justify-center">
                      <div className="w-32 h-36 bg-gradient-to-b from-amber-100 to-amber-200 rounded-t-full relative">
                        <div className="absolute top-4 left-1/2 transform -translate-x-1/2 w-4 h-1 bg-gray-400 rounded"></div>
                        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 text-xs text-amber-700 bg-white px-2 py-1 rounded">
                          Essentials Pack
                        </div>
                      </div>
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-4">Apparel Brands</h3>
                    <p className="text-gray-600 leading-relaxed">
                      All kinds of garments, made from scratch to match your vision. Best quality. Best rates. Fully custom — cut, sewn, and ready to go.
                    </p>
                  </CardContent>
                </Card>

                {/* Special Occasions */}
                <Card className="group hover:shadow-xl transition-all duration-300 border-2 hover:border-indigo-200 bg-gradient-to-br from-pink-50 to-purple-50 overflow-hidden">
                  <CardContent className="p-8">
                    <div className="h-48 bg-gradient-to-br from-pink-100 to-purple-100 rounded-lg mb-6 flex items-center justify-center">
                      <div className="relative">
                        <div className="w-24 h-16 bg-white rounded-lg shadow-lg"></div>
                        <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 w-8 h-4 bg-gradient-to-r from-pink-300 to-purple-300 rounded-full"></div>
                        <div className="absolute top-2 left-2 text-xs text-gray-700">
                          Special Occasion Gift Set
                        </div>
                      </div>
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-4">Special Occasions</h3>
                    <p className="text-gray-600 leading-relaxed">
                      Perfect, high-quality custom apparel for every meaningful moment. Design once. Celebrate forever.
                    </p>
                  </CardContent>
                </Card>

                {/* For Businesses */}
                <Card className="group hover:shadow-xl transition-all duration-300 border-2 hover:border-indigo-200 bg-gradient-to-br from-green-50 to-teal-50 overflow-hidden">
                  <CardContent className="p-8">
                    <div className="h-48 bg-gradient-to-br from-green-100 to-teal-100 rounded-lg mb-6 flex items-center justify-center">
                      <div className="grid grid-cols-3 gap-2">
                        <div className="w-12 h-16 bg-gradient-to-b from-red-300 to-red-400 rounded"></div>
                        <div className="w-12 h-16 bg-gradient-to-b from-yellow-300 to-yellow-400 rounded"></div>
                        <div className="w-12 h-16 bg-gradient-to-b from-blue-300 to-blue-400 rounded"></div>
                        <div className="w-12 h-16 bg-gradient-to-b from-green-300 to-green-400 rounded"></div>
                        <div className="w-12 h-16 bg-gradient-to-b from-purple-300 to-purple-400 rounded"></div>
                        <div className="w-12 h-16 bg-gradient-to-b from-orange-300 to-orange-400 rounded"></div>
                      </div>
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-4">For Businesses</h3>
                    <p className="text-gray-600 leading-relaxed">
                      Branded apparel your community will love. For local businesses ready to sell more — with no upfront costs or logistical stress.
                    </p>
                  </CardContent>
                </Card>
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
            <div className="mt-32 mb-16 max-w-4xl mx-auto px-4 text-center">
              {/* Navigation Dots */}
              <div className="flex justify-center gap-2 mb-12">
                <div className="w-2 h-2 bg-gray-300 rounded-full"></div>
                <div className="w-2 h-2 bg-gray-300 rounded-full"></div>
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <div className="w-2 h-2 bg-gray-300 rounded-full"></div>
                <div className="w-2 h-2 bg-gray-300 rounded-full"></div>
              </div>
              
              {/* Testimonial Quote */}
              <blockquote className="text-3xl md:text-4xl font-bold text-gray-900 leading-tight mb-12">
                "I've never felt this in control. <br />
                Brand told me what to do."
              </blockquote>
              
              {/* Author */}
              <div className="flex items-center justify-center gap-4">
                <div className="w-12 h-12 bg-gray-800 rounded-full flex items-center justify-center">
                  <span className="text-white font-bold text-lg">M</span>
                </div>
                <div className="text-left">
                  <div className="font-bold text-gray-900">Marcel Kargul</div>
                  <div className="text-gray-600">Founder, Mimic Design</div>
                </div>
              </div>
            </div>

            {/* Pricing Section */}
            <div className="mt-32 mb-16 max-w-6xl mx-auto px-4">
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 text-center mb-16">
                Pricing
              </h2>
              
              <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
                {/* For Brand Builders */}
                <Card className="bg-gradient-to-br from-blue-50 to-indigo-100 border-2 border-blue-200 p-8">
                  <CardHeader className="pb-6">
                    <CardTitle className="text-2xl font-bold text-gray-900 mb-4">
                      For Brand Builders
                    </CardTitle>
                    <div className="flex items-baseline gap-2">
                      <span className="text-4xl font-bold text-gray-900">$0</span>
                      <span className="text-gray-600">upfront</span>
                    </div>
                    <p className="text-gray-600 mt-4 leading-relaxed">
                      Flexible pricing: We cover your upfront costs for a higher sales commission — or you pay upfront and keep more. Your choice.
                    </p>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                        <span className="text-white text-xs">✓</span>
                      </div>
                      <span className="text-gray-700">Custom product design & branding</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                        <span className="text-white text-xs">✓</span>
                      </div>
                      <span className="text-gray-700">Website built for you</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                        <span className="text-white text-xs">✓</span>
                      </div>
                      <span className="text-gray-700">End-to-end production & logistics</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                        <span className="text-white text-xs">✓</span>
                      </div>
                      <span className="text-gray-700">Samples sent to your door</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                        <span className="text-white text-xs">✓</span>
                      </div>
                      <span className="text-gray-700">Personalized launch & marketing strategy</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                        <span className="text-white text-xs">✓</span>
                      </div>
                      <span className="text-gray-700">Legal, financing & retail distribution</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                        <span className="text-white text-xs">✓</span>
                      </div>
                      <span className="text-gray-700">24/7 access to expert support</span>
                    </div>
                    
                    <p className="text-xs text-gray-500 mt-6">
                      *Processing, shipping, & storage fees may apply monthly based on sales volume
                    </p>
                    
                    <Button 
                      asChild 
                      className="w-full mt-8 bg-blue-500 hover:bg-blue-600 text-white py-3"
                    >
                      <Link href="/builder">Get Started Today</Link>
                    </Button>
                  </CardContent>
                </Card>

                {/* One-Off Projects */}
                <Card className="bg-gradient-to-br from-gray-50 to-blue-50 border-2 border-gray-200 p-8">
                  <CardHeader className="pb-6">
                    <CardTitle className="text-2xl font-bold text-gray-900 mb-4">
                      One-Off Projects
                    </CardTitle>
                    <div className="flex items-baseline gap-2">
                      <span className="text-4xl font-bold text-gray-900">$0</span>
                      <span className="text-gray-600">upfront</span>
                    </div>
                    <div className="flex items-center gap-2 mt-2">
                      <div className="w-6 h-6 bg-yellow-500 rounded-full flex items-center justify-center">
                        <span className="text-white text-xs font-bold">A</span>
                      </div>
                      <span className="text-gray-600 text-sm">No subscription or set-up fees.</span>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                        <span className="text-white text-xs">✓</span>
                      </div>
                      <span className="text-gray-700">Only pay for products you order.</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                        <span className="text-white text-xs">✓</span>
                      </div>
                      <span className="text-gray-700">Custom merch, gift sets, event kits</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                        <span className="text-white text-xs">✓</span>
                      </div>
                      <span className="text-gray-700">End-to-end production & logistics</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                        <span className="text-white text-xs">✓</span>
                      </div>
                      <span className="text-gray-700">Optional website or plug-in</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                        <span className="text-white text-xs">✓</span>
                      </div>
                      <span className="text-gray-700">24/7 access to expert support</span>
                    </div>
                    
          <Button
            asChild
                      className="w-full mt-8 bg-blue-500 hover:bg-blue-600 text-white py-3"
          >
                      <Link href="/chat">Get Started Today</Link>
          </Button>
                  </CardContent>
                </Card>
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
