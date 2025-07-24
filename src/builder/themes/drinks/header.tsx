import React, { useState } from 'react';
import { DrinksHeaderSection } from '@/types/builder';
import { useSecureCart } from "@/hooks/useSecureCart";
import { useParams } from 'next/navigation';
import { Search, User } from 'lucide-react';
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
    { name: "Shop", href: "/shop" },
    { name: "About", href: "/about" },
    { name: "Contact", href: "/contact" }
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
    <header className="bg-white text-black py-4 px-6 lg:px-12 xl:px-16 flex items-center justify-between border-b border-gray-100">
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
          <h1 className="text-xl font-semibold tracking-wide" style={{ fontFamily: 'Georgia, serif' }}>
            {logo.text || title}
          </h1>
        )}
      </div>

      {/* Desktop Navigation - Left Aligned */}
      <nav className="hidden md:flex items-center space-x-8 flex-1 ml-8">
        {navItems.map((item, index) => (
          isPreview ? (
            <Link
              key={index}
              href={item.href}
              className="text-black hover:text-gray-600 transition-colors duration-200 font-medium text-base"
              style={{ fontFamily: 'Georgia, serif' }}
            >
              {item.name}
            </Link>
          ) : (
            <span
              key={index}
              className="text-black hover:text-gray-600 transition-colors duration-200 font-medium text-base cursor-default"
              style={{ fontFamily: 'Georgia, serif' }}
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
            className="p-2 hover:bg-gray-100 rounded transition-colors duration-200"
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
            <Search className="h-5 w-5 text-black" />
          </button>
        )}
        
        {showAccount && (
          <button 
            className="p-2 hover:bg-gray-100 rounded transition-colors duration-200"
            onClick={() => {
              if (!isPreview) {
                window.location.href = '/account';
              }
            }}
          >
            <User className="h-5 w-5 text-black" />
          </button>
        )}
        
        {showCart && (
          <button 
            className="relative p-2 hover:bg-gray-100 rounded transition-colors duration-200"
            onClick={() => {
              if (!isPreview) {
                openCart();
              }
            }}
          >
            {/* Coffee Jar Icon - Simple SVG representation */}
            <svg className="h-6 w-6 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 4h8a2 2 0 012 2v12a4 4 0 01-4 4H10a4 4 0 01-4-4V6a2 2 0 012-2z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 8h8" />
              <circle cx="12" cy="14" r="2" fill="currentColor" />
            </svg>
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-black text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </button>
        )}
      </div>

      {/* Mobile Menu Button */}
      <button 
        className="md:hidden p-2 hover:bg-gray-100 rounded transition-colors duration-200"
        onClick={() => setIsMenuOpen(!isMenuOpen)}
      >
        <div className="w-6 h-6 flex flex-col justify-center items-center">
          <div className={`w-5 h-0.5 bg-black mb-1 transition-transform duration-200 ${isMenuOpen ? 'rotate-45 translate-y-1.5' : ''}`}></div>
          <div className={`w-5 h-0.5 bg-black mb-1 transition-opacity duration-200 ${isMenuOpen ? 'opacity-0' : ''}`}></div>
          <div className={`w-5 h-0.5 bg-black transition-transform duration-200 ${isMenuOpen ? '-rotate-45 -translate-y-1.5' : ''}`}></div>
        </div>
      </button>
      
      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="absolute top-full left-0 right-0 bg-white border-t border-gray-200 md:hidden shadow-lg">
          <nav className="flex flex-col p-4 space-y-4">
            {navItems.map((item, index) => (
              isPreview ? (
                <Link
                  key={index}
                  href={item.href}
                  className="text-black hover:text-gray-600 transition-colors duration-200 font-medium text-base"
                  style={{ fontFamily: 'Georgia, serif' }}
                  onClick={() => setIsMenuOpen(false)}
                >
                  {item.name}
                </Link>
              ) : (
                <span
                  key={index}
                  className="text-black hover:text-gray-600 transition-colors duration-200 font-medium text-base cursor-default"
                  style={{ fontFamily: 'Georgia, serif' }}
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