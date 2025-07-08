"use client";

import { FitnessEcommerceHeroSection } from "@/types/builder";
import Image from "next/image";

export default function FitnessEcommerceHero({
  title = "Unleash Your Potential",
  subtitle = "Gear for Every Athlete",
  description = "Shop the latest in fitness apparel and equipment. Built for performance, designed for you.",
  badge = { text: "NEW" },
  primaryButton = { text: "Shop Fitness Gear", href: "/products" },
  secondaryButton = { text: "Explore Programs", href: "/programs" },
  heroImage = { src: "/fitness-hero.png", alt: "Fitness Hero" },
  backgroundColor = "bg-gradient-to-br from-green-400 via-blue-500 to-orange-400",
  textColor = "text-white",
  // layout = "split",
  showGlowEffects = true,
  // isPreview = false,
  // primaryColor,
  // secondaryColor,
  className = "",
}: FitnessEcommerceHeroSection) {
  return (
    <section
      className={`relative py-20 px-6 ${backgroundColor} ${textColor} ${className}`}
    >
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center gap-12">
        <div className="flex-1 space-y-6">
          {badge?.text && (
            <span className="inline-block bg-orange-400 text-white px-4 py-1 rounded-full text-xs font-bold uppercase tracking-widest mb-2">
              {badge.text}
            </span>
          )}
          <h1 className="text-5xl md:text-6xl font-extrabold uppercase tracking-tight mb-4 drop-shadow-lg">
            {title}
          </h1>
          <h2 className="text-2xl md:text-3xl font-semibold mb-4 opacity-90">
            {subtitle}
          </h2>
          <p className="text-lg mb-6 opacity-80 max-w-xl">{description}</p>
          <div className="flex gap-4">
            <a
              href={primaryButton?.href || "#"}
              className="bg-green-500 hover:bg-green-600 text-white px-8 py-3 rounded-full font-bold text-lg shadow-lg transition"
            >
              {primaryButton?.text || "Shop Now"}
            </a>
            <a
              href={secondaryButton?.href || "#"}
              className="bg-white text-green-600 hover:bg-orange-400 hover:text-white px-8 py-3 rounded-full font-bold text-lg shadow-lg border border-green-500 transition"
            >
              {secondaryButton?.text || "Learn More"}
            </a>
          </div>
        </div>
        <div className="flex-1 flex justify-center items-center">
          <Image
            src={heroImage?.src || "/fitness-hero.png"}
            alt={heroImage?.alt || title}
            width={512}
            height={768}
            className="w-full max-w-md rounded-3xl shadow-2xl border-4 border-white/20"
            priority
          />
        </div>
      </div>
      {showGlowEffects && (
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-20 -left-20 w-96 h-96 bg-green-400 opacity-30 rounded-full blur-3xl" />
          <div className="absolute -bottom-20 -right-20 w-96 h-96 bg-orange-400 opacity-30 rounded-full blur-3xl" />
        </div>
      )}
    </section>
  );
}
