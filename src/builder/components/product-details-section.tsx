"use client";

import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Share2, ChevronDown, ChevronUp } from "lucide-react";
import { ShoppingCart } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { toast } from "sonner";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { ProductDetailsSection } from "@/types/builder";
import type { Product } from "@/lib/api";
import { useSecureCart } from "@/hooks/useSecureCart";

// Extended inventory type to include variants for multi-variant products
interface ProductInventory {
  trackQuantity: boolean;
  quantity?: number;
  lowStockAlert?: number;
  variants?: Record<string, number>;
}
// import { getVariantByDimensions } from "@/lib/utils";

type DisplayProduct = Product & {
  id?: string;
  name?: string;
  priceInCents?: number;
  images?: Array<{ src: string; alt?: string; caption?: string }>;
};

// type Variant = NonNullable<DisplayProduct["variants"]>[number] & {
//   id?: string;
//   option?: string;
//   dimensions?: Record<string, string>;
// };

// Add a specific Specification type to remove remaining `any` usages
// representing a single product specification object.
// A DisplayProduct's specifications array item already contains `_key`, `name`, and `value`.
// This helper type makes those shape details explicit for downstream typing.
type Specification = NonNullable<DisplayProduct["specifications"]>[number];

interface ProductDetailsSectionProps extends ProductDetailsSection {
  isPreview?: boolean;
  primaryColor?: string;
  secondaryColor?: string;
  currentProduct?: DisplayProduct;
  site?: { subdomain: string };
}

