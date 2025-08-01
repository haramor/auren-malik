"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import {
  Loader2,
  Package,
  ShoppingBag,
  Store,
  Upload,
  Eye,
  Plus,
  Trash2,
} from "lucide-react";

interface PrintifyShop {
  id: number;
  title: string;
  sales_channel: string;
}

interface PrintifyBlueprint {
  id: number;
  title: string;
  brand: string;
  model: string;
  images: string[];
}

interface PrintifyVariant {
  id: number;
  title: string;
  price: number;
  is_enabled: boolean;
}

interface PrintifyImage {
  id: string;
  src: string;
  variant_ids: number[];
  position?: string;
  is_default?: boolean;
}

interface PrintifyProviderLocation {
  city: string;
  country: string;
}

interface PrintifyProvider {
  id: number;
  title: string;
  location?: PrintifyProviderLocation;
  description?: string;
  website?: string;
  phone?: string;
  email?: string;
}

interface PrintifyBlueprintDetails {
  id: number;
  title: string;
  brand: string;
  model: string;
  images: string[];
  print_providers: PrintifyProvider[];
}

interface PrintifyProductDetails {
  id: string;
  title: string;
  description: string;
  blueprint_id: number;
  print_provider_id: number;
  variants: PrintifyVariant[];
  images: PrintifyImage[];
  mockups: PrintifyImage[];
  created_at: string;
  updated_at: string;
  visible: boolean;
}

interface PrintifyProduct {
  id: string;
  title: string;
  description: string;
  blueprint_id: number;
  print_provider_id: number;
  variants: PrintifyVariant[];
  images: PrintifyImage[];
  created_at: string;
  updated_at: string;
  visible: boolean;
}

interface PrintifyUpload {
  id: string;
  file_name: string;
  height: number;
  width: number;
  size: number;
  mime_type: string;
  preview_url: string;
  upload_time: string;
}

