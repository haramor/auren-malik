import React, { useState } from 'react';
import { DrinksHeaderSection } from '@/types/builder';
import { useSecureCart } from "@/hooks/useSecureCart";
import { useParams } from 'next/navigation';
import { ShoppingCart, Search, User } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

export default function DrinksHeader({
  title = "COMPANY",
  logo = { text: "COMPANY" },
  navigation,
  showCart = true,
  showAccount = true,
  showSearch = true,
  isPreview = false,
}: DrinksHeaderSection & { isPreview?: boolean }) {
  // Use default navigation if none provided or empty
  const navItems = navigation && navigation.length > 0 ? navigation : [
    { name: "SHOP", href: "/shop" },
    { name: "ABOUT", href: "/about" },
    { name: "CONTACT", href: "/contact" }
  ];
  
  // Debug logging
  console.log('DrinksHeader received navigation:', navigation);
  console.log('DrinksHeader using navItems:', navItems);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const params = useParams();
  const subdomain = params?.subdomain as string;
  const { cartCount, openCart } = useSecureCart(
    undefined,
    subdomain
  );

  return (
    <header className="bg-blue-900 text-white py-4 px-6 flex items-center justify-between">
      {/* Logo */}
      <div className="flex items-center">
        {logo.image ? (
          <Image 
            src={logo.image} 
            alt="Logo" 
            width={120}
            height={40}
            className="h-10 w-auto"
          />
        ) : (
          <h1 className="text-2xl font-bold tracking-wider">
            {logo.text || title}
          </h1>
        )}
      </div>

      {/* Desktop Navigation */}
      <nav className="hidden md:flex items-center space-x-8">
        {navItems.map((item, index) => (
          isPreview ? (
            <Link
              key={index}
              href={item.href}
              className="text-white hover:text-yellow-300 transition-colors duration-200 font-medium tracking-wide text-sm uppercase"
            >
              {item.name}
            </Link>
          ) : (
            <span
              key={index}
              className="text-white hover:text-yellow-300 transition-colors duration-200 font-medium tracking-wide text-sm uppercase cursor-default"
            >
              {item.name}
            </span>
          )
        ))}
      </nav>

      {/* Action Items */}
      <div className="flex items-center space-x-4">
        {showSearch && (
          <button 
            className="p-2 hover:bg-white/10 rounded-full transition-colors duration-200"
            onClick={() => {
              // Simple search functionality - could be enhanced with a search modal
              if (!isPreview) {
                const searchTerm = prompt('Search for products:');
                if (searchTerm) {
                  window.location.href = `/search?q=${encodeURIComponent(searchTerm)}`;
                }
              }
            }}
          >
            <Search className="h-5 w-5" />
          </button>
        )}
        
        {showAccount && (
          <button 
            className="p-2 hover:bg-white/10 rounded-full transition-colors duration-200"
            onClick={() => {
              if (!isPreview) {
                window.location.href = '/account';
              }
            }}
          >
            <User className="h-5 w-5" />
          </button>
        )}
        
        {showCart && (
          <button 
            className="relative p-2 hover:bg-white/10 rounded-full transition-colors duration-200"
            onClick={() => {
              if (!isPreview) {
                openCart();
              }
            }}
          >
            <ShoppingCart className="h-5 w-5" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-yellow-400 text-blue-900 text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </button>
        )}
      </div>

      {/* Mobile Menu Button */}
      <button 
        className="md:hidden p-2 hover:bg-white/10 rounded-full transition-colors duration-200"
        onClick={() => setIsMenuOpen(!isMenuOpen)}
      >
        <div className="w-6 h-6 flex flex-col justify-center items-center">
          <div className={`w-5 h-0.5 bg-white mb-1 transition-transform duration-200 ${isMenuOpen ? 'rotate-45 translate-y-1.5' : ''}`}></div>
          <div className={`w-5 h-0.5 bg-white mb-1 transition-opacity duration-200 ${isMenuOpen ? 'opacity-0' : ''}`}></div>
          <div className={`w-5 h-0.5 bg-white transition-transform duration-200 ${isMenuOpen ? '-rotate-45 -translate-y-1.5' : ''}`}></div>
        </div>
      </button>
      
      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="absolute top-full left-0 right-0 bg-blue-900 border-t border-white/10 md:hidden">
          <nav className="flex flex-col p-4 space-y-4">
            {navItems.map((item, index) => (
              isPreview ? (
                <Link
                  key={index}
                  href={item.href}
                  className="text-white hover:text-yellow-300 transition-colors duration-200 font-medium tracking-wide text-sm uppercase"
                  onClick={() => setIsMenuOpen(false)}
                >
                  {item.name}
                </Link>
              ) : (
                <span
                  key={index}
                  className="text-white hover:text-yellow-300 transition-colors duration-200 font-medium tracking-wide text-sm uppercase cursor-default"
                >
                  {item.name}
                </span>
              )
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}