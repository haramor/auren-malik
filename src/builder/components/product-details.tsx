"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/utils";
import { Minus, Plus, ShoppingCart } from "lucide-react";
import { useSearchParams, useRouter, useParams } from "next/navigation";
import { toast } from "sonner";
import { useSecureCart } from "@/hooks/useSecureCart";

export interface ProductDetailsProps {
  product: {
    id: string;
    name: string;
    description?: string | null;
    priceInCents?: number | null;
    basePrice?: number | null;
    sku?: string | null;
    images?: any[];
    category?: string | null;
    hasVariants?: boolean;
    variants?: Array<{
      id: string;
      option: string;
      priceInCents?: number | null;
      sku?: string | null;
      imageSrc?: string | null;
      imageIndex?: number | null;
      _key?: string;
      name?: string;
    }>;
    variantName?: string | null;
    variantOptions?: string[];
  };
  onAddToCart?: (item: {
    productId: string;
    productName: string;
    variantId?: string;
    variantOption?: string;
    priceInCents: number;
    quantity: number;
    imageSrc: string;
    sku?: string;
  }) => void;
  showQuantitySelector?: boolean;
  showToastNotifications?: boolean;
  enableCartRedirect?: boolean;
  className?: string;
}

export default function ProductDetails({
  product,
  onAddToCart,
  showQuantitySelector = true,
  showToastNotifications = true,
  enableCartRedirect = false,
  className = "",
}: ProductDetailsProps) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const params = useParams();
  const subdomain = params?.subdomain as string;
  const { addToCart: secureAddToCart } = useSecureCart(undefined, subdomain);
  const [selectedVariant, setSelectedVariant] = useState<{
    id: string;
    option: string;
    priceInCents?: number | null;
    sku?: string | null;
    imageSrc?: string | null;
    imageIndex?: number | null;
    _key?: string;
    name?: string;
  } | null>(
    // Don't auto-select the first variant - let user choose
    null
  );
  const [quantity, setQuantity] = useState(1);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [buttonAnimation, setButtonAnimation] = useState(false);

  // Dots animation ("Adding.", "Adding..", "Adding...")
  const [dots, setDots] = useState("");

  // Confetti emoji flag
  const [showConfetti, setShowConfetti] = useState(false);

  // Cycle the dots while adding to cart
  useEffect(() => {
    let interval: NodeJS.Timeout | undefined;

    if (isAddingToCart) {
      let count = 0;
      interval = setInterval(() => {
        count = (count + 1) % 4; // 0 – 3 dots
        setDots(".".repeat(count));
      }, 300);
    } else {
      setDots("");
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isAddingToCart]);

  // Check for toast parameters on component mount
  useEffect(() => {
    if (!showToastNotifications) return;

    const addedToCart = searchParams.get("added");
    const productName = searchParams.get("productName");
    const variantOption = searchParams.get("variantOption");
    const addedQuantity = searchParams.get("quantity");
    // const totalItems = searchParams.get("totalItems");

    if (addedToCart === "true" && productName) {
      const message = `Added ${addedQuantity || 1} ${productName}${
        variantOption ? ` (${variantOption})` : ""
      } to cart!`;

      // Show toast notification
      toast.success(message, {
        description: `Successfully added to your cart`,
        duration: 3000,
      });
    }
  }, [searchParams, router, showToastNotifications]);

  // Get the current price based on selected variant or base product price
  const currentPrice =
    selectedVariant?.priceInCents || product.priceInCents || product.basePrice;

  // Get the current image - either from variant or product images
  const getCurrentImage = () => {
    if (selectedVariant?.imageSrc) {
      return selectedVariant.imageSrc;
    }
    if (
      selectedVariant &&
      selectedVariant.imageIndex !== null &&
      selectedVariant.imageIndex !== undefined &&
      product.images
    ) {
      const variantImage = product.images[selectedVariant.imageIndex];
      if (variantImage) {
        return variantImage.src || "/api/placeholder/400/400";
      }
    }
    if (product.images && product.images.length > selectedImageIndex) {
      return (
        product.images[selectedImageIndex]?.src || "/api/placeholder/400/400"
      );
    }
    return "/api/placeholder/400/400";
  };

  const handleVariantChange = (variant: {
    id: string;
    option: string;
    priceInCents?: number | null;
    sku?: string | null;
    imageSrc?: string | null;
    imageIndex?: number | null;
    _key?: string;
    name?: string;
  }) => {
    setSelectedVariant(variant);
    // If variant has a specific image, switch to it
    if (
      variant &&
      variant.imageIndex !== null &&
      variant.imageIndex !== undefined
    ) {
      setSelectedImageIndex(variant.imageIndex);
    }
  };

  const handleAddToCart = async () => {
    // Require variant selection if product has variants
    if (
      product.hasVariants &&
      product.variants &&
      product.variants.length > 0 &&
      !selectedVariant
    ) {
      toast.error("Please select an option before adding to cart");
      return;
    }

    if (!currentPrice) return;

    setIsAddingToCart(true);
    setButtonAnimation(true);

    try {
      // Use secure cart - only store product ID, variant ID, and quantity
      const variantId =
        selectedVariant?.id ||
        selectedVariant?._key ||
        selectedVariant?.name ||
        undefined;

      // Add to secure cart
      secureAddToCart(product.id, variantId, quantity);

      // Legacy callback support for backward compatibility
      if (onAddToCart) {
        const cartItem = {
          productId: product.id,
          productName: product.name,
          variantId,
          variantOption:
            selectedVariant?.option || selectedVariant?.name || undefined,
          priceInCents: currentPrice,
          quantity,
          imageSrc: getCurrentImage(),
          sku: selectedVariant?.sku || product.sku || undefined,
        };
        onAddToCart(cartItem);
      }

      if (showToastNotifications) {
        const variantText = selectedVariant?.option || selectedVariant?.name;
        const message = `Added ${quantity} ${product.name}${
          variantText ? ` (${variantText})` : ""
        } to cart!`;

        toast.success(message, {
          description: `Total: ${formatPrice(currentPrice * quantity)}`,
          duration: 3000,
        });
      }

      if (enableCartRedirect) {
        // If we are showing a toast, we wait for a bit before reloading
        // to ensure the user sees the message.
        if (showToastNotifications) {
          setTimeout(() => {
            window.location.reload();
          }, 500);
        } else {
          window.location.reload();
        }
      }
    } catch (error) {
      console.error("Error adding to cart:", error);
      if (showToastNotifications) {
        toast.error("Failed to add item to cart", {
          description: "Please try again",
        });
      }
    } finally {
      const cooldown = 3000; // 3-second cooldown

      // After the cooldown, re-enable the button and show brief confetti
      setTimeout(() => {
        setIsAddingToCart(false);

        // Show confetti emoji for a short moment
        setShowConfetti(true);
        setTimeout(() => setShowConfetti(false), 1000);
      }, cooldown);

      // Reset the initial click animation quickly (keeps subtle feedback)
      setTimeout(() => {
        setButtonAnimation(false);
      }, 200);
    }
  };

  return (
    <div className={`min-h-screen bg-background ${className}`}>
      <div className="mt-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
          {/* Product Images */}
          <div className="flex gap-4">
            {/* Thumbnail Images */}
            {product.images && product.images.length > 1 && (
              <div className="flex flex-col gap-2 w-20">
                {product.images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImageIndex(index)}
                    className={`cursor-pointer hover:opacity-90 aspect-square bg-gradient-to-br from-slate-100 to-slate-200 rounded-lg overflow-hidden border transition-colors ${
                      selectedImageIndex === index
                        ? "border-primary"
                        : "border-transparent"
                    }`}
                  >
                    <Image
                      src={image?.src || "/api/placeholder/80/80"}
                      alt={`${product.name} view ${index + 1}`}
                      width={80}
                      height={80}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
            {/* Main Image */}
            <div className="flex-1 aspect-square bg-gradient-to-br from-slate-100 to-slate-200 rounded-lg overflow-hidden">
              <Image
                src={getCurrentImage()}
                alt={product.name}
                width={600}
                height={600}
                className="w-full h-full object-cover"
                priority
              />
            </div>
          </div>

          {/* Product Details */}
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-foreground">
                {product.name}
              </h1>
              {product.category && (
                <p className="text-sm text-muted-foreground capitalize mt-1">
                  {product.category}
                </p>
              )}
            </div>

            {/* Price */}
            <div className="text-3xl font-bold text-foreground tracking-tighter">
              {currentPrice && !isNaN(currentPrice) && currentPrice > 0
                ? formatPrice(currentPrice)
                : "Price unavailable"}
            </div>

            {/* Description */}
            {product.description && (
              <div className="prose prose-sm max-w-none">
                <p className="text-muted-foreground leading-relaxed">
                  {product.description}
                </p>
              </div>
            )}

            {/* Variant Selection */}
            {product.hasVariants &&
              product.variants &&
              product.variants.length > 0 && (
                <div className="space-y-3">
                  <label className="text-sm font-medium text-foreground">
                    {product.variantName || "Options"}
                    {!selectedVariant && (
                      <span className="text-red-500 ml-1">*</span>
                    )}
                  </label>
                  <div className="grid grid-cols-4 gap-2 mt-3">
                    {product.variants.map((variant, index) => {
                      // Check if this variant is selected using multiple fallback properties
                      const isSelected =
                        selectedVariant &&
                        ((selectedVariant.id &&
                          selectedVariant.id === variant.id) ||
                          (selectedVariant._key &&
                            selectedVariant._key === variant._key) ||
                          (selectedVariant.option &&
                            selectedVariant.option === variant.option) ||
                          (selectedVariant.name &&
                            selectedVariant.name === variant.name));

                      return (
                        <button
                          key={
                            variant.id ||
                            variant._key ||
                            variant.option ||
                            variant.name ||
                            index
                          }
                          onClick={() => handleVariantChange(variant)}
                          className={`p-3 text-sm border rounded-lg transition-colors cursor-pointer ${
                            isSelected
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-input bg-background hover:bg-accent hover:text-accent-foreground"
                          }`}
                        >
                          {variant.option || variant.name}
                          {variant.priceInCents &&
                            variant.priceInCents !== product.priceInCents && (
                              <div className="text-xs mt-1">
                                {formatPrice(variant.priceInCents)}
                              </div>
                            )}
                        </button>
                      );
                    })}
                  </div>
                  {!selectedVariant && (
                    <p className="text-sm text-red-500">
                      Please select an option
                    </p>
                  )}
                </div>
              )}

            {/* Quantity Selector */}
            {showQuantitySelector && (
              <div className="space-y-3">
                <label className="text-sm font-medium text-foreground">
                  Quantity
                </label>
                <div className="flex items-center space-x-3 mt-3">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={quantity <= 1}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <span className="w-12 text-center font-medium">
                    {quantity}
                  </span>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setQuantity(quantity + 1)}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="space-y-3">
              <Button
                size="lg"
                className={`w-full button-scale ${
                  buttonAnimation
                    ? "animate-cart-success shadow-lg"
                    : "hover:shadow-md"
                }`}
                onClick={handleAddToCart}
                disabled={
                  !currentPrice ||
                  isAddingToCart ||
                  (product.hasVariants &&
                    product.variants &&
                    product.variants.length > 0 &&
                    !selectedVariant)
                }
              >
                {/* Icon only when idle */}
                {!isAddingToCart && !showConfetti && (
                  <ShoppingCart className="h-5 w-5 mr-2" />
                )}

                {/* Button label variations */}
                {isAddingToCart
                  ? `Adding${dots}`
                  : showConfetti
                  ? "🎉"
                  : "Add to Cart"}
              </Button>

              {/* {showWishlistButton && (
                <Button variant="outline" size="lg" className="w-full">
                  <Heart className="h-5 w-5 mr-2" />
                  Add to Wishlist
                </Button>
              )} */}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
