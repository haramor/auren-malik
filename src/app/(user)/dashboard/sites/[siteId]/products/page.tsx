"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import useCurrentUser from "@/hooks/useCurrentUser";
import { builderAPI, Product, Site, CreateProductData } from "@/lib/api";
import Link from "next/link";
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import {
  Plus,
  Edit,
  Trash2,
  Eye,
  ArrowLeft,
  Star,
  Package,
  X,
} from "lucide-react";
import Image from "next/image";
import { formatPriceRange } from "@/lib/utils";
import { MultiImageUpload } from "@/components/ui/multi-image-upload";
import { ImageWithMetadata } from "@/utils/image-validation";
import { useCallback } from "react";

interface ProductsPageProps {
  params: Promise<{
    siteId: string;
  }>;
}

interface ProductFormData
  extends Omit<CreateProductData, "variantType" | "variantName"> {
  images: ImageWithMetadata[];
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
    inventory?: { quantity: number; lowStockAlert: number };
  }>;
  specifications: Array<{
    _key?: string;
    name: string;
    value: string;
  }>;
}

export default function ProductsPage({ params }: ProductsPageProps) {
  const { siteId } = use(params);
  const router = useRouter();
  const user = useCurrentUser();

  const [products, setProducts] = useState<Product[]>([]);
  const [site, setSite] = useState<Site | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [searchQuery, _setSearchQuery] = useState("");
  const [selectedCategory, _setSelectedCategory] = useState("all");

  // Create product form state
  const [newProduct, setNewProduct] = useState<ProductFormData>({
    siteId,
    title: "",
    slug: "", // Add slug to initial state
    shortDescription: "",
    description: "",
    basePrice: 0,
    category: "apparel",
    sku: "",
    available: true,
    inventory: {
      trackQuantity: false,
      quantity: 0,
      lowStockAlert: 5,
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

  const commonDimensionOptions = [
    { value: "Size", label: "Size" },
    { value: "Color", label: "Color" },
    { value: "Material", label: "Material" },
    { value: "Style", label: "Style" },
    { value: "Weight", label: "Weight" },
    { value: "Length", label: "Length" },
    { value: "Width", label: "Width" },
    { value: "Height", label: "Height" },
  ];

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Load site info
      const siteData = await builderAPI.getSite(siteId);
      setSite(siteData);

      // Load products
      const productsData = await builderAPI.getProducts(siteId);
      setProducts(productsData);

      // Categories are not currently used in the UI, so removing this fetch
      // const categoriesData = await builderAPI.getProductCategories(siteId);
      // setCategories(categoriesData);
    } catch (err: unknown) {
      setError("Failed to load products");
      console.error("Error loading products:", err);
    } finally {
      setLoading(false);
    }
  }, [siteId]);

  useEffect(() => {
    if (user && siteId) {
      loadData();
    }
  }, [user, siteId, loadData]);

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setLoading(true);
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
        lowStockAlert: newProduct.inventory?.lowStockAlert ?? 0,
      };
      if (newProduct.hasVariants && inventory.trackQuantity) {
        // Build inventory.variants from each variant's inventory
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
        // Remove top-level quantity for variant products if it exists
        if (typeof (inventory as any).quantity !== "undefined") {
          delete (inventory as any).quantity;
        }
      }

      // API now handles price conversion to cents, so send as-is
      const productData = {
        ...newProduct,
        slug,
        inventory,
        variants: newProduct.variants?.map((variant) => ({
          id: variant.id || variant._key || Date.now().toString(),
          ...variant,
          inventory: {
            quantity: variant.inventory?.quantity ?? 0,
            lowStockAlert: variant.inventory?.lowStockAlert ?? 0,
          },
        })),
      };

      await builderAPI.createProduct(productData);

      setShowCreateForm(false);
      resetForm();
      await loadData();
    } catch (err: unknown) {
      setError((err as Error).message || "Failed to create product");
      console.error("Error creating product:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;

    try {
      setLoading(true);
      setError(null);

      // Sanity expects the price in cents.
      const productData = {
        ...editingProduct,
        basePrice: editingProduct.basePrice,
        variants: editingProduct.variants?.map((variant) => ({
          ...variant,
          price: variant.price,
          inventory: {
            quantity: variant.inventory?.quantity ?? 0,
            lowStockAlert: variant.inventory?.lowStockAlert ?? 0,
          },
        })),
      };

      await builderAPI.updateProduct(editingProduct.id, productData);

      setShowEditForm(false);
      setEditingProduct(null);
      await loadData();
    } catch (err: unknown) {
      setError((err as Error).message || "Failed to update product");
      console.error("Error updating product:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleEditClick = (product: Product) => {
    // Make a deep copy to avoid mutating the original product state directly
    const productCopy = JSON.parse(JSON.stringify(product));

    // Ensure images have the correct metadata structure
    productCopy.images = (productCopy.images || []).map(
      (img: { alt?: string; caption?: string }) => ({
        ...img,
        alt: img.alt || "",
        caption: img.caption || "",
      })
    );

    setEditingProduct(productCopy);
    setShowEditForm(true);
  };

  const resetForm = () => {
    setNewProduct({
      siteId,
      title: "",
      slug: "", // Add slug to reset
      shortDescription: "",
      description: "",
      basePrice: 0,
      category: "apparel",
      sku: "",
      available: true,
      inventory: {
        trackQuantity: false,
        quantity: 0,
        lowStockAlert: 5,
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
  };

  const handleDeleteProduct = async (
    productId: string,
    productName: string
  ) => {
    if (
      window.confirm(
        `Are you sure you want to delete "${productName}"? This action cannot be undone.`
      )
    ) {
      try {
        setLoading(true);
        await builderAPI.deleteProduct(productId);
        await loadData();
      } catch (err: unknown) {
        setError("Failed to delete product");
        console.error("Error deleting product:", err);
      } finally {
        setLoading(false);
      }
    }
  };

  const handleToggleFeatured = async (
    productId: string,
    currentFeatured: boolean
  ) => {
    try {
      await builderAPI.updateProduct(productId, { featured: !currentFeatured });
      await loadData();
    } catch (err: unknown) {
      setError("Failed to update product");
      console.error("Error updating product:", err);
    }
  };

  const filteredProducts = products.filter((product) => {
    const query = searchQuery.toLowerCase();
    const categoryMatch =
      selectedCategory === "all" || product.category === selectedCategory;
    const searchMatch =
      product.title.toLowerCase().includes(query) ||
      product.description?.toLowerCase().includes(query) ||
      product.sku?.toLowerCase().includes(query) ||
      product.tags?.some((tag) => tag.toLowerCase().includes(query));
    return categoryMatch && searchMatch;
  });

  if (loading && !site) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div>Loading products...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="text-red-500">{error}</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50/50">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Button
                variant="ghost"
                onClick={() => router.back()}
                className="mr-4"
              >
                <ArrowLeft className="h-5 w-5" />
              </Button>
              <h1 className="text-2xl font-bold text-gray-900">
                Products for{" "}
                <Link
                  href={`/dashboard/sites/${siteId}`}
                  className="text-blue-600 hover:underline"
                >
                  {site?.title}
                </Link>
              </h1>
            </div>
            <Button onClick={() => setShowCreateForm(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Add New Product
            </Button>
          </div>
        </div>
      </header>

      {/* Create Product Dialog */}
      <Dialog open={showCreateForm} onOpenChange={setShowCreateForm}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create New Product</DialogTitle>
            <DialogDescription>
              Fill out the form below to add a new product to your site.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateProduct} className="space-y-8 p-6">
            {/* Form content from the original implementation */}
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
                  placeholder="Detailed description of the product (supports markdown formatting)"
                  rows={5}
                />
                <p className="text-sm text-gray-500 mt-1">
                  You can use markdown formatting: **bold**, *italic*,
                  [links](url), lists, and more.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="basePrice">Base Price</Label>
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
                    placeholder="DEV-TSHIRT-001"
                  />
                </div>
              </div>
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
              {/* Only show top-level quantity and low stock alert if not using variants */}
              {newProduct.inventory?.trackQuantity &&
                !newProduct.hasVariants && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                    <div>
                      <Label htmlFor="lowStockAlert">Low Stock Alert</Label>
                      <Input
                        id="lowStockAlert"
                        type="number"
                        value={newProduct.inventory?.lowStockAlert ?? ""}
                        onChange={(e) =>
                          setNewProduct({
                            ...newProduct,
                            inventory: {
                              ...newProduct.inventory!,
                              lowStockAlert: parseInt(e.target.value) || 0,
                            },
                          })
                        }
                        placeholder="5"
                        min="0"
                      />
                    </div>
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
                                {commonDimensionOptions.map((option) => (
                                  <SelectItem
                                    key={option.value}
                                    value={option.value}
                                  >
                                    {option.label}
                                  </SelectItem>
                                ))}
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
                                              ? {
                                                  ...d,
                                                  options: newOptions,
                                                }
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
                                              ? {
                                                  ...d,
                                                  options: newOptions,
                                                }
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
                                        ? {
                                            ...d,
                                            options: newOptions,
                                          }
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
                              id: key, // Add id property
                              _key: key,
                              name: options.join(" / "),
                              dimensions,
                              price: newProduct.basePrice,
                              sku: "",
                              available: true,
                              inventory: {
                                quantity: 0,
                                lowStockAlert: 5,
                                trackQuantity: false,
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
                                  lowStockAlert:
                                    newVariants[index].inventory
                                      ?.lowStockAlert ?? 0,
                                };
                                setNewProduct({
                                  ...newProduct,
                                  variants: newVariants,
                                });
                              }}
                              placeholder="Variant stock quantity"
                            />
                          </div>
                          <div>
                            <Label>Low Stock Alert</Label>
                            <Input
                              type="number"
                              value={variant.inventory?.lowStockAlert ?? 0}
                              min={0}
                              onChange={(e) => {
                                const newVariants = [
                                  ...(newProduct.variants || []),
                                ];
                                newVariants[index].inventory = {
                                  quantity:
                                    newVariants[index].inventory?.quantity ?? 0,
                                  lowStockAlert: parseInt(e.target.value) || 0,
                                };
                                setNewProduct({
                                  ...newProduct,
                                  variants: newVariants,
                                });
                              }}
                              placeholder="Variant low stock alert"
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
            {/* Product Images */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Product Images</h3>
              <MultiImageUpload
                value={newProduct.images}
                onChange={(images) => setNewProduct({ ...newProduct, images })}
                maxImages={10}
                required={true}
                disabled={loading}
              />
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
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowCreateForm(false)}
                >
                  Cancel
                </Button>
              </DialogClose>
              <Button type="submit" disabled={loading}>
                {loading ? "Creating..." : "Create Product"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Product Dialog */}
      <Dialog open={showEditForm} onOpenChange={setShowEditForm}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Product</DialogTitle>
            <DialogDescription>
              Update the details of your product. Click save when you are done.
            </DialogDescription>
          </DialogHeader>
          {editingProduct && (
            <form onSubmit={handleUpdateProduct} className="space-y-8 p-6">
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Product Information</h3>
                <div>
                  <Label htmlFor="edit-title">Product Title</Label>
                  <Input
                    id="edit-title"
                    type="text"
                    value={editingProduct.title}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        title: e.target.value,
                      })
                    }
                    placeholder="e.g. Premium T-Shirt"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="edit-shortDescription">
                    Short Description
                  </Label>
                  <Input
                    id="edit-shortDescription"
                    type="text"
                    value={editingProduct.shortDescription || ""}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        shortDescription: e.target.value,
                      })
                    }
                    placeholder="Brief description for product cards"
                  />
                </div>
                <div>
                  <Label htmlFor="edit-description">Description</Label>
                  <Textarea
                    id="edit-description"
                    value={editingProduct.description || ""}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        description: e.target.value,
                      })
                    }
                    placeholder="Detailed description of the product (supports markdown formatting)"
                    rows={5}
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    You can use markdown formatting: **bold**, *italic*,
                    [links](url), lists, and more.
                  </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="edit-category">Category</Label>
                    <Select
                      value={editingProduct.category}
                      onValueChange={(value) =>
                        setEditingProduct({
                          ...editingProduct,
                          category: value,
                        })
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
                  <div>
                    <Label htmlFor="edit-basePrice">Base Price</Label>
                    <Input
                      id="edit-basePrice"
                      type="number"
                      value={editingProduct.basePrice}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          basePrice: parseInt(e.target.value) || 0,
                        })
                      }
                      placeholder="29.99"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="edit-sku">SKU</Label>
                    <Input
                      id="edit-sku"
                      type="text"
                      value={editingProduct.sku || ""}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          sku: e.target.value,
                        })
                      }
                      placeholder="DEV-TSHIRT-001"
                    />
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="edit-available"
                    checked={editingProduct.available}
                    onCheckedChange={(checked) =>
                      setEditingProduct({
                        ...editingProduct,
                        available: checked as boolean,
                      })
                    }
                  />
                  <Label htmlFor="edit-available">Product Available</Label>
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="edit-featured"
                    checked={editingProduct.featured}
                    onCheckedChange={(checked) =>
                      setEditingProduct({
                        ...editingProduct,
                        featured: checked as boolean,
                      })
                    }
                  />
                  <Label htmlFor="edit-featured">Featured Product</Label>
                </div>
              </div>

              {/* Inventory Management */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Inventory Management</h3>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="edit-trackQuantity"
                    checked={editingProduct.inventory?.trackQuantity}
                    onCheckedChange={(checked) =>
                      setEditingProduct({
                        ...editingProduct,
                        inventory: {
                          ...editingProduct.inventory!,
                          trackQuantity: checked as boolean,
                        },
                      })
                    }
                  />
                  <Label htmlFor="edit-trackQuantity">
                    Track Inventory Quantity
                  </Label>
                </div>
                {editingProduct.inventory?.trackQuantity && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="edit-quantity">Stock Quantity</Label>
                      <Input
                        id="edit-quantity"
                        type="number"
                        value={editingProduct.inventory?.quantity || ""}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            inventory: {
                              ...editingProduct.inventory!,
                              quantity: parseInt(e.target.value) || 0,
                            },
                          })
                        }
                        placeholder="100"
                        min="0"
                      />
                    </div>
                    <div>
                      <Label htmlFor="edit-lowStockAlert">
                        Low Stock Alert
                      </Label>
                      <Input
                        id="edit-lowStockAlert"
                        type="number"
                        value={editingProduct.inventory?.lowStockAlert || ""}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            inventory: {
                              ...editingProduct.inventory!,
                              lowStockAlert: parseInt(e.target.value) || 0,
                            },
                          })
                        }
                        placeholder="5"
                        min="0"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Variants */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Product Variants</h3>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="edit-hasVariants"
                    checked={editingProduct.hasVariants}
                    onCheckedChange={(checked) =>
                      setEditingProduct({
                        ...editingProduct,
                        hasVariants: checked as boolean,
                      })
                    }
                  />
                  <Label htmlFor="edit-hasVariants">
                    This product has variants (e.g., size, color)
                  </Label>
                </div>

                {editingProduct.hasVariants && (
                  <div className="space-y-4 border-t pt-4">
                    {/* Variant Dimensions */}
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <Label>Variant Dimensions</Label>
                        <Button
                          type="button"
                          size="sm"
                          onClick={() => {
                            const newDimensions = [
                              ...(editingProduct.variantDimensions || []),
                              { name: "", options: [] },
                            ];
                            setEditingProduct({
                              ...editingProduct,
                              variantDimensions: newDimensions,
                            });
                          }}
                        >
                          <Plus className="w-4 h-4 mr-2" />
                          Add Dimension
                        </Button>
                      </div>

                      {editingProduct.variantDimensions?.map(
                        (dimension, dimIndex) => (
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
                                    editingProduct.variantDimensions?.filter(
                                      (_, i) => i !== dimIndex
                                    );
                                  setEditingProduct({
                                    ...editingProduct,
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
                                      editingProduct.variantDimensions?.map(
                                        (d, i) =>
                                          i === dimIndex
                                            ? { ...d, name: value }
                                            : d
                                      );
                                    setEditingProduct({
                                      ...editingProduct,
                                      variantDimensions: newDimensions,
                                    });
                                  }}
                                >
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select dimension type" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {commonDimensionOptions.map((option) => (
                                      <SelectItem
                                        key={option.value}
                                        value={option.value}
                                      >
                                        {option.label}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </div>
                              <div>
                                <Label>Options</Label>
                                <div className="space-y-2">
                                  {dimension.options.map(
                                    (option, optionIndex) => (
                                      <div
                                        key={optionIndex}
                                        className="flex items-center gap-2"
                                      >
                                        <Input
                                          value={option}
                                          onChange={(e) => {
                                            const newOptions = [
                                              ...dimension.options,
                                            ];
                                            newOptions[optionIndex] =
                                              e.target.value;
                                            const newDimensions =
                                              editingProduct.variantDimensions?.map(
                                                (d, i) =>
                                                  i === dimIndex
                                                    ? {
                                                        ...d,
                                                        options: newOptions,
                                                      }
                                                    : d
                                              );
                                            setEditingProduct({
                                              ...editingProduct,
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
                                              editingProduct.variantDimensions?.map(
                                                (d, i) =>
                                                  i === dimIndex
                                                    ? {
                                                        ...d,
                                                        options: newOptions,
                                                      }
                                                    : d
                                              );
                                            setEditingProduct({
                                              ...editingProduct,
                                              variantDimensions: newDimensions,
                                            });
                                          }}
                                        >
                                          <X className="w-4 h-4" />
                                        </Button>
                                      </div>
                                    )
                                  )}
                                  <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    onClick={() => {
                                      const newOptions = [
                                        ...dimension.options,
                                        "",
                                      ];
                                      const newDimensions =
                                        editingProduct.variantDimensions?.map(
                                          (d, i) =>
                                            i === dimIndex
                                              ? {
                                                  ...d,
                                                  options: newOptions,
                                                }
                                              : d
                                        );
                                      setEditingProduct({
                                        ...editingProduct,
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
                        )
                      )}
                    </div>

                    {/* Variant Generation */}
                    <div className="border-t pt-4">
                      <Button
                        type="button"
                        onClick={() => {
                          const allOptions =
                            editingProduct.variantDimensions?.reduce(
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
                              editingProduct.variantDimensions?.forEach(
                                (dim, i) => {
                                  if (dim.name) {
                                    dimensions[dim.name] = options[i];
                                  }
                                }
                              );
                              const key = Math.random()
                                .toString(36)
                                .substr(2, 9);
                              return {
                                id: key, // Add id property
                                _key: key,
                                name: options.join(" / "),
                                dimensions,
                                price: editingProduct.basePrice,
                                sku: "",
                                available: true,
                                inventory: {
                                  quantity: 0,
                                  lowStockAlert: 5,
                                  trackQuantity: false,
                                },
                              };
                            }
                          );

                          setEditingProduct({
                            ...editingProduct,
                            variants: newVariants,
                          });
                        }}
                      >
                        Generate Variants
                      </Button>
                    </div>

                    {/* Individual Variants */}
                    <div className="space-y-4">
                      {editingProduct.variants?.map((variant, index) => (
                        <div
                          key={variant._key || index}
                          className="border rounded-md p-3 space-y-3 bg-gray-50"
                        >
                          <div className="flex justify-between items-center">
                            <span className="font-medium">{variant.name}</span>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                const newVariants =
                                  editingProduct.variants?.filter(
                                    (_, i) => i !== index
                                  );
                                setEditingProduct({
                                  ...editingProduct,
                                  variants: newVariants,
                                });
                              }}
                            >
                              <X className="w-4 h-4" />
                            </Button>
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <Label>Price</Label>
                              <Input
                                type="number"
                                value={variant.price || ""}
                                onChange={(e) => {
                                  const newVariants = [
                                    ...(editingProduct.variants || []),
                                  ];
                                  newVariants[index].price =
                                    parseInt(e.target.value) || 0;
                                  setEditingProduct({
                                    ...editingProduct,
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
                                    ...(editingProduct.variants || []),
                                  ];
                                  newVariants[index].sku = e.target.value;
                                  setEditingProduct({
                                    ...editingProduct,
                                    variants: newVariants,
                                  });
                                }}
                                placeholder="Variant SKU"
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
                    const newSpecifications = [
                      ...(editingProduct.specifications || []),
                      {
                        _key: Math.random().toString(36).substr(2, 9),
                        name: "",
                        value: "",
                      },
                    ];
                    setEditingProduct({
                      ...editingProduct,
                      specifications: newSpecifications,
                    });
                  }}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Specification
                </Button>
                {editingProduct.specifications?.map((spec, index) => {
                  const specWithKey = spec as {
                    _key?: string;
                    name: string;
                    value: string;
                  };
                  return (
                    <div
                      key={specWithKey._key || index}
                      className="flex items-center gap-2"
                    >
                      <Input
                        value={specWithKey.name}
                        onChange={(e) => {
                          const newSpecifications = [
                            ...(editingProduct.specifications || []),
                          ];
                          newSpecifications[index].name = e.target.value;
                          setEditingProduct({
                            ...editingProduct,
                            specifications: newSpecifications,
                          });
                        }}
                        placeholder="Specification name"
                      />
                      <Input
                        value={specWithKey.value}
                        onChange={(e) => {
                          const newSpecifications = [
                            ...(editingProduct.specifications || []),
                          ];
                          newSpecifications[index].value = e.target.value;
                          setEditingProduct({
                            ...editingProduct,
                            specifications: newSpecifications,
                          });
                        }}
                        placeholder="Specification value"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          const newSpecifications =
                            editingProduct.specifications?.filter(
                              (_, i) => i !== index
                            );
                          setEditingProduct({
                            ...editingProduct,
                            specifications: newSpecifications,
                          });
                        }}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  );
                })}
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
                        ...(editingProduct.tags || []),
                        e.currentTarget.value,
                      ];
                      setEditingProduct({ ...editingProduct, tags: newTags });
                      e.currentTarget.value = "";
                    }
                  }}
                />
                <div className="flex flex-wrap gap-2">
                  {editingProduct.tags?.map((tag, index) => (
                    <Badge key={index} variant="secondary">
                      {tag}
                      <button
                        type="button"
                        className="ml-2"
                        onClick={() => {
                          const newTags = editingProduct.tags?.filter(
                            (_, i) => i !== index
                          );
                          setEditingProduct({
                            ...editingProduct,
                            tags: newTags,
                          });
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
                    value={editingProduct.seoTitle || ""}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        seoTitle: e.target.value,
                      })
                    }
                    placeholder="SEO friendly title"
                  />
                </div>
                <div>
                  <Label>SEO Description</Label>
                  <Textarea
                    value={editingProduct.seoDescription || ""}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        seoDescription: e.target.value,
                      })
                    }
                    placeholder="SEO friendly description"
                  />
                </div>
              </div>

              {/* Product Images */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Product Images</h3>
                <MultiImageUpload
                  value={
                    editingProduct.images?.map((img) => ({
                      ...img,
                      alt: img.alt || "",
                      caption: img.caption || "",
                    })) || []
                  }
                  onChange={(images) =>
                    setEditingProduct({ ...editingProduct, images })
                  }
                  maxImages={10}
                  required={true}
                  disabled={loading}
                />
              </div>

              <DialogFooter>
                <DialogClose asChild>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setEditingProduct(null)}
                  >
                    Cancel
                  </Button>
                </DialogClose>
                <Button type="submit" disabled={loading}>
                  {loading ? "Saving..." : "Save Changes"}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredProducts.map((product) => (
            <div
              key={product.id}
              className="bg-white rounded-lg shadow-md overflow-hidden transition-shadow duration-300 hover:shadow-xl flex flex-col"
            >
              <div className="relative">
                {product.images && product.images.length > 0 ? (
                  <Image
                    src={product.images[0].src}
                    alt={product.title}
                    width={400}
                    height={300}
                    className="w-full h-48 object-cover"
                  />
                ) : (
                  <div className="w-full h-48 bg-gray-200 flex items-center justify-center">
                    <Package className="w-12 h-12 text-gray-400" />
                  </div>
                )}
                {product.featured && (
                  <button
                    onClick={() =>
                      handleToggleFeatured(product.id, product.featured)
                    }
                    className="absolute top-2 right-2 bg-yellow-400 text-white p-1 rounded-full hover:bg-yellow-500 transition-colors"
                    title="Featured Product"
                  >
                    <Star className="w-4 h-4" />
                  </button>
                )}
              </div>
              <div className="p-4 flex-grow flex flex-col">
                <h3 className="text-lg font-semibold text-gray-800 truncate">
                  {product.title}
                </h3>
                {product.shortDescription && (
                  <p className="text-sm text-gray-500 mt-1 h-10 overflow-hidden">
                    {product.shortDescription}
                  </p>
                )}
                <div className="mt-2">
                  <Badge variant="outline">{product.category}</Badge>
                </div>

                <div className="mt-4 pt-4 border-t border-gray-200 flex-grow flex flex-col justify-end">
                  <div className="flex justify-between items-center">
                    <p className="text-lg font-bold text-gray-900">
                      {formatPriceRange(product)}
                    </p>
                    <div className="flex items-center">
                      <Badge
                        variant={
                          product.available ? "secondary" : "destructive"
                        }
                      >
                        {product.available ? "Available" : "Unavailable"}
                      </Badge>
                    </div>
                  </div>

                  <div className="mt-4 flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        asChild
                        className="flex-1"
                      >
                        <Link
                          href={`/sites/${site?.subdomain}/products/${product.slug}`}
                          target="_blank"
                        >
                          <Eye className="w-4 h-4 mr-2" />
                          View
                        </Link>
                      </Button>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEditClick(product)}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          handleDeleteProduct(product.id, product.title)
                        }
                      >
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
