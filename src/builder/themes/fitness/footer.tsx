"use client";

import { FitnessFooterSection } from "@/types/builder";

export default function FitnessFooter({
  logo = { text: "FITLIFE" },
  description = "Elevate your fitness journey. Gear up with FITLIFE.",
  socialLinks = [
    { name: "Instagram", href: "#", icon: "instagram" },
    { name: "Twitter", href: "#", icon: "twitter" },
    { name: "Facebook", href: "#", icon: "facebook" },
  ],
  companyLinks = [
    { name: "About", href: "/about" },
    { name: "Contact", href: "/contact" },
  ],
  supportLinks = [
    { name: "FAQ", href: "/faq" },
    { name: "Support", href: "/support" },
  ],
  legalLinks = [
    { name: "Terms", href: "/terms" },
    { name: "Privacy", href: "/privacy" },
  ],
}: FitnessFooterSection) {
  return (
    <footer className="bg-gradient-to-r from-green-700 via-blue-900 to-black text-white py-12 px-6 mt-16">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
        <div className="flex-1">
          <div className="text-2xl font-extrabold uppercase tracking-widest mb-2">
            {logo?.text || "FITLIFE"}
          </div>
          <p className="text-blue-100 max-w-xs mb-4">{description}</p>
          <div className="flex gap-4 mt-2">
            {socialLinks.map((link, i) => (
              <a
                key={i}
                href={link.href || "#"}
                className="hover:text-orange-400 text-2xl transition-colors duration-200"
              >
                <span className={`icon-${link.icon}`}>{link.name[0]}</span>
              </a>
            ))}
          </div>
        </div>
        <div className="flex-1 flex flex-col md:flex-row gap-8 justify-end">
          <div>
            <h4 className="font-bold mb-2 uppercase text-green-300">Company</h4>
            <ul className="space-y-1">
              {companyLinks.map((link, i) => (
                <li key={i}>
                  <a
                    href={link.href || "#"}
                    className="hover:text-orange-400 transition-colors duration-200"
                  >
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-bold mb-2 uppercase text-green-300">Support</h4>
            <ul className="space-y-1">
              {supportLinks.map((link, i) => (
                <li key={i}>
                  <a
                    href={link.href || "#"}
                    className="hover:text-orange-400 transition-colors duration-200"
                  >
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-bold mb-2 uppercase text-green-300">Legal</h4>
            <ul className="space-y-1">
              {legalLinks.map((link, i) => (
                <li key={i}>
                  <a
                    href={link.href || "#"}
                    className="hover:text-orange-400 transition-colors duration-200"
                  >
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      <div className="text-center text-blue-200 text-xs mt-8 opacity-70">
        <div className="flex items-center justify-center gap-4">
          <span>
            &copy; {new Date().getFullYear()} FITLIFE. All rights reserved.
          </span>
          <span>•</span>
          <span className="font-medium">Domestic Sales Only</span>
        </div>
      </div>
    </footer>
  );
}
