"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import {
  Loader2,
  Store,
  Package,
  ShoppingBag,
  Upload,
  Plus,
} from "lucide-react";
import ShopsTab from "./_components/ShopsTab";
import CatalogTab from "./_components/CatalogTab";
import ProductsTab from "./_components/ProductsTab";
import UploadsTab from "./_components/UploadsTab";
import CreateTab from "./_components/CreateTab";
import PrintProvidersTab from "./_components/PrintProvidersTab";
import {
  PrintifyShop,
  PrintifyBlueprint,
  PrintifyProduct,
  PrintifyUpload,
  PrintifyProvider,
  PrintifyBlueprintDetails,
  PrintifyProductDetails,
  PrintifyVariant,
  PrintifyImage,
} from "./_components/types";

// Database Product type (matching the Prisma schema)
interface DatabaseProduct {
  id: string;
  siteId: string;
  title: string;
  slug: string;
  shortDescription?: string;
  description?: string;
  basePrice: number; // in cents
  images: Array<{
    src: string;
    alt?: string;
    caption?: string;
  }>;
  category: string;
  sku?: string;
  available: boolean;
  inventory?: {
    trackQuantity: boolean;
    quantity?: number;
    lowStockAlert?: number;
  };
  hasVariants: boolean;
  variantDimensions?: Array<{
    name: string;
    options: string[];
  }>;
  variants?: Array<{
    id?: string;
    name: string;
    dimensions: Record<string, string>;
    price?: number; // in cents
    sku?: string;
    available?: boolean;
    images?: Array<{
      src: string;
      alt?: string;
    }>;
    inventory?: {
      quantity: number;
    };
  }>;
  specifications?: Array<{
    name: string;
    value: string;
  }>;
  featured: boolean;
  tags?: string[];
  seoTitle?: string;
  seoDescription?: string;
  createdAt: string;
  updatedAt: string;
  site?: {
    subdomain: string;
    title: string;
  };
}

// User Site type
interface UserSite {
  id: string;
  subdomain: string;
  title: string;
  template: string;
  isPublished: boolean;
}