export function ProductDetailsSectionComponent({
  showQuantitySelector = true,
  // showWishlistButton = true,
  showAddToCartButton = true,
  showVariantSelector = true,
  showDescription = true,
  showSpecifications = true,
  showBreadcrumbs = true,
  backgroundColor,
  textColor,
  primaryColor,
  // secondaryColor,
  currentProduct,
  site,
  isPreview = false,
}: ProductDetailsSectionProps) {
  // Use secure cart for adding items with site information
  const { addToCart: secureAddToCart } = useSecureCart(
    undefined, // site doesn't have _id property, use siteId from context if available
    site?.subdomain
  );
  // const [selectedVariant, setSelectedVariant] = useState<Variant | null>(
  //   // Don't auto-select the first variant - let user choose
  //   null
  // );
  const [selectedDimensions, setSelectedDimensions] = useState<
    Record<string, string>
  >({});
  const [quantity, setQuantity] = useState(1);
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [descOpen, setDescOpen] = useState(false);
  const [lastAddTime, setLastAddTime] = useState(0);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0); // Track selected image

  const selectedColor = selectedDimensions["Color"];

  // Switch image when color changes
  useEffect(() => {
    // Only run if there are images and a Color dimension is selected
    if (!currentProduct?.images || currentProduct.images.length === 0) return;
    if (!selectedColor) return;
    // Find the first image whose alt matches the color (case-insensitive)
    const matchIndex = currentProduct.images.findIndex(
      (img) => img.alt && img.alt.toLowerCase() === selectedColor.toLowerCase()
    );
    if (matchIndex !== -1) {
      setSelectedImageIndex(matchIndex);
    }
    // If no match, do not change the image (keep current selection)
  }, [selectedColor, currentProduct?.images]);

  // Dots animation state
  // Remove: const [dots, setDots] = useState("");
  // Remove: const [showConfetti, setShowConfetti] = useState(false);

  // Initialize dimensions when product loads
  useEffect(() => {
    const initialDimensions: Record<string, string> = {};

    const dimensions = currentProduct?.variantDimensions;
    if (dimensions && dimensions.length > 0) {
      dimensions.forEach((dimension) => {
        if (dimension.options.length > 0) {
          initialDimensions[dimension.name] = dimension.options[0];
        }
      });
      setSelectedDimensions(initialDimensions);
    }
  }, [currentProduct?.variantDimensions]);

  // Cycle dots when adding to cart
  // Remove: useEffect(() => {
  // Remove:   let interval: NodeJS.Timeout | undefined;
  // Remove:   if (isAddingToCart) {
  // Remove:     let count = 0;
  // Remove:     interval = setInterval(() => {
  // Remove:       count = (count + 1) % 4;
  // Remove:       setDots(".".repeat(count));
  // Remove:     }, 300);
  // Remove:   } else {
  // Remove:     setDots("");
  // Remove:   }
  // Remove:   return () => {
  // Remove:     if (interval) clearInterval(interval);
  // Remove:   };
  // Remove: }, [isAddingToCart]);

  // Helper to get available inventory for current selection
  const getAvailableInventory = () => {
    if (
      !currentProduct?.inventory ||
      currentProduct.inventory.trackQuantity === false
    ) {
      return 9999; // Effectively unlimited
    }
    if (
      currentProduct.hasVariants &&
      (currentProduct.inventory as ProductInventory).variants &&
      selectedDimensions
    ) {
      const variantKey = Object.values(selectedDimensions).join("-");
      return (
        (currentProduct.inventory as ProductInventory).variants![variantKey] ??
        0
      );
    }
    return currentProduct.inventory.quantity ?? 0;
  };

  const availableInventory = getAvailableInventory();

  if (!currentProduct) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <p className="text-gray-500">No product data available</p>
      </div>
    );
  }

  const formatPrice = (priceInCents: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(priceInCents / 100);
  };

  const getCurrentPrice = () => {
    // if (selectedVariant && selectedVariant.price) {
    //   return selectedVariant.price; // Already in cents
    // }
    return currentProduct?.basePrice || 0; // Already in cents
  };

  // Handle dimension selection for multi-variant products
  // const handleDimensionChange = (dimensionName: string, value: string) => {
  //   const newDimensions = {
  //     ...selectedDimensions,
  //     [dimensionName]: value,
  //   };
  //   setSelectedDimensions(newDimensions);

  //   // Find the variant that matches the selected dimensions
  //   if (currentProduct.variants && currentProduct.variants.length > 0) {
  //     const matchingVariant = currentProduct.variants.find((variant) => {
  //       return Object.keys(newDimensions).every(
  //         (key) => variant.dimensions?.[key] === newDimensions[key]
  //       );
  //     });
  //     // setSelectedVariant(matchingVariant || null);
  //   }
  // };

  // Update addToCart to require all dimensions selected, and create a virtual variant for display
  const addToCart = async () => {
    if (isPreview) return;

    // Rate limiting: 2 seconds between add-to-cart actions
    const now = Date.now();
    if (now - lastAddTime < 2000) {
      toast.error("Please wait a moment before adding again.");
      return;
    }
    setLastAddTime(now);

    // Require selection for every dimension if product has variants
    if (
      currentProduct?.hasVariants &&
      currentProduct?.variantDimensions &&
      currentProduct.variantDimensions.length > 0
    ) {
      const allSelected = currentProduct.variantDimensions.every(
        (d) => selectedDimensions[d.name]
      );
      if (!allSelected) {
        toast.error("Please select all options before adding to cart");
        return;
      }
    }

    // Prevent adding more than available inventory
    if (quantity > availableInventory) {
      toast.error(`Only ${availableInventory} left in stock!`);
      return;
    }

    setIsAddingToCart(true);

    try {
      // Get current price
      const effectivePrice = getCurrentPrice();
      // For the new system, pass selectedDimensions as selectedOptions object
      const dimensionText = Object.entries(selectedDimensions)
        .map(([v]) => v)
        .join(" - ");

      // Use the new multi-variant system with selectedOptions
      const addResult = secureAddToCart(
        currentProduct.id,
        selectedDimensions,
        undefined,
        quantity
      );

      if (addResult) {
        const message = `Added ${quantity} ${currentProduct.title}${
          dimensionText ? ` (${dimensionText})` : ""
        } to cart!`;
        toast.success(message, {
          description: `Total: ${formatPrice(effectivePrice * quantity)}`,
          duration: 3000,
        });
      }
    } catch (error) {
      console.error("Error adding to cart:", error);
      toast.error("Something went wrong", {
        description: "Please try again",
      });
    } finally {
      setTimeout(() => {
        setIsAddingToCart(false);
      }, 2000);
    }
  };

  const handleShare = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      toast.success("Product link copied!");
    }
  };

  return (
    <div
      className="py-16"
      style={{
        backgroundColor: backgroundColor || "transparent",
        color: textColor || "inherit",
      }}
    >
      {/* Breadcrumbs */}
      {showBreadcrumbs && site && (
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
          <div className="flex items-center space-x-2 text-sm">
            <Link href="/" className="text-gray-500">
              Home
            </Link>
            <span className="text-gray-300">/</span>
            <Link href="/products" className="text-gray-500">
              Products
            </Link>
            <span className="text-gray-300">/</span>
            <span className="text-gray-900">{currentProduct.title}</span>
          </div>
        </nav>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row gap-12 items-start">
          {/* Product Images (Left) */}
          <div className="w-full lg:w-1/2 flex flex-col items-center">
            <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden w-72 h-72 lg:w-full lg:h-[32rem] flex items-center justify-center">
              {currentProduct.images && currentProduct.images.length > 0 ? (
                <Image
                  src={
                    currentProduct.images[selectedImageIndex]?.src ||
                    "/api/placeholder/600/600"
                  }
                  alt={
                    currentProduct.images[selectedImageIndex]?.alt ||
                    currentProduct.title
                  }
                  width={800}
                  height={800}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="flex items-center justify-center h-full">
                  <span className="text-6xl text-gray-400">📦</span>
                </div>
              )}
            </div>
            {/* Additional Images */}
            {currentProduct.images && currentProduct.images.length > 1 && (
              <div className="flex gap-2 justify-center mt-4">
                {currentProduct.images.map((image, index: number) => (
                  <div
                    key={index}
                    className={`aspect-square bg-gray-100 rounded-lg overflow-hidden cursor-pointer w-16 h-16 border transition-all duration-150 ${
                      selectedImageIndex === index
                        ? "border-black ring-2 ring-black"
                        : "border-gray-200"
                    }`}
                    onClick={() => setSelectedImageIndex(index)}
                  >
                    <Image
                      src={image.src || "/api/placeholder/150/150"}
                      alt={image.alt || `${currentProduct.title} ${index + 1}`}
                      width={150}
                      height={150}
                      className="w-full h-full object-cover transition-transform"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Product Info (Right) */}
          <div className="w-full lg:w-1/2 space-y-6">
            <div className="flex flex-col items-center gap-2">
              <span className="inline-block bg-gray-100 text-xs text-gray-700 font-semibold rounded px-2 py-1 mb-2 uppercase tracking-wider">
                NEW
              </span>
              <h1 className="text-2xl font-bold text-center mb-1">
                {currentProduct.title}
              </h1>
              <div className="text-gray-500 text-base mb-1">
                {currentProduct.category
                  ? currentProduct.category.charAt(0).toUpperCase() +
                    currentProduct.category.slice(1).replace(/-/g, " ")
                  : "Product"}
              </div>
              <div className="text-xl font-semibold mb-2">
                {formatPrice(getCurrentPrice())}
              </div>
              <div className="flex gap-3 mb-2">
                {/* <button className="rounded-full bg-gray-100 p-3 shadow-sm hover:bg-gray-200 transition">
                  <Heart className="w-5 h-5 text-gray-700" />
                </button> */}
                <button
                  className="rounded-full bg-gray-100 p-3 shadow-sm hover:cursor-pointer"
                  onClick={handleShare}
                  type="button"
                >
                  <Share2 className="w-5 h-5 text-gray-700" />
                </button>
              </div>
            </div>

            {/* Multi-Variant Selector */}
            {showVariantSelector &&
              currentProduct.hasVariants &&
              currentProduct.variants &&
              currentProduct.variants.length > 0 && (
                <div className="w-full space-y-4">
                  {/* Multi-Dimension Selector */}
                  {currentProduct.variantDimensions &&
                  currentProduct.variantDimensions.length > 0
                    ? currentProduct.variantDimensions.map((dimension) => (
                        <div key={dimension.name} className="space-y-2">
                          <div className="flex justify-center">
                            <label className="text-sm font-medium text-gray-700 text-center">
                              Select {dimension.name}
                            </label>
                          </div>
                          <div className="flex gap-2 flex-wrap justify-center">
                            {dimension.options.map((option) => {
                              // Enable if there is a variant with this dimension value
                              const isAvailable = currentProduct.variants?.some(
                                (variant) =>
                                  variant.dimensions?.[dimension.name] ===
                                  option
                              );
                              const isSelected =
                                selectedDimensions[dimension.name] === option;
                              return (
                                <button
                                  key={option}
                                  onClick={() =>
                                    setSelectedDimensions((prev) => ({
                                      ...prev,
                                      [dimension.name]: option,
                                    }))
                                  }
                                  disabled={isPreview || !isAvailable}
                                  className={`px-4 py-2 rounded-full border text-sm font-medium transition-colors ${
                                    isSelected
                                      ? "border-black bg-black text-white"
                                      : isAvailable
                                      ? "border-gray-300 bg-white text-gray-700 hover:border-gray-400"
                                      : "border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed"
                                  }`}
                                >
                                  {option}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ))
                    : null}
                  {/* Selected Variant Display */}
                  {/* {Object.keys(selectedDimensions).length ===
                    (currentProduct.variantDimensions?.length || 0) && (
                    <div className="text-center">
                      <div className="inline-block bg-gray-100 text-sm text-gray-700 px-3 py-1 rounded-full">
                        Selected:{" "}
                        {Object.entries(selectedDimensions)
                          .map(([v]) => `${v}`)
                          .join(" - ")}
                      </div>
                    </div>
                  )} */}
                </div>
              )}

            {/* Quantity */}
            {showQuantitySelector && (
              <div className="w-full flex flex-col items-center">
                <label className="block text-sm font-medium text-gray-700 mb-2 text-center">
                  Quantity
                </label>
                <div className="flex items-center gap-3 justify-center">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={isPreview}
                    className="w-10 h-10 border border-gray-300 rounded-lg flex items-center justify-center hover:cursor-pointer disabled:opacity-50"
                  >
                    -
                  </button>
                  <span className="w-10 text-center text-base font-medium">
                    {quantity}
                  </span>
                  <button
                    onClick={() => {
                      if (quantity < availableInventory) {
                        setQuantity(quantity + 1);
                      } else {
                        toast.error(
                          `Only ${availableInventory} left in stock!`
                        );
                      }
                    }}
                    disabled={isPreview || quantity >= availableInventory}
                    className="w-10 h-10 border border-gray-300 rounded-lg flex items-center justify-center hover:cursor-pointer disabled:opacity-50"
                  >
                    +
                  </button>
                </div>
                {/* Inventory display logic */}
                {availableInventory <= 20 && availableInventory !== 9999 && (
                  <div
                    className={`text-xs mt-1 ${
                      availableInventory <= 5
                        ? "font-bold text-red-600"
                        : "text-gray-500"
                    }`}
                  >
                    {availableInventory} in stock
                  </div>
                )}
                {quantity > availableInventory && (
                  <div className="text-xs text-red-500 mt-1">
                    Only {availableInventory} left in stock!
                  </div>
                )}
              </div>
            )}

            {/* Actions */}
            <div className="w-full">
              {showAddToCartButton && (
                <Button
                  onClick={addToCart}
                  disabled={
                    isPreview ||
                    isAddingToCart ||
                    (currentProduct.hasVariants &&
                      currentProduct.variantDimensions &&
                      currentProduct.variantDimensions.length > 0 &&
                      Object.keys(selectedDimensions).length !==
                        currentProduct.variantDimensions.length)
                  }
                  className={`w-full h-14 text-lg rounded-full font-bold tracking-wide shadow-lg ${
                    isAddingToCart ? "bg-gray-400 cursor-not-allowed" : ""
                  }`}
                  style={{
                    backgroundColor: !isAddingToCart
                      ? primaryColor || "#111"
                      : undefined,
                  }}
                >
                  <ShoppingCart className="w-5 h-5 mr-2" />
                  {isAddingToCart
                    ? "Adding..."
                    : `Add to Cart - ${formatPrice(
                        getCurrentPrice() * quantity
                      )}`}
                </Button>
              )}
            </div>

            {/* Collapsible Product Description */}
            {showDescription && currentProduct.description && (
              <div className="w-full">
                <button
                  className="flex items-center justify-between w-full py-3 px-0 border-b border-gray-200 text-left group hover:cursor-pointer"
                  onClick={() => setDescOpen((open) => !open)}
                  type="button"
                >
                  <span className="text-base font-semibold text-gray-900">
                    Description
                  </span>
                  {descOpen ? (
                    <ChevronUp className="w-5 h-5 text-gray-500 transition-transform group-hover:rotate-180" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-gray-500 transition-transform" />
                  )}
                </button>
                {descOpen && (
                  <div className="prose prose-sm max-w-none text-gray-600 mt-2 animate-fade-in">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {currentProduct.description}
                    </ReactMarkdown>
                  </div>
                )}
              </div>
            )}

            {/* Specifications */}
            {showSpecifications &&
              currentProduct.specifications &&
              currentProduct.specifications.length > 0 && (
                <div className="w-full">
                  <h3 className="text-base font-semibold mb-3">
                    Specifications
                  </h3>
                  <div className="space-y-2">
                    {currentProduct.specifications.map(
                      (spec: Specification) => (
                        <div
                          key={spec._key}
                          className="flex justify-between py-2 border-b border-gray-100"
                        >
                          <span className="font-medium">{spec.name}</span>
                          <span className="text-gray-600">{spec.value}</span>
                        </div>
                      )
                    )}
                  </div>
                </div>
              )}
          </div>
        </div>
      </div>
    </div>
  );
}
