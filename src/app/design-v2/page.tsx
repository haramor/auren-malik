"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Package, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function DesignV2Page() {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleWhiteLabel = () => {
    setIsLoading(true);
    router.push("/design-v2/white-label");
  };

  const handleCustom = () => {
    setIsLoading(true);
    router.push("/design-v2/custom");
  };

  return (
    <div className="min-h-screen bg-neutral-50 flex items-center justify-center p-8">
      <div className="max-w-4xl w-full">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-neutral-900 mb-4">
            Ready to start your brand?
          </h1>
          <p className="text-lg text-neutral-600">
            Choose how you'd like to create your products
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* White Label Option */}
          <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-8 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-center w-16 h-16 bg-blue-100 rounded-lg mb-6">
              <Package className="w-8 h-8 text-blue-600" />
            </div>
            <h2 className="text-2xl font-semibold mb-3">White Label Products</h2>
            <p className="text-neutral-600 mb-6">
              Choose from our selection of quality blank products and add your own designs, logos, and text.
            </p>
            <ul className="space-y-2 mb-6 text-sm text-neutral-600">
              <li className="flex items-start">
                <span className="text-green-500 mr-2">✓</span>
                No minimum order quantities
              </li>
              <li className="flex items-start">
                <span className="text-green-500 mr-2">✓</span>
                Fast turnaround times
              </li>
              <li className="flex items-start">
                <span className="text-green-500 mr-2">✓</span>
                Professional printing & embroidery
              </li>
            </ul>
            <Button 
              onClick={handleWhiteLabel} 
              disabled={isLoading}
              className="w-full"
            >
              Start Designing
            </Button>
          </div>

          {/* Custom Option */}
          <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-8 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-center w-16 h-16 bg-purple-100 rounded-lg mb-6">
              <Sparkles className="w-8 h-8 text-purple-600" />
            </div>
            <h2 className="text-2xl font-semibold mb-3">Something Custom</h2>
            <p className="text-neutral-600 mb-6">
              Create completely custom products from scratch - traditional attire, furniture, accessories, and more.
            </p>
            <ul className="space-y-2 mb-6 text-sm text-neutral-600">
              <li className="flex items-start">
                <span className="text-green-500 mr-2">✓</span>
                Fully customizable designs
              </li>
              <li className="flex items-start">
                <span className="text-green-500 mr-2">✓</span>
                Unique, one-of-a-kind products
              </li>
              <li className="flex items-start">
                <span className="text-yellow-500 mr-2">⚡</span>
                Requires upfront cost discussion
              </li>
            </ul>
            <Button 
              onClick={handleCustom} 
              disabled={isLoading}
              variant="outline"
              className="w-full"
            >
              Explore Custom Options
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}