"use client";

import { FitnessHeaderSection } from "@/types/builder";

export default function FitnessHeader({
  title = "FITLIFE",
  logo = { text: "FITLIFE" },
  navigation = [
    { name: "Shop", href: "/products" },
    { name: "Programs", href: "/programs" },
    { name: "About", href: "/about" },
    { name: "Contact", href: "/contact" },
  ],
  showCart = true,
  showAccount = true,
  showSearch = true,
}: FitnessHeaderSection) {
  return (
    <header className="bg-gradient-to-r from-green-500 via-blue-500 to-green-400 text-white py-6 px-8 flex items-center justify-between shadow-lg">
      <div className="text-2xl font-extrabold tracking-widest uppercase">
        {logo?.text || title}
      </div>
      <nav className="flex gap-8 text-lg font-semibold uppercase">
        {navigation.map((link, i) => (
          <a
            key={i}
            href={link.href}
            className="hover:text-orange-400 transition-colors duration-200"
          >
            {link.name}
          </a>
        ))}
      </nav>
      <div className="flex gap-4 items-center">
        {showSearch && <span className="material-icons text-2xl">search</span>}
        {showAccount && <span className="material-icons text-2xl">person</span>}
        {showCart && (
          <span className="material-icons text-2xl">shopping_cart</span>
        )}
      </div>
    </header>
  );
}
