"use client";

import { useState } from "react";
import { Site, builderAPI } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Plus, X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { MultiImageUpload } from "@/components/ui/multi-image-upload";
import { ImageWithMetadata } from "@/utils/image-validation";

interface ProductFormData {
  siteId: string;
  title: string;
  slug: string;
  shortDescription: string;
  description: string;
  basePrice: number;
  category: string;
  sku: string;
  available: boolean;
  inventory: {
    trackQuantity: boolean;
    quantity: number;
  };
  hasVariants: boolean;
  variantDimensions: Array<{
    name: string;
    options: string[];
  }>;
  variants: Array<{
    id?: string;
    _key?: string;
    name: string;
    dimensions: Record<string, string>;
    price?: number;
    sku?: string;
    available?: boolean;
    images?: Array<{ src: string; alt?: string }>;
    inventory?: { quantity: number };
  }>;
  specifications: Array<{
    _key?: string;
    name: string;
    value: string;
  }>;
  images: ImageWithMetadata[];
  featured: boolean;
  tags: string[];
  seoTitle: string;
  seoDescription: string;
}

interface CreateProductDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  sites: Site[];
  onProductCreated: () => void;
}

const categoryOptions = [
  { value: "apparel", label: "Apparel" },
  { value: "accessories", label: "Accessories" },
  { value: "electronics", label: "Electronics" },
  { value: "home-garden", label: "Home & Garden" },
  { value: "sports-fitness", label: "Sports & Fitness" },
  { value: "books-media", label: "Books & Media" },
  { value: "art-crafts", label: "Art & Crafts" },
  { value: "beauty-health", label: "Beauty & Health" },
  { value: "toys-games", label: "Toys & Games" },
  { value: "other", label: "Other" },
];

