"use client";

import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ShoppingCart } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { toast } from "sonner";
import { ProductDetailsSection } from "@/types/builder";
import { useSecureCart } from "@/hooks/useSecureCart";

interface ProductDetailsSectionProps extends ProductDetailsSection {
  isPreview?: boolean;
  primaryColor?: string;
  secondaryColor?: string;
  currentProduct?: any;
  site?: { subdomain: string };
}

export function ProductDetailsSectionComponent({
  layout = "side-by-side",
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
  const [selectedVariant, setSelectedVariant] = useState<any>(
    // Don't auto-select the first variant - let user choose
    null
  );
  const [quantity, setQuantity] = useState(1);
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [buttonAnimation, setButtonAnimation] = useState(false);

  // Dots animation state
  const [dots, setDots] = useState("");

  // Confetti flag
  const [showConfetti, setShowConfetti] = useState(false);

  // Cycle dots when adding to cart
  useEffect(() => {
    let interval: NodeJS.Timeout | undefined;

    if (isAddingToCart) {
      let count = 0;
      interval = setInterval(() => {
        count = (count + 1) % 4;
        setDots(".".repeat(count));
      }, 300);
    } else {
      setDots("");
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isAddingToCart]);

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
    if (selectedVariant && selectedVariant.price) {
      return selectedVariant.price; // Already in cents
    }
    return currentProduct?.basePrice || 0; // Already in cents
  };

  const addToCart = async () => {
    if (isPreview) return;

    // Require variant selection if product has variants
    if (
      currentProduct?.hasVariants &&
      currentProduct?.variants &&
      currentProduct.variants.length > 0 &&
      !selectedVariant
    ) {
      toast.error("Please select an option before adding to cart");
      return;
    }

    setIsAddingToCart(true);
    setButtonAnimation(true);

    try {
      // Get current price
      const effectivePrice = getCurrentPrice();

      // Use secure cart - only store product ID, variant ID, and quantity
      const variantId =
        selectedVariant?.id ||
        selectedVariant?._key ||
        selectedVariant?.name ||
        undefined;

      // Add to secure cart
      secureAddToCart(currentProduct._id, variantId, quantity);

      // Show success toast
      const variantText = selectedVariant?.name || selectedVariant?.option;
      const message = `Added ${quantity} ${currentProduct.title}${
        variantText ? ` (${variantText})` : ""
      } to cart!`;

      toast.success(message, {
        description: `Total: ${formatPrice(effectivePrice * quantity)}`,
        duration: 3000,
      });
    } catch (error) {
      console.error("Error adding to cart:", error);
      toast.error("Something went wrong", {
        description: "Please try again",
      });
    } finally {
      const cooldown = 1000; // 1-second cooldown (as updated by user)

      // After cooldown, re-enable button and show confetti
      setTimeout(() => {
        setIsAddingToCart(false);

        setShowConfetti(true);
        setTimeout(() => setShowConfetti(false), 1000);
      }, cooldown);

      // Reset initial click animation quickly
      setTimeout(() => {
        setButtonAnimation(false);
      }, 200);
    }
  };

  const gridClass =
    layout === "side-by-side"
      ? "grid grid-cols-1 lg:grid-cols-2 gap-12"
      : layout === "stacked"
      ? "space-y-8"
      : "grid grid-cols-1 gap-8";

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
            <Link href="/" className="text-gray-500 hover:text-gray-700">
              Home
            </Link>
            <span className="text-gray-300">/</span>
            <Link
              href="/products"
              className="text-gray-500 hover:text-gray-700"
            >
              Products
            </Link>
            <span className="text-gray-300">/</span>
            <span className="text-gray-900">{currentProduct.title}</span>
          </div>
        </nav>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className={gridClass}>
          {/* Product Images */}
          <div className="space-y-4">
            <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden">
              {currentProduct.images && currentProduct.images.length > 0 ? (
                <Image
                  src={
                    currentProduct.images[0].src || "/api/placeholder/600/600"
                  }
                  alt={currentProduct.images[0].alt || currentProduct.title}
                  width={600}
                  height={600}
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
              <div className="grid grid-cols-4 gap-4">
                {currentProduct.images
                  .slice(1, 5)
                  .map((image: any, index: number) => (
                    <div
                      key={index}
                      className="aspect-square bg-gray-100 rounded-lg overflow-hidden cursor-pointer"
                    >
                      <Image
                        src={image.src || "/api/placeholder/150/150"}
                        alt={
                          image.alt || `${currentProduct.title} ${index + 2}`
                        }
                        width={150}
                        height={150}
                        className="w-full h-full object-cover hover:scale-105 transition-transform"
                      />
                    </div>
                  ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl font-bold mb-2">
                {currentProduct.title}
              </h1>

              {currentProduct.category && (
                <Badge variant="secondary" className="mb-4">
                  {currentProduct.category}
                </Badge>
              )}

              <div className="flex items-center gap-4 mb-4">
                <span className="text-3xl font-bold">
                  {formatPrice(getCurrentPrice())}
                </span>
                {currentProduct.basePrice &&
                  selectedVariant?.price &&
                  selectedVariant.price !== currentProduct.basePrice && (
                    <span className="text-lg text-gray-500 line-through">
                      {formatPrice(currentProduct.basePrice)}
                    </span>
                  )}
              </div>
            </div>

            {/* Variants */}
            {showVariantSelector &&
              currentProduct.hasVariants &&
              currentProduct.variants &&
              currentProduct.variants.length > 0 && (
                <div>
                  <h3 className="text-lg font-medium mb-3">
                    {currentProduct.variantName || "Options"}
                    {/* {!selectedVariant && (
                      <span className="text-red-500 ml-1">*</span>
                    )} */}
                  </h3>
                  <div className="grid grid-cols-3 gap-3">
                    {currentProduct.variants.map(
                      (variant: any, index: number) => {
                        // Check if this variant is selected using multiple fallback properties
                        const isSelected =
                          selectedVariant &&
                          ((selectedVariant.id &&
                            selectedVariant.id === variant.id) ||
                            (selectedVariant._key &&
                              selectedVariant._key === variant._key) ||
                            (selectedVariant.name &&
                              selectedVariant.name === variant.name) ||
                            (selectedVariant.option &&
                              selectedVariant.option === variant.option));

                        return (
                          <button
                            key={
                              variant.id ||
                              variant._key ||
                              variant.name ||
                              index
                            }
                            onClick={() => setSelectedVariant(variant)}
                            disabled={isPreview}
                            className={`p-3 border rounded-lg text-center transition-colors ${
                              isSelected
                                ? "border-blue-500 bg-blue-50"
                                : "border-gray-300 hover:border-gray-400"
                            }`}
                          >
                            <div className="font-medium">
                              {variant.name || variant.option}
                            </div>
                            {variant.price &&
                              variant.price !== currentProduct.basePrice && (
                                <div className="text-sm text-gray-600">
                                  {formatPrice(variant.price)}
                                </div>
                              )}
                          </button>
                        );
                      }
                    )}
                  </div>
                  {/* {!selectedVariant && (
                    <p className="text-sm text-red-500 mt-2">
                      Please select an option
                    </p>
                  )} */}
                </div>
              )}

            {/* Quantity */}
            {showQuantitySelector && (
              <div>
                <label className="block text-lg font-medium mb-3">
                  Quantity
                </label>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={isPreview}
                    className="w-10 h-10 border border-gray-300 rounded-lg flex items-center justify-center hover:bg-gray-50 disabled:opacity-50"
                  >
                    -
                  </button>
                  <span className="w-16 text-center text-lg font-medium">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    disabled={isPreview}
                    className="w-10 h-10 border border-gray-300 rounded-lg flex items-center justify-center hover:bg-gray-50 disabled:opacity-50"
                  >
                    +
                  </button>
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="space-y-3">
              {showAddToCartButton && (
                <Button
                  onClick={addToCart}
                  disabled={
                    isPreview ||
                    isAddingToCart ||
                    (currentProduct.hasVariants &&
                      currentProduct.variants &&
                      currentProduct.variants.length > 0 &&
                      !selectedVariant)
                  }
                  className={`w-full h-12 text-lg button-scale ${
                    buttonAnimation
                      ? "animate-cart-success shadow-lg"
                      : "hover:shadow-md"
                  }`}
                  style={{ backgroundColor: primaryColor }}
                >
                  {/* Icon when idle */}
                  {!isAddingToCart && !showConfetti && (
                    <ShoppingCart className="w-5 h-5 mr-2" />
                  )}

                  {/* Button label variations */}
                  {isAddingToCart
                    ? `Adding${dots}`
                    : showConfetti
                    ? "🎉"
                    : `Add to Cart - ${formatPrice(
                        getCurrentPrice() * quantity
                      )}`}
                </Button>
              )}

              {/* {showWishlistButton && (
                <Button
                  variant="outline"
                  className="w-full h-12"
                  disabled={isPreview}
                >
                  <Heart className="w-5 h-5 mr-2" />
                  Add to Wishlist
                </Button>
              )} */}
            </div>

            {/* Product Description */}
            {showDescription && currentProduct.description && (
              <div>
                <h3 className="text-lg font-medium mb-3">Description</h3>
                <div className="prose prose-sm max-w-none text-gray-600">
                  {currentProduct.description}
                </div>
              </div>
            )}

            {/* Specifications */}
            {showSpecifications &&
              currentProduct.specifications &&
              currentProduct.specifications.length > 0 && (
                <div>
                  <h3 className="text-lg font-medium mb-3">Specifications</h3>
                  <div className="space-y-2">
                    {currentProduct.specifications.map((spec: any) => (
                      <div
                        key={spec._key}
                        className="flex justify-between py-2 border-b border-gray-100"
                      >
                        <span className="font-medium">{spec.name}</span>
                        <span className="text-gray-600">{spec.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
          </div>
        </div>
      </div>
    </div>
  );
}