export default function PrintifyTestPage() {
  const [shops, setShops] = useState<PrintifyShop[]>([]);
  const [blueprints, setBlueprints] = useState<PrintifyBlueprint[]>([]);
  const [_products, setProducts] = useState<PrintifyProduct[]>([]);
  const [uploads, setUploads] = useState<PrintifyUpload[]>([]);
  const [selectedShop, setSelectedShop] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<
    "shops" | "catalog" | "products" | "uploads" | "create" | "print-providers"
  >("shops");

  // Database products and sites for the Products tab
  const [dbProducts, setDbProducts] = useState<DatabaseProduct[]>([]);
  const [userSites, setUserSites] = useState<UserSite[]>([]);
  const [selectedSite, setSelectedSite] = useState<string | null>(null);
  const [selectedDbProduct, setSelectedDbProduct] =
    useState<DatabaseProduct | null>(null);

  // Catalog search and pagination
  const [catalogSearch, setCatalogSearch] = useState("");
  const [catalogPage, setCatalogPage] = useState(1);
  const [catalogTotal, setCatalogTotal] = useState(0);
  const [catalogPerPage, _setCatalogPerPage] = useState(20);
  const [allBlueprints, setAllBlueprints] = useState<PrintifyBlueprint[]>([]);
  const [printProviders, setPrintProviders] = useState<PrintifyProvider[]>([]);
  const [selectedBlueprint, setSelectedBlueprint] =
    useState<PrintifyBlueprint | null>(null);
  const [blueprintDetails, setBlueprintDetails] =
    useState<PrintifyBlueprintDetails | null>(null);
  const [selectedProduct, setSelectedProduct] =
    useState<PrintifyProduct | null>(null);
  const [productDetails, setProductDetails] =
    useState<PrintifyProductDetails | null>(null);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadImageUrl, setUploadImageUrl] = useState<string>("");
  const [uploadProgress, setUploadProgress] = useState<string>("");

  // Initial data fetch
  useEffect(() => {
    fetchShops();
    fetchCatalog();
    fetchUploads();
    fetchPrintProviders();
    fetchUserSites();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Fetch user sites
  const fetchUserSites = async () => {
    try {
      const response = await fetch("/api/builder");
      if (!response.ok) throw new Error("Failed to fetch user sites");
      const data = await response.json();
      setUserSites(data);
    } catch (err) {
      console.error("Error fetching user sites:", err);
      setUserSites([]);
    }
  };

  // Fetch user products from database
  const fetchUserProducts = async (siteId?: string) => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (siteId) {
        params.append("siteId", siteId);
      }

      const response = await fetch(`/api/user-products?${params}`);
      if (!response.ok) throw new Error("Failed to fetch user products");
      const data = await response.json();
      setDbProducts(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to fetch user products"
      );
      setDbProducts([]);
    } finally {
      setLoading(false);
    }
  };

  // Delete user product
  const deleteUserProduct = async (productId: string) => {
    if (!confirm("Are you sure you want to delete this product?")) {
      return;
    }

    try {
      const response = await fetch(
        `/api/user-products?productId=${productId}`,
        {
          method: "DELETE",
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to delete product");
      }

      // Refresh the products list
      fetchUserProducts(selectedSite || undefined);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete product");
    }
  };

  // Fetch shops
  const fetchShops = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/printify/shops");
      if (!response.ok) throw new Error("Failed to fetch shops");
      const data = await response.json();
      setShops(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch shops");
    } finally {
      setLoading(false);
    }
  };

  // Fetch catalog blueprints with search and pagination
  const fetchCatalog = async (page = 1, search = "") => {
    setLoading(true);
    setError(null);
    try {
      // If we have a search term, fetch from API with search
      if (search) {
        const params = new URLSearchParams({
          search,
        });

        const response = await fetch(`/api/printify/catalog?${params}`);
        if (!response.ok) throw new Error("Failed to fetch catalog");
        const data = await response.json();

        console.log("Catalog API response (search):", data);

        // Handle search response
        if (data && Array.isArray(data.data)) {
          setAllBlueprints(data.data);
          setCatalogTotal(data.data.length);
        } else if (Array.isArray(data)) {
          setAllBlueprints(data);
          setCatalogTotal(data.length);
        } else {
          setAllBlueprints([]);
          setCatalogTotal(0);
        }
      } else {
        // If no search, fetch all blueprints (only once)
        if (allBlueprints.length === 0) {
          const response = await fetch("/api/printify/catalog");
          if (!response.ok) throw new Error("Failed to fetch catalog");
          const data = await response.json();

          console.log("Catalog API response (all):", data);

          if (data && Array.isArray(data.data)) {
            setAllBlueprints(data.data);
            setCatalogTotal(data.data.length);
          } else if (Array.isArray(data)) {
            setAllBlueprints(data);
            setCatalogTotal(data.length);
          } else {
            setAllBlueprints([]);
            setCatalogTotal(0);
          }
        }
      }

      // Apply client-side pagination
      const startIndex = (page - 1) * catalogPerPage;
      const endIndex = startIndex + catalogPerPage;
      const paginatedBlueprints = allBlueprints.slice(startIndex, endIndex);

      setBlueprints(paginatedBlueprints);
      setCatalogPage(page);

      console.log(
        "Client-side pagination - Page:",
        page,
        "Items on page:",
        paginatedBlueprints.length,
        "Total items:",
        allBlueprints.length
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch catalog");
      setBlueprints([]);
    } finally {
      setLoading(false);
    }
  };

  // Fetch blueprint details
  const fetchBlueprintDetails = async (blueprintId: number) => {
    try {
      const response = await fetch(`/api/printify/catalog/${blueprintId}`);
      if (!response.ok) throw new Error("Failed to fetch blueprint details");
      const data = await response.json();
      setBlueprintDetails(data);
    } catch (err) {
      console.error("Error fetching blueprint details:", err);
    }
  };

  // Fetch product details
  const _fetchProductDetails = async (productId: string, shopId: number) => {
    try {
      const response = await fetch(
        `/api/printify/products/${productId}?shopId=${shopId}`
      );
      if (!response.ok) throw new Error("Failed to fetch product details");
      const data = await response.json();
      setProductDetails(data);
    } catch (err) {
      console.error("Error fetching product details:", err);
    }
  };

  // Upload file or image URL
  const uploadToPrintify = async (file?: File, imageUrl?: string) => {
    try {
      setUploadProgress("Uploading...");
      setLoading(true);

      const formData = new FormData();

      if (file) {
        // Log file details for debugging
        console.log("Uploading file:", {
          name: file.name,
          size: file.size,
          type: file.type,
          lastModified: file.lastModified,
        });
        formData.append("file", file);
      }

      if (imageUrl) {
        console.log("Uploading via image URL:", imageUrl);
        formData.append("imageUrl", imageUrl);
      }

      const response = await fetch("/api/printify/uploads/upload", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error("Upload error response:", errorData);
        throw new Error(errorData.error || "Failed to upload");
      }

      const data = await response.json();
      console.log("Upload success:", data);
      setUploadProgress("Upload successful!");

      // Refresh uploads list
      fetchUploads();

      // Clear the inputs
      setUploadFile(null);
      setUploadImageUrl("");

      // Show success message with CDN info if available
      if (data.cdnUrl) {
        alert(
          `Upload successful!\n\nPrintify ID: ${data.id}\nCDN URL: ${data.cdnUrl}\n\nImage is now available in both your CDN and Printify's media library.`
        );
      } else {
        alert(`Upload successful! ID: ${data.id}`);
      }
    } catch (err) {
      setUploadProgress("");
      const errorMessage =
        err instanceof Error ? err.message : "Failed to upload";
      console.error("Upload error:", errorMessage);
      setError(errorMessage);
    } finally {
      setLoading(false);
      setTimeout(() => setUploadProgress(""), 3000);
    }
  };

  // Fetch products for selected shop
  const fetchProducts = async (shopId: number) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/printify/products?shopId=${shopId}`);
      if (!response.ok) throw new Error("Failed to fetch products");
      const data = await response.json();

      // Ensure data is an array
      if (Array.isArray(data)) {
        setProducts(data);
      } else if (data && Array.isArray(data.data)) {
        // Handle paginated response
        setProducts(data.data);
      } else {
        console.warn("Unexpected products response format:", data);
        setProducts([]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch products");
      setProducts([]); // Reset to empty array on error
    } finally {
      setLoading(false);
    }
  };

  // Fetch uploads
  const fetchUploads = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/printify/uploads");
      if (!response.ok) throw new Error("Failed to fetch uploads");
      const data = await response.json();
      setUploads(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch uploads");
    } finally {
      setLoading(false);
    }
  };

  // Fetch print providers
  const fetchPrintProviders = async () => {
    try {
      const response = await fetch("/api/printify/catalog/print-providers");
      if (!response.ok) throw new Error("Failed to fetch print providers");
      const data = await response.json();

      console.log("Print providers API response:", data);

      // Handle different response formats
      if (Array.isArray(data)) {
        setPrintProviders(data);
      } else if (data && Array.isArray(data.data)) {
        setPrintProviders(data.data);
      } else {
        setPrintProviders([]);
      }
    } catch (err) {
      console.error("Error fetching print providers:", err);
      setPrintProviders([]);
    }
  };

  // Handle tab change
  const handleTabChange = (
    tab:
      | "shops"
      | "catalog"
      | "products"
      | "uploads"
      | "create"
      | "print-providers"
  ) => {
    setActiveTab(tab);
    setError(null);

    switch (tab) {
      case "shops":
        fetchShops();
        break;
      case "catalog":
        fetchCatalog(1, catalogSearch);
        break;
      case "products":
        fetchUserProducts(selectedSite || undefined);
        break;
      case "uploads":
        fetchUploads();
        break;
      case "create":
        // No initial fetch needed for create tab
        break;
    }
  };

  // Load initial data
  useEffect(() => {
    fetchShops();
  }, []);

  // Auto-select the only shop (or first shop) when available
  useEffect(() => {
    if (!selectedShop && shops && shops.length > 0) {
      setSelectedShop(shops[0].id);
    }
  }, [shops]);

  // Handle shop selection
  const handleShopSelect = (shopId: number) => {
    setSelectedShop(shopId);
    if (activeTab === ("products" as const)) {
      fetchProducts(shopId);
    }
  };

  // Handle site selection for database products
  const handleSiteSelect = (siteId: string) => {
    setSelectedSite(siteId);
    if (activeTab === "products") {
      fetchUserProducts(siteId);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            🎨 Printify API Test Dashboard
          </h1>
          <p className="text-gray-600">
            Test and explore Printify API functionality
          </p>
        </div>

        {/* Error Display */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <p className="text-red-800">{error}</p>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="bg-white rounded-lg shadow-sm mb-6">
          <div className="flex border-b">
            {[
              { id: "shops", label: "Shops", icon: Store },
              { id: "catalog", label: "Catalog", icon: Package },
              { id: "products", label: "Your Products", icon: ShoppingBag },
              { id: "uploads", label: "Uploads", icon: Upload },
              { id: "create", label: "Create", icon: Plus },
              {
                id: "print-providers",
                label: "Print Providers",
                icon: Package,
              },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() =>
                  handleTabChange(
                    id as
                      | "shops"
                      | "catalog"
                      | "products"
                      | "uploads"
                      | "create"
                      | "print-providers"
                  )
                }
                className={`flex items-center gap-2 px-6 py-3 border-b-2 font-medium transition-colors ${
                  activeTab === id
                    ? "border-blue-500 text-blue-600"
                    : "border-transparent text-gray-500 hover:text-gray-700"
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Content Area */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          {loading && (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
              <span className="ml-2 text-gray-600">Loading...</span>
            </div>
          )}

          {!loading && (
            <>
              {/* Shops Tab */}
              {activeTab === "shops" && (
                <ShopsTab
                  shops={shops}
                  selectedShop={selectedShop}
                  _loading={loading}
                  onRefresh={fetchShops}
                  onShopSelect={handleShopSelect}
                />
              )}

              {/* Catalog Tab */}
              {activeTab === "catalog" && (
                <CatalogTab
                  blueprints={blueprints}
                  catalogSearch={catalogSearch}
                  catalogPage={catalogPage}
                  catalogTotal={catalogTotal}
                  catalogPerPage={catalogPerPage}
                  selectedBlueprint={selectedBlueprint}
                  blueprintDetails={blueprintDetails}
                  selectedShop={selectedShop}
                  loading={loading}
                  onSearchChange={setCatalogSearch}
                  onSearch={() => fetchCatalog(1, catalogSearch)}
                  onClearSearch={() => {
                    setCatalogSearch("");
                    setCatalogPage(1);
                    fetchCatalog(1, "");
                  }}
                  onRefresh={() => fetchCatalog(1, catalogSearch)}
                  onBlueprintSelect={setSelectedBlueprint}
                  onBlueprintDetailsClose={() => {
                    setSelectedBlueprint(null);
                    setBlueprintDetails(null);
                  }}
                  onFetchBlueprintDetails={fetchBlueprintDetails}
                  onCreateProduct={async () => {
                    if (
                      !selectedBlueprint ||
                      !blueprintDetails ||
                      !selectedShop
                    )
                      return;

                    setLoading(true);
                    setError(null);
                    try {
                      // First, upload a placeholder image
                      const uploadResponse = await fetch(
                        "/api/printify/uploads/create-placeholder",
                        {
                          method: "POST",
                          headers: {
                            "Content-Type": "application/json",
                          },
                        }
                      );

                      if (!uploadResponse.ok) {
                        const uploadError = await uploadResponse.json();
                        throw new Error(
                          uploadError.error ||
                            "Failed to upload placeholder image"
                        );
                      }

                      const uploadData = await uploadResponse.json();
                      const imageId = uploadData.id;

                      // Get the first print provider for this blueprint
                      const printProviderId =
                        blueprintDetails.print_providers?.[0]?.id || 1;

                      // Get valid variants for this blueprint and print provider
                      const variantsResponse = await fetch(
                        `/api/printify/catalog/${selectedBlueprint.id}/variants?printProviderId=${printProviderId}`
                      );

                      if (!variantsResponse.ok) {
                        throw new Error("Failed to fetch valid variants");
                      }

                      const variantsData = await variantsResponse.json();
                      const validVariants = Array.isArray(variantsData)
                        ? variantsData
                        : [];

                      console.log("Blueprint variants data received:", {
                        variantsData,
                        validVariants,
                        length: validVariants.length,
                      });

                      if (validVariants.length === 0) {
                        // Try a different approach - use a hardcoded variant ID that's commonly available
                        console.log(
                          "No variants found for blueprint, trying fallback approach..."
                        );
                        const fallbackVariant = {
                          id: 45740, // Common t-shirt variant ID
                          title: "Default Variant",
                        };
                        validVariants.push(fallbackVariant);
                      }

                      // Create variants array with all available variants
                      const productVariants = validVariants.map((variant) => ({
                        id: variant.id,
                        price: 2000, // $20.00
                        is_enabled: true,
                      }));

                      // Get all variant IDs for print areas
                      const allVariantIds = validVariants.map(
                        (variant) => variant.id
                      );

                      // Create the product with the selected blueprint
                      const response = await fetch(
                        "/api/printify/products/create",
                        {
                          method: "POST",
                          headers: {
                            "Content-Type": "application/json",
                          },
                          body: JSON.stringify({
                            shopId: selectedShop,
                            productData: {
                              title: `${selectedBlueprint.title} - Custom Product`,
                              description: `A custom product created from ${selectedBlueprint.title} blueprint`,
                              blueprint_id: selectedBlueprint.id,
                              print_provider_id: printProviderId,
                              variants: productVariants,
                              print_areas: [
                                {
                                  variant_ids: allVariantIds,
                                  placeholders: [
                                    {
                                      position: "front",
                                      images: [
                                        {
                                          id: imageId,
                                          x: 0.5,
                                          y: 0.5,
                                          scale: 1,
                                          angle: 0,
                                        },
                                      ],
                                    },
                                  ],
                                },
                              ],
                            },
                          }),
                        }
                      );

                      if (!response.ok) {
                        const errorData = await response.json();
                        throw new Error(
                          errorData.error || "Failed to create product"
                        );
                      }

                      const data = await response.json();
                      alert(`Product created successfully! ID: ${data.id}`);

                      // Refresh products list if we're on the products tab
                      if ((activeTab as string) === "products") {
                        fetchProducts(selectedShop);
                      }

                      setSelectedBlueprint(null);
                      setBlueprintDetails(null);
                    } catch (err) {
                      setError(
                        err instanceof Error
                          ? err.message
                          : "Failed to create product"
                      );
                    } finally {
                      setLoading(false);
                    }
                  }}
                />
              )}

              {/* Products Tab - Now using database products */}
              {(activeTab as string) === "products" && (
                <div>
                  {/* Site Selection */}
                  <div className="mb-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-3">
                      Select a Site
                    </h3>
                    <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                      {userSites.map((site) => (
                        <button
                          key={site.id}
                          onClick={() => handleSiteSelect(site.id)}
                          className={`p-4 border rounded-lg text-left transition-colors ${
                            selectedSite === site.id
                              ? "border-blue-500 bg-blue-50"
                              : "border-gray-200 hover:border-gray-300"
                          }`}
                        >
                          <h4 className="font-medium text-gray-900">
                            {site.title}
                          </h4>
                          <p className="text-sm text-gray-600">
                            {site.subdomain}
                          </p>
                          <p className="text-xs text-gray-500 capitalize">
                            {site.template}
                          </p>
                          <div className="flex items-center gap-2 mt-2">
                            <div
                              className={`w-2 h-2 rounded-full ${
                                site.isPublished
                                  ? "bg-green-500"
                                  : "bg-gray-400"
                              }`}
                            ></div>
                            <span className="text-xs text-gray-600">
                              {site.isPublished ? "Published" : "Draft"}
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Products Tab Component */}
                  <ProductsTab
                    products={dbProducts}
                    selectedSite={selectedSite}
                    selectedProduct={selectedDbProduct}
                    loading={loading}
                    onRefresh={() =>
                      fetchUserProducts(selectedSite || undefined)
                    }
                    onProductSelect={(p) =>
                      setSelectedDbProduct({
                        ...p,
                        variants: p.variants?.map((v) => ({
                          ...v,
                          dimensions: v.dimensions || {},
                        })),
                      })
                    }
                    onProductDetailsClose={() => setSelectedDbProduct(null)}
                    onDeleteProduct={deleteUserProduct}
                  />
                </div>
              )}

              {/* Uploads Tab */}
              {activeTab === "uploads" && (
                <UploadsTab
                  uploads={uploads}
                  uploadFile={uploadFile}
                  uploadImageUrl={uploadImageUrl}
                  uploadProgress={uploadProgress}
                  loading={loading}
                  onRefresh={fetchUploads}
                  onFileChange={setUploadFile}
                  onImageUrlChange={setUploadImageUrl}
                  onUploadFile={() => uploadToPrintify(uploadFile || undefined)}
                  onUploadUrl={() =>
                    uploadToPrintify(undefined, uploadImageUrl)
                  }
                />
              )}

              {/* Create Tab */}
              {activeTab === "create" && (
                <CreateTab
                  selectedShop={selectedShop}
                  loading={loading}
                  onCreateTestProduct={async () => {
                    if (!selectedShop) return;

                    setLoading(true);
                    setError(null);
                    try {
                      // First, upload a placeholder image
                      const uploadResponse = await fetch(
                        "/api/printify/uploads/create-placeholder",
                        {
                          method: "POST",
                          headers: {
                            "Content-Type": "application/json",
                          },
                        }
                      );

                      if (!uploadResponse.ok) {
                        const uploadError = await uploadResponse.json();
                        throw new Error(
                          uploadError.error ||
                            "Failed to upload placeholder image"
                        );
                      }

                      const uploadData = await uploadResponse.json();
                      const imageId = uploadData.id;

                      // For the simple test product, let's use a more reliable approach
                      // First get a valid blueprint and print provider
                      const catalogResponse = await fetch(
                        "/api/printify/catalog?limit=1"
                      );
                      if (!catalogResponse.ok) {
                        throw new Error(
                          "Failed to fetch catalog for test product"
                        );
                      }

                      const catalogData = await catalogResponse.json();
                      const testBlueprint = Array.isArray(catalogData)
                        ? catalogData[0]
                        : catalogData.data && Array.isArray(catalogData.data)
                        ? catalogData.data[0]
                        : null;

                      if (!testBlueprint) {
                        throw new Error(
                          "No blueprints available for test product"
                        );
                      }

                      // Get blueprint details to find a valid print provider
                      const blueprintDetailsResponse = await fetch(
                        `/api/printify/catalog/${testBlueprint.id}`
                      );
                      if (!blueprintDetailsResponse.ok) {
                        throw new Error("Failed to fetch blueprint details");
                      }

                      const blueprintDetails =
                        await blueprintDetailsResponse.json();
                      const printProviderId =
                        blueprintDetails.print_providers?.[0]?.id || 1;

                      // Get valid variants
                      const variantsResponse = await fetch(
                        `/api/printify/catalog/${testBlueprint.id}/variants?printProviderId=${printProviderId}`
                      );
                      if (!variantsResponse.ok) {
                        throw new Error("Failed to fetch valid variants");
                      }

                      const variantsData = await variantsResponse.json();
                      const validVariants = Array.isArray(variantsData)
                        ? variantsData
                        : [];

                      console.log("Variants data received:", {
                        variantsData,
                        validVariants,
                        length: validVariants.length,
                      });

                      if (validVariants.length === 0) {
                        // Try a different approach - use a hardcoded variant ID that's commonly available
                        console.log(
                          "No variants found, trying fallback approach..."
                        );
                        const fallbackVariant = {
                          id: 45740, // Common t-shirt variant ID
                          title: "Default Variant",
                        };
                        validVariants.push(fallbackVariant);
                      }

                      // Create variants array with all available variants
                      const productVariants = validVariants.map((variant) => ({
                        id: variant.id,
                        price: 2000, // $20.00
                        is_enabled: true,
                      }));

                      // Get all variant IDs for print areas
                      const allVariantIds = validVariants.map(
                        (variant) => variant.id
                      );

                      // Get user's first site for the test product
                      const sitesResponse = await fetch(
                        "/api/builder/dashboard"
                      );
                      if (!sitesResponse.ok) {
                        throw new Error("Failed to fetch user sites");
                      }
                      const sitesData = await sitesResponse.json();
                      const userSite = sitesData.sites?.[0];

                      if (!userSite) {
                        throw new Error(
                          "No sites found. Please create a site first."
                        );
                      }

                      // Now create the product with the uploaded image
                      const response = await fetch(
                        "/api/printify/products/create",
                        {
                          method: "POST",
                          headers: {
                            "Content-Type": "application/json",
                          },
                          body: JSON.stringify({
                            shopId: selectedShop,
                            siteId: userSite.id,
                            productData: {
                              title: `Test ${testBlueprint.title} Product`,
                              description: "A test product created via API",
                              blueprint_id: testBlueprint.id,
                              print_provider_id: printProviderId,
                              variants: productVariants,
                              print_areas: [
                                {
                                  variant_ids: allVariantIds,
                                  placeholders: [
                                    {
                                      position: "front",
                                      images: [
                                        {
                                          id: imageId,
                                          x: 0.5,
                                          y: 0.5,
                                          scale: 1,
                                          angle: 0,
                                        },
                                      ],
                                    },
                                  ],
                                },
                              ],
                            },
                          }),
                        }
                      );

                      if (!response.ok) {
                        const errorData = await response.json();
                        throw new Error(
                          errorData.error || "Failed to create product"
                        );
                      }

                      const data = await response.json();
                      alert(`Product created successfully! ID: ${data.id}`);

                      // Refresh products list
                      if ((activeTab as string) === "products") {
                        fetchUserProducts(selectedSite || undefined);
                      }
                    } catch (err) {
                      setError(
                        err instanceof Error
                          ? err.message
                          : "Failed to create product"
                      );
                    } finally {
                      setLoading(false);
                    }
                  }}
                />
              )}

              {/* Print Providers Tab */}
              {activeTab === "print-providers" && (
                <PrintProvidersTab
                  printProviders={printProviders}
                  _loading={loading}
                  onRefresh={fetchPrintProviders}
                />
              )}
            </>
          )}
        </div>

        {/* API Status */}
        <div className="mt-6 bg-white rounded-lg shadow-sm p-4">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            API Status
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span>Shops: {shops.length}</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <span>Catalog: {blueprints.length}</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
              <span>Your Products: {dbProducts.length}</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
              <span>Uploads: {uploads.length}</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-teal-500 rounded-full"></div>
              <span>Print Providers: {printProviders.length}</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-indigo-500 rounded-full"></div>
              <span>Your Sites: {userSites.length}</span>
            </div>
          </div>
        </div>

        {/* Product Details Modal */}
        {selectedProduct && productDetails && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-6xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-semibold text-gray-900">
                    {selectedProduct.title}
                  </h3>
                  <button
                    onClick={() => {
                      setSelectedProduct(null);
                      setProductDetails(null);
                    }}
                    className="text-gray-500 hover:text-gray-700"
                  >
                    ✕
                  </button>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  {/* Product Info */}
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">
                      Product Details
                    </h4>
                    <div className="space-y-2 text-sm">
                      <p>
                        <strong>ID:</strong> {selectedProduct.id}
                      </p>
                      <p>
                        <strong>Blueprint ID:</strong>{" "}
                        {selectedProduct.blueprint_id}
                      </p>
                      <p>
                        <strong>Print Provider ID:</strong>{" "}
                        {selectedProduct.print_provider_id}
                      </p>
                      <p>
                        <strong>Created:</strong>{" "}
                        {new Date(
                          selectedProduct.created_at
                        ).toLocaleDateString()}
                      </p>
                      <p>
                        <strong>Updated:</strong>{" "}
                        {new Date(
                          selectedProduct.updated_at
                        ).toLocaleDateString()}
                      </p>
                      <p>
                        <strong>Visible:</strong>{" "}
                        {selectedProduct.visible ? "Yes" : "No"}
                      </p>
                    </div>

                    <div className="mt-4">
                      <h5 className="font-semibold text-gray-900 mb-2">
                        Description
                      </h5>
                      <p className="text-sm text-gray-600">
                        {selectedProduct.description}
                      </p>
                    </div>

                    <div className="mt-4">
                      <h5 className="font-semibold text-gray-900 mb-2">
                        Variants
                      </h5>
                      <div className="space-y-1">
                        {selectedProduct.variants.map(
                          (variant: PrintifyVariant, index: number) => (
                            <div key={index} className="text-sm text-gray-600">
                              <span className="font-medium">
                                Variant {index + 1}:
                              </span>{" "}
                              {variant.title || `ID: ${variant.id}`}
                            </div>
                          )
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Product Mockups */}
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">
                      Product Mockups
                    </h4>
                    {productDetails.images &&
                    productDetails.images.length > 0 ? (
                      <div className="grid grid-cols-2 gap-4">
                        {productDetails.images.map(
                          (image: PrintifyImage, index: number) => (
                            <div
                              key={index}
                              className="border border-gray-200 rounded-lg p-2"
                            >
                              <Image
                                src={image.src}
                                alt={`Mockup ${index + 1}`}
                                width={300}
                                height={128}
                                className="w-full h-32 object-cover rounded mb-2"
                              />
                              <div className="text-xs text-gray-600">
                                <p>
                                  <strong>Position:</strong> {image.position}
                                </p>
                                <p>
                                  <strong>Default:</strong>{" "}
                                  {image.is_default ? "Yes" : "No"}
                                </p>
                                {image.variant_ids && (
                                  <p>
                                    <strong>Variants:</strong>{" "}
                                    {image.variant_ids.length}
                                  </p>
                                )}
                              </div>
                            </div>
                          )
                        )}
                      </div>
                    ) : (
                      <div className="text-center py-8 text-gray-500">
                        <p>No mockup images available</p>
                        <p className="text-xs mt-1">
                          Mockups are generated after product creation
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-6 flex gap-2">
                  <button
                    onClick={() => {
                      setSelectedProduct(null);
                      setProductDetails(null);
                    }}
                    className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600 transition-colors"
                  >
                    Close
                  </button>
                  <button
                    onClick={() => {
                      // TODO: Add edit functionality
                      alert("Edit functionality coming soon!");
                    }}
                    className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition-colors"
                  >
                    Edit Product
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
