"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Heart, ShoppingCart } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { ProductDetailsSection } from "@/types/builder";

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
  showWishlistButton = true,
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
  const [selectedVariant, setSelectedVariant] = useState<any>(
    currentProduct?.hasVariants && currentProduct?.variants?.length > 0
      ? currentProduct.variants[0]
      : null
  );
  const [quantity, setQuantity] = useState(1);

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
      return selectedVariant.price;
    }
    return currentProduct?.basePrice || currentProduct?.price || 0;
  };

  const addToCart = () => {
    if (isPreview) return;

    // Get current price
    const effectivePrice = getCurrentPrice();

    // Create cart item object matching the structure from the image
    const cartItem = {
      price_data: {
        currency: "usd",
        product_data: {
          name: currentProduct.title,
          description: currentProduct.description || "",
          images:
            currentProduct.images?.length > 0
              ? [currentProduct.images[0].src]
              : [],
        },
      },
      unit_amount: effectivePrice,
      tax_behavior: "exclusive",
      quantity: quantity,
      // Additional metadata for easier cart management
      productId: currentProduct._id,
      variantId: selectedVariant?._key,
      variantName: selectedVariant?.name,
      timestamp: new Date().toISOString(),
    };

    // Get existing cart items from localStorage
    const existingCart = localStorage.getItem("cart_items");
    let cartItems = [];

    if (existingCart) {
      try {
        cartItems = JSON.parse(existingCart);
      } catch (error) {
        console.error("Error parsing cart items from localStorage:", error);
        cartItems = [];
      }
    }

    // Check if item already exists in cart (same product and variant)
    const existingItemIndex = cartItems.findIndex(
      (item: any) =>
        item.productId === currentProduct._id &&
        item.variantId === selectedVariant?._key
    );

    if (existingItemIndex !== -1) {
      // Update quantity if item exists
      cartItems[existingItemIndex].quantity += quantity;
      cartItems[existingItemIndex].timestamp = new Date().toISOString();
    } else {
      // Add new item to cart
      cartItems.push(cartItem);
    }

    // Save updated cart to localStorage
    try {
      localStorage.setItem("cart_items", JSON.stringify(cartItems));
      console.log("Added to cart:", cartItem);

      // Optional: Show a success message or trigger a cart update event
      window.dispatchEvent(
        new CustomEvent("cartUpdated", {
          detail: {
            action: "add",
            item: cartItem,
            totalItems: cartItems.reduce(
              (sum: number, item: any) => sum + item.quantity,
              0
            ),
          },
        })
      );
    } catch (error) {
      console.error("Error saving cart to localStorage:", error);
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
                  {formatPrice(getCurrentPrice() * 100)}
                </span>
                {currentProduct.basePrice &&
                  selectedVariant?.price &&
                  selectedVariant.price !== currentProduct.basePrice && (
                    <span className="text-lg text-gray-500 line-through">
                      {formatPrice(currentProduct.basePrice * 100)}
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
                  </h3>
                  <div className="grid grid-cols-3 gap-3">
                    {currentProduct.variants.map((variant: any) => (
                      <button
                        key={variant._key}
                        onClick={() => setSelectedVariant(variant)}
                        disabled={isPreview}
                        className={`p-3 border rounded-lg text-center transition-colors ${
                          selectedVariant?._key === variant._key
                            ? "border-blue-500 bg-blue-50"
                            : "border-gray-300 hover:border-gray-400"
                        }`}
                      >
                        <div className="font-medium">{variant.name}</div>
                        {variant.price &&
                          variant.price !== currentProduct.basePrice && (
                            <div className="text-sm text-gray-600">
                              {formatPrice(variant.price * 100)}
                            </div>
                          )}
                      </button>
                    ))}
                  </div>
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
                  disabled={isPreview}
                  className="w-full h-12 text-lg"
                  style={{ backgroundColor: primaryColor }}
                >
                  <ShoppingCart className="w-5 h-5 mr-2" />
                  Add to Cart -{" "}
                  {formatPrice(getCurrentPrice() * quantity * 100)}
                </Button>
              )}

              {showWishlistButton && (
                <Button
                  variant="outline"
                  className="w-full h-12"
                  disabled={isPreview}
                >
                  <Heart className="w-5 h-5 mr-2" />
                  Add to Wishlist
                </Button>
              )}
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