export default function PrintifyTestPage() {
  const [shops, setShops] = useState<PrintifyShop[]>([]);
  const [blueprints, setBlueprints] = useState<PrintifyBlueprint[]>([]);
  const [products, setProducts] = useState<PrintifyProduct[]>([]);
  const [uploads, setUploads] = useState<PrintifyUpload[]>([]);
  const [selectedShop, setSelectedShop] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<
    "shops" | "catalog" | "products" | "uploads" | "create" | "print-providers"
  >("shops");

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
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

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
  const fetchProductDetails = async (productId: string, shopId: number) => {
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
        if (selectedShop) {
          fetchProducts(selectedShop);
        }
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

  // Handle shop selection
  const handleShopSelect = (shopId: number) => {
    setSelectedShop(shopId);
    if (activeTab === ("products" as const)) {
      fetchProducts(shopId);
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
              { id: "products", label: "Products", icon: ShoppingBag },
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
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-semibold text-gray-900">
                      Your Shops
                    </h2>
                    <button
                      onClick={fetchShops}
                      className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors"
                    >
                      Refresh
                    </button>
                  </div>

                  {shops.length === 0 ? (
                    <div className="text-center py-12 text-gray-500">
                      <Store className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                      <p>
                        No shops found. Make sure your Printify API key is
                        configured.
                      </p>
                    </div>
                  ) : (
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                      {(Array.isArray(shops) ? shops : []).map((shop) => (
                        <div
                          key={shop.id}
                          className={`border rounded-lg p-4 cursor-pointer transition-all ${
                            selectedShop === shop.id
                              ? "border-blue-500 bg-blue-50"
                              : "border-gray-200 hover:border-gray-300"
                          }`}
                          onClick={() => handleShopSelect(shop.id)}
                        >
                          <h3 className="font-semibold text-gray-900">
                            {shop.title}
                          </h3>
                          <p className="text-sm text-gray-600">ID: {shop.id}</p>
                          <p className="text-sm text-gray-600">
                            Channel: {shop.sales_channel}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Catalog Tab */}
              {activeTab === "catalog" && (
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-semibold text-gray-900">
                      Product Catalog
                    </h2>
                    <button
                      onClick={() => fetchCatalog(1, catalogSearch)}
                      className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors"
                    >
                      Refresh
                    </button>
                  </div>

                  {/* Search Bar */}
                  <div className="mb-6">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Search blueprints (e.g., 't-shirt', 'mug', 'poster')..."
                        value={catalogSearch}
                        onChange={(e) => setCatalogSearch(e.target.value)}
                        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        onKeyPress={(e) => {
                          if (e.key === "Enter") {
                            fetchCatalog(1, catalogSearch);
                          }
                        }}
                      />
                      <button
                        onClick={() => {
                          setCatalogPage(1);
                          fetchCatalog(1, catalogSearch);
                        }}
                        className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors"
                      >
                        Search
                      </button>
                      <button
                        onClick={() => {
                          setCatalogSearch("");
                          setCatalogPage(1);
                          fetchCatalog(1, "");
                        }}
                        className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition-colors"
                      >
                        Clear
                      </button>
                    </div>
                  </div>

                  {/* Results Count */}
                  <div className="mb-4 text-sm text-gray-600">
                    Showing {blueprints.length} of {catalogTotal} blueprints
                    {catalogSearch && ` for "${catalogSearch}"`}
                  </div>

                  {blueprints.length === 0 ? (
                    <div className="text-center py-12 text-gray-500">
                      <Package className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                      <p>
                        {catalogSearch
                          ? `No blueprints found for "${catalogSearch}"`
                          : "No blueprints found."}
                      </p>
                    </div>
                  ) : (
                    <>
                      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {(Array.isArray(blueprints) ? blueprints : []).map(
                          (blueprint) => (
                            <div
                              key={blueprint.id}
                              className="border border-gray-200 rounded-lg p-4 cursor-pointer hover:border-blue-300 transition-colors"
                              onClick={() => {
                                setSelectedBlueprint(blueprint);
                                fetchBlueprintDetails(blueprint.id);
                              }}
                            >
                              <h3 className="font-semibold text-gray-900">
                                {blueprint.title}
                              </h3>
                              <p className="text-sm text-gray-600">
                                Brand: {blueprint.brand}
                              </p>
                              <p className="text-sm text-gray-600">
                                Model: {blueprint.model}
                              </p>
                              {blueprint.images.length > 0 && (
                                <Image
                                  src={blueprint.images[0]}
                                  alt={blueprint.title}
                                  width={300}
                                  height={128}
                                  className="w-full h-32 object-cover rounded mt-2"
                                />
                              )}
                              <div className="mt-2 text-xs text-blue-600">
                                Click to view details →
                              </div>
                            </div>
                          )
                        )}
                      </div>

                      {/* Pagination */}
                      {catalogTotal > 0 &&
                        Math.ceil(catalogTotal / catalogPerPage) > 1 && (
                          <div className="mt-6 flex items-center justify-center gap-2">
                            <button
                              onClick={() => {
                                const newPage = catalogPage - 1;
                                setCatalogPage(newPage);
                                fetchCatalog(newPage, catalogSearch);
                              }}
                              disabled={catalogPage <= 1}
                              className="px-3 py-1 border border-gray-300 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                            >
                              Previous
                            </button>
                            <span className="px-3 py-1 text-sm">
                              Page {catalogPage} of{" "}
                              {Math.ceil(catalogTotal / catalogPerPage)} (Total:{" "}
                              {catalogTotal}, Per page: {catalogPerPage})
                            </span>
                            <button
                              onClick={() => {
                                const newPage = catalogPage + 1;
                                setCatalogPage(newPage);
                                fetchCatalog(newPage, catalogSearch);
                              }}
                              disabled={
                                catalogPage >=
                                Math.ceil(catalogTotal / catalogPerPage)
                              }
                              className="px-3 py-1 border border-gray-300 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                            >
                              Next
                            </button>
                          </div>
                        )}
                    </>
                  )}

                  {/* Blueprint Details Modal */}
                  {selectedBlueprint && blueprintDetails && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="p-6">
                          <div className="flex items-center justify-between mb-4">
                            <h3 className="text-xl font-semibold text-gray-900">
                              {selectedBlueprint.title}
                            </h3>
                            <button
                              onClick={() => {
                                setSelectedBlueprint(null);
                                setBlueprintDetails(null);
                              }}
                              className="text-gray-500 hover:text-gray-700"
                            >
                              ✕
                            </button>
                          </div>

                          <div className="grid md:grid-cols-2 gap-6">
                            {/* Blueprint Info */}
                            <div>
                              <h4 className="font-semibold text-gray-900 mb-2">
                                Blueprint Details
                              </h4>
                              <div className="space-y-2 text-sm">
                                <p>
                                  <strong>Brand:</strong>{" "}
                                  {selectedBlueprint.brand}
                                </p>
                                <p>
                                  <strong>Model:</strong>{" "}
                                  {selectedBlueprint.model}
                                </p>
                                <p>
                                  <strong>ID:</strong> {selectedBlueprint.id}
                                </p>
                              </div>

                              {selectedBlueprint.images.length > 0 && (
                                <div className="mt-4">
                                  <h5 className="font-semibold text-gray-900 mb-2">
                                    Images
                                  </h5>
                                  <div className="grid grid-cols-2 gap-2">
                                    {selectedBlueprint.images.map(
                                      (image, index) => (
                                        <Image
                                          key={index}
                                          src={image}
                                          alt={`${selectedBlueprint.title} ${
                                            index + 1
                                          }`}
                                          width={200}
                                          height={96}
                                          className="w-full h-24 object-cover rounded"
                                        />
                                      )
                                    )}
                                  </div>
                                </div>
                              )}
                            </div>

                            {/* Print Providers */}
                            <div>
                              <h4 className="font-semibold text-gray-900 mb-2">
                                Print Providers
                              </h4>
                              {blueprintDetails.print_providers &&
                              blueprintDetails.print_providers.length > 0 ? (
                                <div className="space-y-2">
                                  {blueprintDetails.print_providers
                                    .slice(0, 5)
                                    .map((provider: PrintifyProvider) => (
                                      <div
                                        key={provider.id}
                                        className="border border-gray-200 rounded p-2"
                                      >
                                        <p className="font-medium text-sm">
                                          {provider.title}
                                        </p>
                                        <p className="text-xs text-gray-600">
                                          ID: {provider.id}
                                        </p>
                                        {provider.location && (
                                          <p className="text-xs text-gray-600">
                                            {provider.location.city},{" "}
                                            {provider.location.country}
                                          </p>
                                        )}
                                      </div>
                                    ))}
                                  {blueprintDetails.print_providers.length >
                                    5 && (
                                    <p className="text-xs text-gray-500">
                                      +
                                      {blueprintDetails.print_providers.length -
                                        5}{" "}
                                      more providers
                                    </p>
                                  )}
                                </div>
                              ) : (
                                <p className="text-sm text-gray-500">
                                  No print providers found
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="mt-6 flex gap-2">
                            <button
                              onClick={() => {
                                setSelectedBlueprint(null);
                                setBlueprintDetails(null);
                              }}
                              className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600 transition-colors"
                            >
                              Close
                            </button>
                            {selectedShop && (
                              <button
                                onClick={async () => {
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
                                      const uploadError =
                                        await uploadResponse.json();
                                      throw new Error(
                                        uploadError.error ||
                                          "Failed to upload placeholder image"
                                      );
                                    }

                                    const uploadData =
                                      await uploadResponse.json();
                                    const imageId = uploadData.id;

                                    // Get the first print provider for this blueprint
                                    const printProviderId =
                                      blueprintDetails.print_providers?.[0]
                                        ?.id || 1;

                                    // Get valid variants for this blueprint and print provider
                                    const variantsResponse = await fetch(
                                      `/api/printify/catalog/${selectedBlueprint.id}/variants?printProviderId=${printProviderId}`
                                    );

                                    if (!variantsResponse.ok) {
                                      throw new Error(
                                        "Failed to fetch valid variants"
                                      );
                                    }

                                    const variantsData =
                                      await variantsResponse.json();
                                    const validVariants = Array.isArray(
                                      variantsData
                                    )
                                      ? variantsData
                                      : [];

                                    console.log(
                                      "Blueprint variants data received:",
                                      {
                                        variantsData,
                                        validVariants,
                                        length: validVariants.length,
                                      }
                                    );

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

                                    // Use the first available variant
                                    const _firstVariant = validVariants[0];

                                    // Create variants array with all available variants
                                    const productVariants = validVariants.map(
                                      (variant) => ({
                                        id: variant.id,
                                        price: 2000, // $20.00
                                        is_enabled: true,
                                      })
                                    );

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
                                        errorData.error ||
                                          "Failed to create product"
                                      );
                                    }

                                    const data = await response.json();
                                    alert(
                                      `Product created successfully! ID: ${data.id}`
                                    );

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
                                disabled={loading}
                                className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 transition-colors disabled:opacity-50"
                              >
                                {loading ? "Creating..." : "Create Product"}
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Products Tab */}
              {(activeTab as string) === "products" && (
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-semibold text-gray-900">
                      Products
                    </h2>
                    <div className="flex gap-2">
                      {selectedShop && (
                        <button
                          onClick={() => fetchProducts(selectedShop)}
                          className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors"
                        >
                          Refresh
                        </button>
                      )}
                    </div>
                  </div>

                  {!selectedShop ? (
                    <div className="text-center py-12 text-gray-500">
                      <ShoppingBag className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                      <p>Please select a shop first to view products.</p>
                    </div>
                  ) : products.length === 0 ? (
                    <div className="text-center py-12 text-gray-500">
                      <ShoppingBag className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                      <p>No products found in this shop.</p>
                    </div>
                  ) : (
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                      {(Array.isArray(products) ? products : []).map(
                        (product) => (
                          <div
                            key={product.id}
                            className="border border-gray-200 rounded-lg p-4"
                          >
                            <h3 className="font-semibold text-gray-900">
                              {product.title}
                            </h3>
                            <p className="text-sm text-gray-600 line-clamp-2">
                              {product.description}
                            </p>
                            <div className="mt-2 space-y-1">
                              <p className="text-xs text-gray-500">
                                Blueprint ID: {product.blueprint_id}
                              </p>
                              <p className="text-xs text-gray-500">
                                Provider ID: {product.print_provider_id}
                              </p>
                              <p className="text-xs text-gray-500">
                                Variants: {product.variants.length}
                              </p>
                              <p className="text-xs text-gray-500">
                                Created:{" "}
                                {new Date(
                                  product.created_at
                                ).toLocaleDateString()}
                              </p>
                            </div>
                            <div className="flex gap-2 mt-3">
                              <button
                                onClick={() => {
                                  setSelectedProduct(product);
                                  fetchProductDetails(
                                    product.id,
                                    selectedShop!
                                  );
                                }}
                                className="flex items-center gap-1 text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded hover:bg-gray-200"
                              >
                                <Eye className="w-3 h-3" />
                                View
                              </button>
                              <button className="flex items-center gap-1 text-xs bg-red-100 text-red-700 px-2 py-1 rounded hover:bg-red-200">
                                <Trash2 className="w-3 h-3" />
                                Delete
                              </button>
                            </div>
                          </div>
                        )
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Uploads Tab */}
              {activeTab === "uploads" && (
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-semibold text-gray-900">
                      Uploaded Images
                    </h2>
                    <button
                      onClick={fetchUploads}
                      className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors"
                    >
                      Refresh
                    </button>
                  </div>

                  {/* Upload Section */}
                  <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">
                      Upload New Image
                    </h3>

                    <div className="space-y-6">
                      {/* File Upload */}
                      <div>
                        <h4 className="text-md font-medium text-gray-900 mb-3">
                          Upload Image File
                        </h4>
                        <div className="space-y-3">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Select Image File
                            </label>
                            <input
                              type="file"
                              accept="image/jpeg,image/jpg,image/png,image/webp"
                              onChange={(e) => {
                                const file = e.target.files?.[0] || null;
                                setUploadFile(file);
                              }}
                              className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                            />
                            <p className="text-xs text-gray-500 mt-1">
                              Supported formats: JPEG, PNG, WebP (max 10MB, min
                              1KB)
                            </p>
                            <p className="text-xs text-gray-400 mt-1">
                              💡 Tip: Use high-quality images (300+ DPI) for
                              best results
                            </p>
                            <p className="text-xs text-blue-600 mt-1">
                              🚀 Images are uploaded to your CDN first, then to
                              Printify
                            </p>
                          </div>

                          {uploadFile && (
                            <div className="flex items-center gap-4">
                              <div className="flex-1">
                                <p className="text-sm font-medium text-gray-900">
                                  Selected: {uploadFile.name}
                                </p>
                                <p className="text-xs text-gray-500">
                                  Size:{" "}
                                  {(uploadFile.size / 1024 / 1024).toFixed(2)}{" "}
                                  MB
                                </p>
                                {uploadFile.size > 5 * 1024 * 1024 && (
                                  <p className="text-xs text-orange-600">
                                    ⚠️ Large file (&gt;5MB) - consider using
                                    image URL instead
                                  </p>
                                )}
                              </div>
                              <button
                                onClick={() => uploadToPrintify(uploadFile)}
                                disabled={loading}
                                className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors disabled:opacity-50"
                              >
                                {loading ? "Uploading..." : "Upload File"}
                              </button>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Divider */}
                      <div className="relative">
                        <div className="absolute inset-0 flex items-center">
                          <div className="w-full border-t border-gray-300" />
                        </div>
                        <div className="relative flex justify-center text-sm">
                          <span className="px-2 bg-white text-gray-500">
                            OR
                          </span>
                        </div>
                      </div>

                      {/* Image URL Upload */}
                      <div>
                        <h4 className="text-md font-medium text-gray-900 mb-3">
                          Upload via Image URL
                        </h4>
                        <div className="space-y-3">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Image URL
                            </label>
                            <input
                              type="url"
                              placeholder="https://example.com/image.jpg"
                              value={uploadImageUrl}
                              onChange={(e) =>
                                setUploadImageUrl(e.target.value)
                              }
                              className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                            />
                            <p className="text-xs text-gray-500 mt-1">
                              Recommended for files larger than 5MB
                            </p>
                            <p className="text-xs text-gray-400 mt-1">
                              💡 Tip: Use direct image URLs (ending in .jpg,
                              .png, etc.)
                            </p>
                          </div>

                          {uploadImageUrl && (
                            <div className="flex items-center gap-4">
                              <div className="flex-1">
                                <p className="text-sm font-medium text-gray-900">
                                  URL: {uploadImageUrl}
                                </p>
                              </div>
                              <button
                                onClick={() =>
                                  uploadToPrintify(undefined, uploadImageUrl)
                                }
                                disabled={loading}
                                className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50"
                              >
                                {loading ? "Uploading..." : "Upload URL"}
                              </button>
                            </div>
                          )}
                        </div>
                      </div>

                      {uploadProgress && (
                        <div className="text-sm text-blue-600">
                          {uploadProgress}
                        </div>
                      )}
                    </div>
                  </div>

                  {uploads.length === 0 ? (
                    <div className="text-center py-12 text-gray-500">
                      <Upload className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                      <p>No uploaded images found.</p>
                    </div>
                  ) : (
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                      {(Array.isArray(uploads) ? uploads : []).map((upload) => (
                        <div
                          key={upload.id}
                          className="border border-gray-200 rounded-lg p-4"
                        >
                          <Image
                            src={upload.preview_url}
                            alt={upload.file_name}
                            width={300}
                            height={128}
                            className="w-full h-32 object-cover rounded mb-3"
                          />
                          <h3 className="font-semibold text-gray-900 truncate">
                            {upload.file_name}
                          </h3>
                          <div className="mt-2 space-y-1">
                            <p className="text-xs text-gray-500">
                              Size: {upload.width} × {upload.height}
                            </p>
                            <p className="text-xs text-gray-500">
                              File size: {(upload.size / 1024).toFixed(1)} KB
                            </p>
                            <p className="text-xs text-gray-500">
                              Type: {upload.mime_type}
                            </p>
                            <p className="text-xs text-gray-500">
                              Uploaded:{" "}
                              {new Date(
                                upload.upload_time
                              ).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Create Tab */}
              {activeTab === "create" && (
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-semibold text-gray-900">
                      Create Product
                    </h2>
                  </div>

                  {!selectedShop ? (
                    <div className="text-center py-12 text-gray-500">
                      <Plus className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                      <p>Please select a shop first to create products.</p>
                    </div>
                  ) : (
                    <div className="bg-gray-50 rounded-lg p-6">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">
                        Create a Simple T-Shirt Product
                      </h3>
                      <p className="text-sm text-gray-600 mb-4">
                        This will create a basic t-shirt product in your
                        selected shop.
                      </p>
                      <button
                        onClick={async () => {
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
                              : catalogData.data &&
                                Array.isArray(catalogData.data)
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
                              throw new Error(
                                "Failed to fetch blueprint details"
                              );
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

                            const _firstVariant = validVariants[0];

                            // Create variants array with all available variants
                            const productVariants = validVariants.map(
                              (variant) => ({
                                id: variant.id,
                                price: 2000, // $20.00
                                is_enabled: true,
                              })
                            );

                            // Get all variant IDs for print areas
                            const allVariantIds = validVariants.map(
                              (variant) => variant.id
                            );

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
                                  productData: {
                                    title: `Test ${testBlueprint.title} Product`,
                                    description:
                                      "A test product created via API",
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
                            alert(
                              `Product created successfully! ID: ${data.id}`
                            );

                            // Refresh products list
                            if ((activeTab as string) === "products") {
                              fetchProducts(selectedShop);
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
                        disabled={loading}
                        className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors disabled:opacity-50"
                      >
                        {loading ? "Creating..." : "Create Test Product"}
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Print Providers Tab */}
              {activeTab === "print-providers" && (
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-semibold text-gray-900">
                      Print Providers
                    </h2>
                    <button
                      onClick={fetchPrintProviders}
                      className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors"
                    >
                      Refresh
                    </button>
                  </div>

                  {printProviders.length === 0 ? (
                    <div className="text-center py-12 text-gray-500">
                      <Package className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                      <p>No print providers found.</p>
                    </div>
                  ) : (
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                      {(Array.isArray(printProviders)
                        ? printProviders
                        : []
                      ).map((provider, index) => {
                        try {
                          return (
                            <div
                              key={provider.id || index}
                              className="border border-gray-200 rounded-lg p-4"
                            >
                              <h3 className="font-semibold text-gray-900 mb-2">
                                {typeof provider.title === "string"
                                  ? provider.title
                                  : `Provider ${provider.id}`}
                              </h3>
                              <div className="space-y-2 text-sm">
                                <p className="text-gray-600">
                                  <strong>ID:</strong> {provider.id}
                                </p>
                                {provider.location && (
                                  <p className="text-gray-600">
                                    <strong>Location:</strong>{" "}
                                    {typeof provider.location === "string"
                                      ? provider.location
                                      : JSON.stringify(provider.location)}
                                  </p>
                                )}
                                {provider.description && (
                                  <p className="text-gray-600">
                                    <strong>Description:</strong>{" "}
                                    {typeof provider.description === "string"
                                      ? provider.description
                                      : JSON.stringify(provider.description)}
                                  </p>
                                )}
                                {provider.website && (
                                  <p className="text-gray-600">
                                    <strong>Website:</strong>{" "}
                                    <a
                                      href={provider.website}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="text-blue-600 hover:underline"
                                    >
                                      {provider.website}
                                    </a>
                                  </p>
                                )}
                                {provider.phone && (
                                  <p className="text-gray-600">
                                    <strong>Phone:</strong> {provider.phone}
                                  </p>
                                )}
                                {provider.email && (
                                  <p className="text-gray-600">
                                    <strong>Email:</strong> {provider.email}
                                  </p>
                                )}
                              </div>
                            </div>
                          );
                        } catch (error) {
                          console.error(
                            `Error rendering provider ${index}:`,
                            error,
                            provider
                          );
                          return (
                            <div
                              key={`error-${index}`}
                              className="border border-red-200 rounded-lg p-4 bg-red-50"
                            >
                              <h3 className="font-semibold text-red-900 mb-2">
                                Error rendering provider
                              </h3>
                              <p className="text-sm text-red-600">
                                Provider ID: {provider?.id || "Unknown"}
                              </p>
                              <p className="text-xs text-red-500 mt-1">
                                Check console for details
                              </p>
                            </div>
                          );
                        }
                      })}
                    </div>
                  )}
                </div>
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
              <span>Products: {products.length}</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
              <span>Uploads: {uploads.length}</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-teal-500 rounded-full"></div>
              <span>Print Providers: {printProviders.length}</span>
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
