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
  Plus,
  Edit,
  Trash2,
  Eye,
  ArrowLeft,
  Search,
  Filter,
  Star,
  Package,
  X,
  //   Upload,
  //   ImagePlus,
  //   Settings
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
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [categories, setCategories] = useState<
    Array<{ name: string; slug: string; count: number }>
  >([]);

  // Create product form state
  const [newProduct, setNewProduct] = useState<ProductFormData>({
    siteId,
    title: "",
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

      // Load categories
      const categoriesData = await builderAPI.getProductCategories(siteId);
      setCategories(categoriesData);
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

      // API now handles price conversion to cents, so send as-is
      const productData = {
        ...newProduct,
        variants: newProduct.variants?.map((variant) => ({
          ...variant,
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

  const resetForm = () => {
    setNewProduct({
      siteId,
      title: "",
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

  // const addVariant = () => {
  //   setNewProduct((prev) => ({
  //     ...prev,
  //     variants: [
  //       ...(prev.variants || []),
  //       {
  //         name: "",
  //         dimensions: {},
  //         price: undefined,
  //         sku: "",
  //         available: true,
  //         inventory: {
  //           quantity: 0,
  //           lowStockAlert: 5,
  //         },
  //       },
  //     ],
  //   }));
  // };

  const removeVariant = (index: number) => {
    setNewProduct((prev) => ({
      ...prev,
      variants: prev.variants?.filter((_, i) => i !== index) || [],
    }));
  };

  const updateVariant = (
    index: number,
    field: string,
    value:
      | string
      | number
      | boolean
      | { quantity?: number; lowStockAlert?: number }
  ) => {
    setNewProduct((prev) => ({
      ...prev,
      variants:
        prev.variants?.map((variant, i) =>
          i === index ? { ...variant, [field]: value } : variant
        ) || [],
    }));
  };

  const addSpecification = () => {
    setNewProduct((prev) => ({
      ...prev,
      specifications: [...(prev.specifications || []), { name: "", value: "" }],
    }));
  };

  const removeSpecification = (index: number) => {
    setNewProduct((prev) => ({
      ...prev,
      specifications: prev.specifications?.filter((_, i) => i !== index) || [],
    }));
  };

  const updateSpecification = (index: number, field: string, value: string) => {
    setNewProduct((prev) => ({
      ...prev,
      specifications:
        prev.specifications?.map((spec, i) =>
          i === index ? { ...spec, [field]: value } : spec
        ) || [],
    }));
  };

  const addTag = (tag: string) => {
    if (tag.trim() && !newProduct.tags?.includes(tag.trim())) {
      setNewProduct((prev) => ({
        ...prev,
        tags: [...(prev.tags || []), tag.trim()],
      }));
    }
  };

  const removeTag = (tagToRemove: string) => {
    setNewProduct((prev) => ({
      ...prev,
      tags: prev.tags?.filter((tag) => tag !== tagToRemove) || [],
    }));
  };

  // Filter products based on search and category
  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.sku?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory =
      selectedCategory === "all" || product.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  if (!user) {
    router.push("/auth/signin");
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-4">
              <Link href={`/dashboard/sites/${siteId}`}>
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Site
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-semibold text-gray-900">
                  Products
                </h1>
                <p className="text-sm text-gray-600">{site?.title}</p>
              </div>
            </div>
            <Button
              onClick={() => setShowCreateForm(true)}
              className="flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Add Product
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
            {error}
          </div>
        )}

        {/* Create Product Form Modal */}
        {showCreateForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-semibold">Create New Product</h2>
                  <Button
                    onClick={() => setShowCreateForm(false)}
                    variant="ghost"
                    size="sm"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>

                <form onSubmit={handleCreateProduct} className="space-y-6">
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
                            setNewProduct({
                              ...newProduct,
                              title: e.target.value,
                            })
                          }
                          placeholder="Developer T-Shirt"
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
                    </div>

                    <div>
                      <Label htmlFor="shortDescription">
                        Short Description
                      </Label>
                      <Input
                        id="shortDescription"
                        type="text"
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
                      <Label htmlFor="description">Full Description</Label>
                      <Textarea
                        id="description"
                        value={newProduct.description}
                        onChange={(e) =>
                          setNewProduct({
                            ...newProduct,
                            description: e.target.value,
                          })
                        }
                        placeholder="Comfortable cotton t-shirt perfect for long coding sessions..."
                        rows={4}
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="basePrice">Base Price in cents *</Label>
                        <Input
                          id="basePrice"
                          type="number"
                          step="1"
                          value={newProduct.basePrice || ""}
                          onChange={(e) =>
                            setNewProduct({
                              ...newProduct,
                              basePrice: Math.round(
                                parseFloat(e.target.value) || 0
                              ),
                            })
                          }
                          placeholder="2999 for $29.99"
                          required
                        />
                      </div>

                      <div>
                        <Label htmlFor="sku">SKU</Label>
                        <Input
                          id="sku"
                          type="text"
                          value={newProduct.sku}
                          onChange={(e) =>
                            setNewProduct({
                              ...newProduct,
                              sku: e.target.value,
                            })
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
                    <h3 className="text-lg font-medium">
                      Inventory Management
                    </h3>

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
                      <Label htmlFor="trackQuantity">
                        Track Inventory Quantity
                      </Label>
                    </div>

                    {newProduct.inventory?.trackQuantity && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="quantity">Stock Quantity</Label>
                          <Input
                            id="quantity"
                            type="number"
                            value={newProduct.inventory?.quantity || ""}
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
                            value={newProduct.inventory?.lowStockAlert || ""}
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
                        This product has variants (sizes, colors, etc.)
                      </Label>
                    </div>

                    {newProduct.hasVariants && (
                      <div className="space-y-4">
                        {/* Variant Dimensions */}
                        <div className="space-y-3">
                          <div className="flex justify-between items-center">
                            <Label>Variant Dimensions</Label>
                            <Button
                              type="button"
                              onClick={() => {
                                setNewProduct((prev) => ({
                                  ...prev,
                                  variantDimensions: [
                                    ...prev.variantDimensions,
                                    { name: "", options: [] },
                                  ],
                                }));
                              }}
                              size="sm"
                            >
                              <Plus className="w-4 h-4 mr-2" />
                              Add Dimension
                            </Button>
                          </div>

                          {newProduct.variantDimensions.map(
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
                                    onClick={() => {
                                      setNewProduct((prev) => ({
                                        ...prev,
                                        variantDimensions:
                                          prev.variantDimensions.filter(
                                            (_, i) => i !== dimIndex
                                          ),
                                      }));
                                    }}
                                    variant="ghost"
                                    size="sm"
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
                                        setNewProduct((prev) => ({
                                          ...prev,
                                          variantDimensions:
                                            prev.variantDimensions.map((d, i) =>
                                              i === dimIndex
                                                ? { ...d, name: value }
                                                : d
                                            ),
                                        }));
                                      }}
                                    >
                                      <SelectTrigger>
                                        <SelectValue placeholder="Select dimension type" />
                                      </SelectTrigger>
                                      <SelectContent>
                                        {commonDimensionOptions.map(
                                          (option) => (
                                            <SelectItem
                                              key={option.value}
                                              value={option.value}
                                            >
                                              {option.label}
                                            </SelectItem>
                                          )
                                        )}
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
                                                setNewProduct((prev) => ({
                                                  ...prev,
                                                  variantDimensions:
                                                    prev.variantDimensions.map(
                                                      (d, i) =>
                                                        i === dimIndex
                                                          ? {
                                                              ...d,
                                                              options:
                                                                newOptions,
                                                            }
                                                          : d
                                                    ),
                                                }));
                                              }}
                                              placeholder={`${dimension.name} option`}
                                              className="flex-1"
                                            />
                                            <Button
                                              type="button"
                                              onClick={() => {
                                                const newOptions =
                                                  dimension.options.filter(
                                                    (_, i) => i !== optionIndex
                                                  );
                                                setNewProduct((prev) => ({
                                                  ...prev,
                                                  variantDimensions:
                                                    prev.variantDimensions.map(
                                                      (d, i) =>
                                                        i === dimIndex
                                                          ? {
                                                              ...d,
                                                              options:
                                                                newOptions,
                                                            }
                                                          : d
                                                    ),
                                                }));
                                              }}
                                              variant="ghost"
                                              size="sm"
                                            >
                                              <X className="w-4 h-4" />
                                            </Button>
                                          </div>
                                        )
                                      )}
                                      <Button
                                        type="button"
                                        onClick={() => {
                                          setNewProduct((prev) => ({
                                            ...prev,
                                            variantDimensions:
                                              prev.variantDimensions.map(
                                                (d, i) =>
                                                  i === dimIndex
                                                    ? {
                                                        ...d,
                                                        options: [
                                                          ...d.options,
                                                          "",
                                                        ],
                                                      }
                                                    : d
                                              ),
                                          }));
                                        }}
                                        size="sm"
                                        variant="outline"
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

                        {/* Individual Variants per Dimension */}
                        {newProduct.variantDimensions.length > 0 &&
                          newProduct.variantDimensions.every(
                            (d) => d.name && d.options.length > 0
                          ) && (
                            <div className="space-y-4">
                              <Label>Product Variants</Label>

                              {newProduct.variantDimensions.map(
                                (dimension, dimIndex) => (
                                  <div
                                    key={dimIndex}
                                    className="border rounded-md p-4 space-y-3"
                                  >
                                    <div className="flex justify-between items-center">
                                      <span className="font-medium">
                                        {dimension.name} Variants
                                      </span>
                                      <Button
                                        type="button"
                                        onClick={() => {
                                          // Add variants for all options in this dimension that don't exist yet
                                          const existingVariants =
                                            newProduct.variants?.filter(
                                              (v) =>
                                                v.dimensions &&
                                                v.dimensions[dimension.name]
                                            ) || [];
                                          const existingOptions =
                                            existingVariants.map(
                                              (v) =>
                                                v.dimensions![dimension.name]
                                            );

                                          const newVariants = dimension.options
                                            .filter(
                                              (option) =>
                                                !existingOptions.includes(
                                                  option
                                                )
                                            )
                                            .map((option) => ({
                                              name: option,
                                              dimensions: {
                                                [dimension.name]: option,
                                              },
                                              price: undefined,
                                              sku: "",
                                              available: true,
                                              inventory: {
                                                quantity: 0,
                                                lowStockAlert: 5,
                                              },
                                            }));

                                          setNewProduct((prev) => ({
                                            ...prev,
                                            variants: [
                                              ...(prev.variants || []),
                                              ...newVariants,
                                            ],
                                          }));
                                        }}
                                        size="sm"
                                        disabled={
                                          dimension.options.length === 0
                                        }
                                      >
                                        <Plus className="w-4 h-4 mr-2" />
                                        Add All {dimension.name} Variants
                                      </Button>
                                    </div>

                                    {/* Show variants for this dimension */}
                                    {newProduct.variants
                                      ?.filter(
                                        (variant) =>
                                          variant.dimensions &&
                                          variant.dimensions[dimension.name]
                                      )
                                      .map((variant) => {
                                        const globalIndex =
                                          newProduct.variants?.findIndex(
                                            (v) => v === variant
                                          ) || 0;
                                        return (
                                          <div
                                            key={globalIndex}
                                            className="border rounded-md p-3 space-y-3 bg-gray-50"
                                          >
                                            <div className="flex justify-between items-center">
                                              <span className="font-medium">
                                                {
                                                  variant.dimensions?.[
                                                    dimension.name
                                                  ]
                                                }{" "}
                                                - {dimension.name}
                                              </span>
                                              <Button
                                                type="button"
                                                onClick={() =>
                                                  removeVariant(globalIndex)
                                                }
                                                variant="ghost"
                                                size="sm"
                                              >
                                                <X className="w-4 h-4" />
                                              </Button>
                                            </div>

                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                              <div>
                                                <Label>SKU</Label>
                                                <Input
                                                  value={variant.sku}
                                                  onChange={(e) =>
                                                    updateVariant(
                                                      globalIndex,
                                                      "sku",
                                                      e.target.value
                                                    )
                                                  }
                                                  placeholder={`${dimension.name.toUpperCase()}-SKU`}
                                                />
                                              </div>

                                              <div className="flex items-center space-x-2">
                                                <Checkbox
                                                  checked={variant.available}
                                                  onCheckedChange={(checked) =>
                                                    updateVariant(
                                                      globalIndex,
                                                      "available",
                                                      checked
                                                    )
                                                  }
                                                />
                                                <Label>Available</Label>
                                              </div>
                                            </div>

                                            <div className="flex items-center space-x-4">
                                              <div className="flex items-center space-x-2">
                                                <Label>Stock:</Label>
                                                <Input
                                                  type="number"
                                                  value={
                                                    variant.inventory
                                                      ?.quantity || ""
                                                  }
                                                  onChange={(e) =>
                                                    updateVariant(
                                                      globalIndex,
                                                      "inventory",
                                                      {
                                                        ...variant.inventory,
                                                        quantity:
                                                          parseInt(
                                                            e.target.value
                                                          ) || 0,
                                                      }
                                                    )
                                                  }
                                                  placeholder="10"
                                                  className="w-20"
                                                  min="0"
                                                />
                                              </div>
                                            </div>
                                          </div>
                                        );
                                      })}
                                  </div>
                                )
                              )}
                            </div>
                          )}
                      </div>
                    )}
                  </div>

                  {/* Specifications */}
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <h3 className="text-lg font-medium">
                        Product Specifications
                      </h3>
                      <Button
                        type="button"
                        onClick={addSpecification}
                        size="sm"
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        Add Specification
                      </Button>
                    </div>

                    {newProduct.specifications?.map((spec, index) => (
                      <div key={index} className="flex items-center space-x-3">
                        <Input
                          value={spec.name}
                          onChange={(e) =>
                            updateSpecification(index, "name", e.target.value)
                          }
                          placeholder="Material"
                          className="flex-1"
                        />
                        <Input
                          value={spec.value}
                          onChange={(e) =>
                            updateSpecification(index, "value", e.target.value)
                          }
                          placeholder="100% Cotton"
                          className="flex-1"
                        />
                        <Button
                          type="button"
                          onClick={() => removeSpecification(index)}
                          variant="ghost"
                          size="sm"
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                  </div>

                  {/* Tags */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-medium">Product Tags</h3>

                    <div>
                      <Label htmlFor="tags">
                        Add Tags (press Enter to add)
                      </Label>
                      <Input
                        id="tags"
                        type="text"
                        placeholder="developer, cotton, comfortable"
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            addTag(e.currentTarget.value);
                            e.currentTarget.value = "";
                          }
                        }}
                      />
                    </div>

                    {newProduct.tags && newProduct.tags.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {newProduct.tags.map((tag, index) => (
                          <Badge
                            key={index}
                            variant="secondary"
                            className="flex items-center gap-1"
                          >
                            {tag}
                            <Button
                              type="button"
                              onClick={() => removeTag(tag)}
                              variant="ghost"
                              size="sm"
                              className="h-4 w-4 p-0 hover:bg-transparent"
                            >
                              <X className="w-3 h-3" />
                            </Button>
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Product Images */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-medium">Product Images</h3>
                    <MultiImageUpload
                      value={newProduct.images}
                      onChange={(images) =>
                        setNewProduct({ ...newProduct, images })
                      }
                      maxImages={10}
                      required={true}
                      disabled={loading}
                    />
                  </div>

                  {/* SEO */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-medium">SEO Settings</h3>

                    <div>
                      <Label htmlFor="seoTitle">
                        SEO Title (max 60 characters)
                      </Label>
                      <Input
                        id="seoTitle"
                        type="text"
                        value={newProduct.seoTitle}
                        onChange={(e) =>
                          setNewProduct({
                            ...newProduct,
                            seoTitle: e.target.value,
                          })
                        }
                        placeholder="Developer T-Shirt - Comfortable Coding Apparel"
                        maxLength={60}
                      />
                    </div>

                    <div>
                      <Label htmlFor="seoDescription">
                        SEO Description (max 160 characters)
                      </Label>
                      <Textarea
                        id="seoDescription"
                        value={newProduct.seoDescription}
                        onChange={(e) =>
                          setNewProduct({
                            ...newProduct,
                            seoDescription: e.target.value,
                          })
                        }
                        placeholder="Comfortable cotton t-shirt perfect for long coding sessions. Made with premium materials..."
                        maxLength={160}
                        rows={3}
                      />
                    </div>
                  </div>

                  {/* Form Actions */}
                  <div className="flex justify-end space-x-3 pt-6 border-t">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setShowCreateForm(false)}
                    >
                      Cancel
                    </Button>
                    <Button type="submit" disabled={loading}>
                      {loading ? "Creating..." : "Create Product"}
                    </Button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Product List */}
        <div className="space-y-6">
          {/* Filters */}
          <div className="bg-white p-4 rounded-lg shadow-sm">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Input
                    placeholder="Search products..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-gray-500" />
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-md text-sm"
                >
                  <option value="all">All Categories</option>
                  {categories.map((category) => (
                    <option key={category.slug} value={category.slug}>
                      {category.name} ({category.count})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Products Grid */}
          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-2 text-gray-600">Loading products...</p>
            </div>
          ) : filteredProducts.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredProducts.map((product) => (
                <div
                  key={product._id}
                  className="bg-white rounded-lg shadow-sm border overflow-hidden hover:shadow-md transition-shadow"
                >
                  <div className="aspect-square bg-gray-100 relative">
                    {product.images && product.images.length > 0 ? (
                      <Image
                        src={
                          product.images[0].src || "/api/placeholder/400/400"
                        }
                        alt={product.images[0].alt || product.title}
                        fill
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex items-center justify-center h-full">
                        <Package className="h-12 w-12 text-gray-400" />
                      </div>
                    )}
                    {product.featured && (
                      <div className="absolute top-2 right-2">
                        <Badge variant="default">
                          <Star className="w-3 h-3 mr-1" />
                          Featured
                        </Badge>
                      </div>
                    )}
                  </div>

                  <div className="p-4">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-medium text-gray-900 truncate">
                        {product.title}
                      </h3>
                      <Button
                        onClick={() =>
                          handleToggleFeatured(product._id, product.featured)
                        }
                        variant="ghost"
                        size="sm"
                        className="p-1 h-6 w-6"
                      >
                        <Star
                          className={`h-4 w-4 ${
                            product.featured
                              ? "fill-yellow-400 text-yellow-400"
                              : "text-gray-400"
                          }`}
                        />
                      </Button>
                    </div>

                    <p className="text-sm text-gray-600 capitalize mb-2">
                      {product.category?.replace("-", " ")} •{" "}
                      {formatPriceRange(product)}
                    </p>

                    {product.shortDescription && (
                      <p className="text-sm text-gray-500 mb-3 line-clamp-2">
                        {product.shortDescription}
                      </p>
                    )}

                    {product.hasVariants && product.variants && (
                      <div className="mb-3">
                        <p className="text-xs text-gray-500 mb-1">
                          {product.variants.length} variant
                          {product.variants.length !== 1 ? "s" : ""}
                        </p>
                        <div className="flex flex-wrap gap-1">
                          {product.variants
                            .slice(0, 3)
                            .map((variant, index) => (
                              <Badge
                                key={index}
                                variant="outline"
                                className="text-xs"
                              >
                                {variant.name}
                              </Badge>
                            ))}
                          {product.variants.length > 3 && (
                            <Badge variant="outline" className="text-xs">
                              +{product.variants.length - 3} more
                            </Badge>
                          )}
                        </div>
                      </div>
                    )}

                    <div className="flex justify-between items-center pt-3 border-t">
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-xs px-2 py-1 rounded-full ${
                            product.available
                              ? "bg-green-100 text-green-800"
                              : "bg-red-100 text-red-800"
                          }`}
                        >
                          {product.available ? "Available" : "Unavailable"}
                        </span>
                      </div>

                      <div className="flex items-center gap-1">
                        <Button
                          onClick={() =>
                            router.push(
                              `/${site?.subdomain}/products/${product.slug.current}`
                            )
                          }
                          variant="ghost"
                          size="sm"
                          title="View Product"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          onClick={() =>
                            console.log("Edit product:", product._id)
                          }
                          variant="ghost"
                          size="sm"
                          title="Edit Product"
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          onClick={() =>
                            handleDeleteProduct(product._id, product.title)
                          }
                          variant="ghost"
                          size="sm"
                          title="Delete Product"
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No products found
              </h3>
              <p className="text-gray-600 mb-4">
                {searchQuery || selectedCategory !== "all"
                  ? "Try adjusting your search or filters"
                  : "Get started by creating your first product"}
              </p>
              {!searchQuery && selectedCategory === "all" && (
                <Button onClick={() => setShowCreateForm(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  Create Your First Product
                </Button>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