export default function CreateProductDialog({
  open,
  onOpenChange,
  sites,
  onProductCreated,
}: CreateProductDialogProps) {
  const [operationLoading, setOperationLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [newProduct, setNewProduct] = useState<ProductFormData>({
    siteId: "",
    title: "",
    slug: "",
    shortDescription: "",
    description: "",
    basePrice: 0,
    category: "apparel",
    sku: "",
    available: true,
    inventory: {
      trackQuantity: false,
      quantity: 0,
    },
    hasVariants: false,
    variantDimensions: [],
    variants: [],
    specifications: [],
    images: [],
    featured: false,
    tags: [],
    seoTitle: "",
    seoDescription: "",
  });

  const resetProductForm = () => {
    setNewProduct({
      siteId: "",
      title: "",
      slug: "",
      shortDescription: "",
      description: "",
      basePrice: 0,
      category: "apparel",
      sku: "",
      available: true,
      inventory: {
        trackQuantity: false,
        quantity: 0,
      },
      hasVariants: false,
      variantDimensions: [],
      variants: [],
      specifications: [],
      images: [],
      featured: false,
      tags: [],
      seoTitle: "",
      seoDescription: "",
    });
    setError(null);
  };

  const handleClose = () => {
    onOpenChange(false);
    resetProductForm();
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!newProduct.siteId) {
      setError("Please select a site for the product");
      return;
    }

    try {
      setOperationLoading(true);
      setError(null);

      // Generate slug from title
      const slug = newProduct.title
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-+|-+$/g, "");

      let inventory = {
        trackQuantity: !!newProduct.inventory?.trackQuantity,
        quantity: newProduct.inventory?.quantity ?? 0,
      };

      if (newProduct.hasVariants && inventory.trackQuantity) {
        const variantsInventory: Record<string, number> = {};
        newProduct.variants.forEach((variant) => {
          const key = Object.values(variant.dimensions).join("-");
          variantsInventory[key] = variant.inventory?.quantity ?? 0;
        });
        inventory = {
          ...inventory,
          variants: variantsInventory,
        } as typeof inventory & {
          variants: Record<string, number>;
          quantity?: number;
        };
        if (
          inventory &&
          "quantity" in inventory &&
          typeof inventory.quantity !== "undefined"
        ) {
          delete (
            inventory as {
              quantity?: number;
              variants?: Record<string, number>;
              trackQuantity?: boolean;
            }
          ).quantity;
        }
      }

      const productData = {
        ...newProduct,
        slug,
        inventory,
        variants: newProduct.variants?.map((variant) => ({
          id: variant.id || variant._key || Date.now().toString(),
          ...variant,
          inventory: {
            quantity: variant.inventory?.quantity ?? 0,
          },
        })),
      };

      await builderAPI.createProduct(productData);
      onProductCreated();
    } catch (err: unknown) {
      setError((err as Error).message || "Failed to create product");
      console.error("Error creating product:", err);
    } finally {
      setOperationLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="relative">
          {operationLoading && (
            <div className="absolute inset-0 bg-white flex items-center justify-center z-[9999] rounded-lg min-h-[70vh]">
              <div className="flex items-center gap-3">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                <span className="text-sm font-medium">Creating product...</span>
              </div>
            </div>
          )}
          <DialogHeader>
            <DialogTitle>Create New Product</DialogTitle>
            <DialogDescription>
              Fill out the form below to add a new product to your site.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateProduct} className="space-y-8 p-6">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
                {error}
              </div>
            )}

            {/* Site Selection */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Site Selection</h3>
              <div>
                <Label htmlFor="siteSelect">Choose Site *</Label>
                <Select
                  value={newProduct.siteId}
                  onValueChange={(value) =>
                    setNewProduct({ ...newProduct, siteId: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a site for this product" />
                  </SelectTrigger>
                  <SelectContent>
                    {sites.map((site) => (
                      <SelectItem key={site.id} value={site.id}>
                        {site.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Basic Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Basic Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="title">Product Title *</Label>
                  <Input
                    id="title"
                    type="text"
                    value={newProduct.title}
                    onChange={(e) =>
                      setNewProduct({ ...newProduct, title: e.target.value })
                    }
                    placeholder="e.g. Premium T-Shirt"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="category">Category *</Label>
                  <Select
                    value={newProduct.category}
                    onValueChange={(value) =>
                      setNewProduct({ ...newProduct, category: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categoryOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <Label htmlFor="shortDescription">Short Description</Label>
                <Input
                  id="shortDescription"
                  value={newProduct.shortDescription}
                  onChange={(e) =>
                    setNewProduct({
                      ...newProduct,
                      shortDescription: e.target.value,
                    })
                  }
                  placeholder="Brief description for product cards"
                />
              </div>
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={newProduct.description}
                  onChange={(e) =>
                    setNewProduct({
                      ...newProduct,
                      description: e.target.value,
                    })
                  }
                  placeholder="Detailed description of the product"
                  rows={4}
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="basePrice">Base Price *</Label>
                  <Input
                    id="basePrice"
                    type="number"
                    value={newProduct.basePrice}
                    onChange={(e) =>
                      setNewProduct({
                        ...newProduct,
                        basePrice: parseInt(e.target.value) || 0,
                      })
                    }
                    placeholder="29.99"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="sku">SKU</Label>
                  <Input
                    id="sku"
                    value={newProduct.sku}
                    onChange={(e) =>
                      setNewProduct({ ...newProduct, sku: e.target.value })
                    }
                    placeholder="PRODUCT-001"
                  />
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="available"
                    checked={newProduct.available}
                    onCheckedChange={(checked) =>
                      setNewProduct({
                        ...newProduct,
                        available: checked as boolean,
                      })
                    }
                  />
                  <Label htmlFor="available">Product Available</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="featured"
                    checked={newProduct.featured}
                    onCheckedChange={(checked) =>
                      setNewProduct({
                        ...newProduct,
                        featured: checked as boolean,
                      })
                    }
                  />
                  <Label htmlFor="featured">Featured Product</Label>
                </div>
              </div>
            </div>

            {/* Product Images */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Product Images</h3>
              <MultiImageUpload
                value={newProduct.images}
                onChange={(images) => setNewProduct({ ...newProduct, images })}
                maxImages={10}
                required={true}
                disabled={operationLoading}
              />
            </div>

            {/* Inventory Management */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Inventory Management</h3>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="trackQuantity"
                  checked={newProduct.inventory?.trackQuantity}
                  onCheckedChange={(checked) =>
                    setNewProduct({
                      ...newProduct,
                      inventory: {
                        ...newProduct.inventory!,
                        trackQuantity: checked as boolean,
                      },
                    })
                  }
                />
                <Label htmlFor="trackQuantity">Track Inventory Quantity</Label>
              </div>
              {newProduct.inventory?.trackQuantity && (
                <div>
                  <Label htmlFor="quantity">Stock Quantity</Label>
                  <Input
                    id="quantity"
                    type="number"
                    value={newProduct.inventory?.quantity ?? ""}
                    onChange={(e) =>
                      setNewProduct({
                        ...newProduct,
                        inventory: {
                          ...newProduct.inventory!,
                          quantity: parseInt(e.target.value) || 0,
                        },
                      })
                    }
                    placeholder="100"
                    min="0"
                  />
                </div>
              )}
            </div>

            {/* Variants */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Product Variants</h3>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="hasVariants"
                  checked={newProduct.hasVariants}
                  onCheckedChange={(checked) =>
                    setNewProduct({
                      ...newProduct,
                      hasVariants: checked as boolean,
                    })
                  }
                />
                <Label htmlFor="hasVariants">
                  This product has variants (e.g., size, color)
                </Label>
              </div>
              {newProduct.hasVariants && (
                <div className="space-y-4 border-t pt-4">
                  {/* Variant Dimensions */}
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <Label>Variant Dimensions</Label>
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => {
                          setNewProduct((prev) => ({
                            ...prev,
                            variantDimensions: [
                              ...prev.variantDimensions,
                              { name: "", options: [] },
                            ],
                          }));
                        }}
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        Add Dimension
                      </Button>
                    </div>
                    {newProduct.variantDimensions.map((dimension, dimIndex) => (
                      <div
                        key={dimIndex}
                        className="border rounded-md p-4 space-y-3"
                      >
                        <div className="flex justify-between items-center">
                          <span className="font-medium">
                            Dimension {dimIndex + 1}
                          </span>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              const newDimensions =
                                newProduct.variantDimensions?.filter(
                                  (_, i) => i !== dimIndex
                                );
                              setNewProduct({
                                ...newProduct,
                                variantDimensions: newDimensions,
                              });
                            }}
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                        <div className="space-y-3">
                          <div>
                            <Label>Dimension Name</Label>
                            <Select
                              value={dimension.name}
                              onValueChange={(value) => {
                                const newDimensions =
                                  newProduct.variantDimensions?.map((d, i) =>
                                    i === dimIndex ? { ...d, name: value } : d
                                  );
                                setNewProduct({
                                  ...newProduct,
                                  variantDimensions: newDimensions,
                                });
                              }}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Select dimension type" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="Size">Size</SelectItem>
                                <SelectItem value="Color">Color</SelectItem>
                                <SelectItem value="Material">
                                  Material
                                </SelectItem>
                                <SelectItem value="Style">Style</SelectItem>
                                <SelectItem value="Weight">Weight</SelectItem>
                                <SelectItem value="Length">Length</SelectItem>
                                <SelectItem value="Width">Width</SelectItem>
                                <SelectItem value="Height">Height</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div>
                            <Label>Options</Label>
                            <div className="space-y-2">
                              {dimension.options.map((option, optionIndex) => (
                                <div
                                  key={optionIndex}
                                  className="flex items-center gap-2"
                                >
                                  <Input
                                    value={option}
                                    onChange={(e) => {
                                      const newOptions = [...dimension.options];
                                      newOptions[optionIndex] = e.target.value;
                                      const newDimensions =
                                        newProduct.variantDimensions?.map(
                                          (d, i) =>
                                            i === dimIndex
                                              ? { ...d, options: newOptions }
                                              : d
                                        );
                                      setNewProduct({
                                        ...newProduct,
                                        variantDimensions: newDimensions,
                                      });
                                    }}
                                    placeholder={`${dimension.name} option`}
                                    className="flex-1"
                                  />
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => {
                                      const newOptions =
                                        dimension.options.filter(
                                          (_, i) => i !== optionIndex
                                        );
                                      const newDimensions =
                                        newProduct.variantDimensions?.map(
                                          (d, i) =>
                                            i === dimIndex
                                              ? { ...d, options: newOptions }
                                              : d
                                        );
                                      setNewProduct({
                                        ...newProduct,
                                        variantDimensions: newDimensions,
                                      });
                                    }}
                                  >
                                    <X className="w-4 h-4" />
                                  </Button>
                                </div>
                              ))}
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  const newOptions = [...dimension.options, ""];
                                  const newDimensions =
                                    newProduct.variantDimensions?.map((d, i) =>
                                      i === dimIndex
                                        ? { ...d, options: newOptions }
                                        : d
                                    );
                                  setNewProduct({
                                    ...newProduct,
                                    variantDimensions: newDimensions,
                                  });
                                }}
                              >
                                <Plus className="w-4 h-4 mr-2" />
                                Add Option
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Variant Generation */}
                  <div className="border-t pt-4">
                    <Button
                      type="button"
                      onClick={() => {
                        const allOptions = newProduct.variantDimensions?.reduce(
                          (acc, dim) => {
                            if (dim.options.length > 0) {
                              acc.push(dim.options);
                            }
                            return acc;
                          },
                          [] as string[][]
                        );

                        if (!allOptions || allOptions.length === 0) {
                          return;
                        }

                        const cartesian = <T,>(...a: T[][]): T[][] =>
                          a.reduce(
                            (acc, val) =>
                              acc.flatMap((x) => val.map((y) => [...x, y])),
                            [[]] as T[][]
                          );

                        const newVariants = cartesian(...allOptions).map(
                          (options) => {
                            const dimensions: Record<string, string> = {};
                            newProduct.variantDimensions?.forEach((dim, i) => {
                              if (dim.name) {
                                dimensions[dim.name] = options[i];
                              }
                            });
                            const key = Math.random().toString(36).substr(2, 9);
                            return {
                              id: key,
                              _key: key,
                              name: options.join(" / "),
                              dimensions,
                              price: newProduct.basePrice,
                              sku: "",
                              available: true,
                              inventory: {
                                quantity: 0,
                              },
                            };
                          }
                        );

                        setNewProduct({
                          ...newProduct,
                          variants: newVariants,
                        });
                      }}
                    >
                      Generate Variants
                    </Button>
                  </div>

                  {/* Individual Variants */}
                  <div className="space-y-4">
                    {newProduct.variants?.map((variant, index) => (
                      <div
                        key={variant.id || variant._key || index}
                        className="border rounded p-4 mb-4"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium">{variant.name}</span>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label>Price</Label>
                            <Input
                              type="number"
                              value={variant.price || ""}
                              onChange={(e) => {
                                const newVariants = [
                                  ...(newProduct.variants || []),
                                ];
                                newVariants[index].price =
                                  parseInt(e.target.value) || 0;
                                setNewProduct({
                                  ...newProduct,
                                  variants: newVariants,
                                });
                              }}
                              placeholder="Variant price"
                            />
                          </div>
                          <div>
                            <Label>SKU</Label>
                            <Input
                              type="text"
                              value={variant.sku || ""}
                              onChange={(e) => {
                                const newVariants = [
                                  ...(newProduct.variants || []),
                                ];
                                newVariants[index].sku = e.target.value;
                                setNewProduct({
                                  ...newProduct,
                                  variants: newVariants,
                                });
                              }}
                              placeholder="Variant SKU"
                            />
                          </div>
                          <div>
                            <Label>Stock Quantity</Label>
                            <Input
                              type="number"
                              value={variant.inventory?.quantity ?? 0}
                              min={0}
                              onChange={(e) => {
                                const newVariants = [
                                  ...(newProduct.variants || []),
                                ];
                                newVariants[index].inventory = {
                                  quantity: parseInt(e.target.value) || 0,
                                };
                                setNewProduct({
                                  ...newProduct,
                                  variants: newVariants,
                                });
                              }}
                              placeholder="Variant stock quantity"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Specifications */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Specifications</h3>
              <Button
                type="button"
                size="sm"
                onClick={() => {
                  setNewProduct((prev) => ({
                    ...prev,
                    specifications: [
                      ...(prev.specifications || []),
                      { name: "", value: "" },
                    ],
                  }));
                }}
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Specification
              </Button>
              {newProduct.specifications?.map((spec, index) => (
                <div key={index} className="flex items-center gap-2">
                  <Input
                    value={spec.name}
                    onChange={(e) => {
                      const newSpecs = [...(newProduct.specifications || [])];
                      newSpecs[index].name = e.target.value;
                      setNewProduct({
                        ...newProduct,
                        specifications: newSpecs,
                      });
                    }}
                    placeholder="Specification name"
                  />
                  <Input
                    value={spec.value}
                    onChange={(e) => {
                      const newSpecs = [...(newProduct.specifications || [])];
                      newSpecs[index].value = e.target.value;
                      setNewProduct({
                        ...newProduct,
                        specifications: newSpecs,
                      });
                    }}
                    placeholder="Specification value"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      const newSpecs = newProduct.specifications?.filter(
                        (_, i) => i !== index
                      );
                      setNewProduct({
                        ...newProduct,
                        specifications: newSpecs,
                      });
                    }}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>

            {/* Tags */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Tags</h3>
              <Input
                placeholder="Add a tag and press Enter"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    const newTags = [
                      ...(newProduct.tags || []),
                      e.currentTarget.value,
                    ];
                    setNewProduct({ ...newProduct, tags: newTags });
                    e.currentTarget.value = "";
                  }
                }}
              />
              <div className="flex flex-wrap gap-2">
                {newProduct.tags?.map((tag, index) => (
                  <Badge key={index} variant="secondary">
                    {tag}
                    <button
                      type="button"
                      className="ml-2"
                      onClick={() => {
                        const newTags = newProduct.tags?.filter(
                          (_, i) => i !== index
                        );
                        setNewProduct({ ...newProduct, tags: newTags });
                      }}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            </div>

            {/* SEO */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">SEO</h3>
              <div>
                <Label>SEO Title</Label>
                <Input
                  value={newProduct.seoTitle}
                  onChange={(e) =>
                    setNewProduct({ ...newProduct, seoTitle: e.target.value })
                  }
                  placeholder="SEO friendly title"
                />
              </div>
              <div>
                <Label>SEO Description</Label>
                <Textarea
                  value={newProduct.seoDescription}
                  onChange={(e) =>
                    setNewProduct({
                      ...newProduct,
                      seoDescription: e.target.value,
                    })
                  }
                  placeholder="SEO friendly description"
                />
              </div>
            </div>

            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="outline" onClick={handleClose}>
                  Cancel
                </Button>
              </DialogClose>
              <Button
                type="submit"
                disabled={operationLoading || !newProduct.siteId}
              >
                {operationLoading ? "Creating..." : "Create Product"}
              </Button>
            </DialogFooter>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
