"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

// Product categories based on your existing products
const PRODUCT_CATEGORIES = [
  {
    name: "T-Shirts & Tops",
    products: [
      {
        id: "tshirt-classic",
        name: "Classic T-Shirt",
        baseImage: "/base-products/Tshirt-classic-white.png",
      },
      {
        id: "tshirt-crewneck",
        name: "Crewneck T-Shirt",
        baseImage: "/base-products/Tshirt-crewneck-white.png",
      },
      {
        id: "long-sleeve",
        name: "Long Sleeve Top",
        baseImage: "/base-products/top-longsleeve-white.webp",
      },
      {
        id: "tank-ribbed",
        name: "Ribbed Tank Top",
        baseImage: "/base-products/Tanktop-ribbed classic - white.png",
      },
      {
        id: "tank-square",
        name: "Square Scoop Tank",
        baseImage: "/base-products/Tanktop-ribbed squarescoop - white.png",
      },
      {
        id: "strapless-top",
        name: "Strapless Top",
        baseImage: "/base-products/Strapless-top-white.png",
      },
      {
        id: "tube-top",
        name: "Tube Top",
        baseImage: "/base-products/Top-straplesstube-white.png",
      },
    ],
  },
  {
    name: "Sweatshirts & Hoodies",
    products: [
      {
        id: "hoodie-classic",
        name: "Classic Hoodie",
        baseImage: "/base-products/Hoodie-classic-black.png",
      },
      {
        id: "hoodie-zipper",
        name: "Zipper Hoodie",
        baseImage: "/base-products/Hoodie-zipper-white.png",
      },
      {
        id: "sweatshirt-cropped",
        name: "Cropped Sweatshirt",
        baseImage: "/base-products/Sweatshirt-cropped-heathergray.png",
      },
      {
        id: "cardigan",
        name: "Buttoned Cardigan",
        baseImage: "/base-products/Cardigan-buttoned-grey.png",
      },
    ],
  },
  {
    name: "Bottoms",
    products: [
      {
        id: "sweatpants-classic",
        name: "Classic Sweatpants",
        baseImage: "/base-products/Sweatpants-classic-white.png",
      },
      {
        id: "sweatpants-highwaist",
        name: "High Waist Sweatpants",
        baseImage: "/base-products/Sweatpants-highwaist-grey.png",
      },
      {
        id: "shorts-athletic",
        name: "Athletic Shorts",
        baseImage: "/base-products/Shorts-athletic-black.png",
      },
      {
        id: "shorts-mini",
        name: "Mini Shorts",
        baseImage: "/base-products/Shorts-mini-blue.png",
      },
      {
        id: "leggings-highwaist",
        name: "High Waist Leggings",
        baseImage: "/base-products/Leggings-highwaist-black.png",
      },
      {
        id: "leggings-sport",
        name: "Sport Leggings",
        baseImage: "/base-products/Leggings-sport-blue.png",
      },
      {
        id: "skirt-pleated",
        name: "Pleated Skirt",
        baseImage: "/base-products/Skirt-pleatedshort-black.png",
      },
      {
        id: "skirt-athletic",
        name: "Athletic Skirt",
        baseImage: "/base-products/Skirt-athletic-black-shortsunder.png",
      },
    ],
  },
  {
    name: "Dresses & Swimwear",
    products: [
      {
        id: "dress-sleeveless",
        name: "Sleeveless Dress",
        baseImage: "/base-products/Dress-sleeveless-black.png",
      },
      {
        id: "dress-athletic",
        name: "Athletic Dress",
        baseImage: "/base-products/Sleevelessdress-athletic-black.png",
      },
      {
        id: "swimsuit-onepiece",
        name: "One-Piece Swimsuit",
        baseImage: "/base-products/Swimsuit-onepiece-black.png",
      },
      {
        id: "bikini-top",
        name: "Bikini Top",
        baseImage: "/base-products/Bikinitop-with straps-black.png",
      },
      {
        id: "bikini-bottom",
        name: "Bikini Bottom",
        baseImage: "/base-products/Bikinibottom-stringtie-black.png",
      },
    ],
  },
  {
    name: "Accessories",
    products: [
      {
        id: "cap",
        name: "Baseball Cap",
        baseImage: "/base-products/Baseball-cap-men-white.png",
      },
      {
        id: "tote-bag",
        name: "Canvas Tote Bag",
        baseImage: "/base-products/Tote-canvas-natural.png",
      },
      {
        id: "socks-ribbed",
        name: "Ribbed Socks",
        baseImage: "/base-products/Socks-ribbed-white.png",
      },
      {
        id: "socks-ruffle",
        name: "Ruffle Ankle Socks",
        baseImage: "/base-products/Socks-gray-ruffledankle.png",
      },
      {
        id: "headband-wide",
        name: "Wide Headband",
        baseImage: "/base-products/Headband-black-wide.png",
      },
      {
        id: "hairbow",
        name: "Hair Bow",
        baseImage: "/base-products/Hairbow-white-fabric pleated.png",
      },
      {
        id: "scrunchie",
        name: "Satin Scrunchie",
        baseImage: "/base-products/Scrunchie-satin-blush.png",
      },
    ],
  },
];

export default function WhiteLabelSelectionPage() {
  const [selectedProduct, setSelectedProduct] = useState<string | null>(null);
  const router = useRouter();

  const handleProductSelect = (productId: string) => {
    setSelectedProduct(productId);
  };

  const handleContinue = () => {
    if (selectedProduct) {
      router.push(`/design-v2/white-label/editor?product=${selectedProduct}`);
    }
  };

  const handleBack = () => {
    router.push("/design-v2");
  };

  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Header */}
      <div className="bg-white border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <button
            onClick={handleBack}
            className="flex items-center gap-2 text-neutral-600 hover:text-neutral-900"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>
          <h1 className="text-lg font-semibold">Select a Product</h1>
          <Button onClick={handleContinue} disabled={!selectedProduct}>
            Continue
          </Button>
        </div>
      </div>

      {/* Product Grid */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {PRODUCT_CATEGORIES.map((category) => (
          <div key={category.name} className="mb-12">
            <h2 className="text-xl font-semibold mb-6">{category.name}</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {category.products.map((product) => (
                <button
                  key={product.id}
                  onClick={() => handleProductSelect(product.id)}
                  className={`
                    bg-white rounded-lg p-4 border-2 transition-all
                    ${
                      selectedProduct === product.id
                        ? "border-blue-500 shadow-md"
                        : "border-neutral-200 hover:border-neutral-300"
                    }
                  `}
                >
                  <div className="aspect-square mb-3 bg-neutral-50 rounded flex items-center justify-center">
                    <Image
                      src={product.baseImage}
                      alt={product.name}
                      width={200}
                      height={200}
                      className="w-full h-full object-contain"
                      onError={(e) => {
                        // Fallback to placeholder if image doesn't exist
                        (e.target as HTMLImageElement).src =
                          "/api/placeholder/200/200";
                      }}
                    />
                  </div>
                  <p className="font-medium text-sm">{product.name}</p>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
