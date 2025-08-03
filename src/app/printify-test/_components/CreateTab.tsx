"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Plus,
  Upload,
  X,
  Package,
  Settings,
  Eye,
  Palette,
  DollarSign,
  CheckCircle,
  AlertCircle,
  Loader2,
  Info,
  MapPin,
} from "lucide-react";
import Image from "next/image";

interface CreateTabProps {
  selectedShop: number | null;
  loading: boolean;
  onCreateTestProduct: () => void;
}

interface ProductCreationData {
  title: string;
  description: string;
  blueprintId: number | null;
  printProviderId: number | null;
  variants: Array<{
    id: number;
    title: string;
    price: number;
    is_enabled: boolean;
  }>;
  images: Array<{
    id: string;
    x: number;
    y: number;
    scale: number;
    angle: number;
    position: string;
  }>;
  uploadedImages: Array<{
    id: string;
    previewUrl: string;
    fileName: string;
  }>;
}

interface Blueprint {
  id: number;
  title: string;
  brand: string;
  model: string;
  images: string[];
}

interface PrintProvider {
  id: number;
  title: string;
  location?: {
    city: string;
    country: string;
  };
  variants?: Array<{
    id: number;
    title: string;
    price: number;
    is_enabled: boolean;
  }>;
}

interface Variant {
  id: number;
  title: string;
  price: number;
  is_enabled: boolean;
}

export default function CreateTab({
  selectedShop,
  loading,
  onCreateTestProduct,
}: CreateTabProps) {
  const [blueprints, setBlueprints] = useState<Blueprint[]>([]);
  const [selectedBlueprint, setSelectedBlueprint] = useState<Blueprint | null>(
    null
  );
  const [printProviders, setPrintProviders] = useState<PrintProvider[]>([]);
  const [selectedPrintProvider, setSelectedPrintProvider] =
    useState<PrintProvider | null>(null);
  const [variants, setVariants] = useState<Variant[]>([]);
  const [uploadedImages, setUploadedImages] = useState<
    Array<{
      id: string;
      previewUrl: string;
      fileName: string;
    }>
  >([]);
  const [uploadProgress, setUploadProgress] = useState<string>("");
  const [dragActive, setDragActive] = useState(false);
  const [activeStep, setActiveStep] = useState(1);
  const [hoveredProvider, setHoveredProvider] = useState<PrintProvider | null>(
    null
  );
  const [providerDetails, setProviderDetails] = useState<
    Record<
      number,
      {
        variants: Array<{
          id: number;
          title: string;
          price: number;
          is_enabled: boolean;
        }>;
        loading: boolean;
        error?: string;
      }
    >
  >({});
  const [productData, setProductData] = useState<ProductCreationData>({
    title: "",
    description: "",
    blueprintId: null,
    printProviderId: null,
    variants: [],
    images: [],
    uploadedImages: [],
  });

  // Fetch blueprints on component mount
  useEffect(() => {
    if (selectedShop) {
      fetchBlueprints();
    }
  }, [selectedShop]);

  // Fetch blueprints
  const fetchBlueprints = async () => {
    try {
      const response = await fetch("/api/printify/catalog");
      if (!response.ok) throw new Error("Failed to fetch blueprints");
      const data = await response.json();

      if (Array.isArray(data)) {
        setBlueprints(data);
      } else if (data && Array.isArray(data.data)) {
        setBlueprints(data.data);
      } else {
        setBlueprints([]);
      }
    } catch (error) {
      console.error("Error fetching blueprints:", error);
    }
  };

  // Fetch print providers for selected blueprint
  const fetchPrintProviders = async (blueprintId: number) => {
    try {
      const response = await fetch(`/api/printify/catalog/${blueprintId}`);
      if (!response.ok) throw new Error("Failed to fetch blueprint details");
      const data = await response.json();

      if (data.print_providers && Array.isArray(data.print_providers)) {
        setPrintProviders(data.print_providers);
      } else {
        setPrintProviders([]);
      }
    } catch (error) {
      console.error("Error fetching print providers:", error);
    }
  };

  // Fetch variants for selected blueprint and print provider
  const fetchVariants = async (
    blueprintId: number,
    printProviderId: number
  ) => {
    try {
      const response = await fetch(
        `/api/printify/catalog/${blueprintId}/variants?printProviderId=${printProviderId}`
      );
      if (!response.ok) throw new Error("Failed to fetch variants");
      const data = await response.json();

      if (Array.isArray(data)) {
        const variantsWithPrice = data.map(
          (variant: {
            id: number;
            title?: string;
            name?: string;
            price?: number;
            cost?: number;
            base_price?: number;
            is_enabled?: boolean;
          }): Variant => ({
            id: variant.id,
            title: variant.title || variant.name || "Unknown Variant",
            price: 2000, // Default $20.00
            is_enabled: true,
          })
        );
        setVariants(variantsWithPrice);
      } else {
        setVariants([]);
      }
    } catch (error) {
      console.error("Error fetching variants:", error);
    }
  };

  // Handle blueprint selection
  const handleBlueprintSelect = (blueprint: Blueprint) => {
    setSelectedBlueprint(blueprint);
    setSelectedPrintProvider(null);
    setPrintProviders([]);
    setVariants([]);
    setProductData((prev) => ({
      ...prev,
      blueprintId: blueprint.id,
      printProviderId: null,
      variants: [],
    }));

    fetchPrintProviders(blueprint.id);
  };

  // Handle print provider selection
  const handlePrintProviderSelect = (provider: PrintProvider) => {
    setSelectedPrintProvider(provider);
    setVariants([]);

    if (selectedBlueprint) {
      fetchVariants(selectedBlueprint.id, provider.id);
    }

    setProductData((prev) => ({
      ...prev,
      printProviderId: provider.id,
      variants: [],
    }));
  };

  // Handle provider click to show details
  const handleProviderClick = (provider: PrintProvider) => {
    // If already selected, toggle the details view
    if (selectedPrintProvider?.id === provider.id) {
      if (hoveredProvider?.id === provider.id) {
        setHoveredProvider(null);
      } else {
        setHoveredProvider(provider);
        if (selectedBlueprint && !providerDetails[provider.id]) {
          fetchProviderDetails(selectedBlueprint.id, provider.id);
        }
      }
    } else {
      // Select the provider and show details
      handlePrintProviderSelect(provider);
      setHoveredProvider(provider);
      if (selectedBlueprint && !providerDetails[provider.id]) {
        fetchProviderDetails(selectedBlueprint.id, provider.id);
      }
    }
  };

  // Handle file upload
  const handleFileUpload = useCallback(async (files: FileList | File[]) => {
    const fileArray = Array.from(files);

    // Upload each file to Printify
    for (const file of fileArray) {
      await uploadFileToPrintify(file);
    }
  }, []);

  // Upload file to Printify
  const uploadFileToPrintify = async (file: File) => {
    try {
      setUploadProgress(`Uploading ${file.name}...`);

      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/printify/uploads/upload", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`Failed to upload ${file.name}`);
      }

      const data = await response.json();

      setUploadedImages((prev) => [
        ...prev,
        {
          id: data.id,
          previewUrl: data.preview_url || URL.createObjectURL(file),
          fileName: file.name,
        },
      ]);

      setProductData((prev) => ({
        ...prev,
        uploadedImages: [
          ...prev.uploadedImages,
          {
            id: data.id,
            previewUrl: data.preview_url || URL.createObjectURL(file),
            fileName: file.name,
          },
        ],
      }));
    } catch (error) {
      console.error("Upload error:", error);
      alert(`Failed to upload ${file.name}: ${error}`);
    } finally {
      setUploadProgress("");
    }
  };

  // Handle drag and drop
  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setDragActive(false);

      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        handleFileUpload(e.dataTransfer.files);
      }
    },
    [handleFileUpload]
  );

  // Handle file input change
  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileUpload(e.target.files);
    }
  };

  // Remove uploaded image
  const removeUploadedImage = (imageId: string) => {
    setUploadedImages((prev) => prev.filter((img) => img.id !== imageId));
    setProductData((prev) => ({
      ...prev,
      uploadedImages: prev.uploadedImages.filter((img) => img.id !== imageId),
    }));
  };

  // Update variant price
  const updateVariantPrice = (variantId: number, price: number) => {
    setVariants((prev) =>
      prev.map((v) => (v.id === variantId ? { ...v, price } : v))
    );

    setProductData((prev) => ({
      ...prev,
      variants: prev.variants.map((v) =>
        v.id === variantId ? { ...v, price } : v
      ),
    }));
  };

  // Toggle variant enabled/disabled
  const toggleVariant = (variantId: number) => {
    setVariants((prev) =>
      prev.map((v) =>
        v.id === variantId ? { ...v, is_enabled: !v.is_enabled } : v
      )
    );

    setProductData((prev) => ({
      ...prev,
      variants: prev.variants.map((v) =>
        v.id === variantId ? { ...v, is_enabled: !v.is_enabled } : v
      ),
    }));
  };

  // Create product
  const createProduct = async () => {
    if (!selectedShop || !selectedBlueprint || !selectedPrintProvider) {
      alert("Please select a shop, blueprint, and print provider");
      return;
    }

    if (uploadedImages.length === 0) {
      alert("Please upload at least one image");
      return;
    }

    if (productData.title.trim() === "") {
      alert("Please enter a product title");
      return;
    }

    try {
      setUploadProgress("Creating product...");

      // Prepare variants data
      const enabledVariants = variants.filter((v) => v.is_enabled);
      const variantIds = enabledVariants.map((v) => v.id);

      // Prepare images data
      const imagesData = uploadedImages.map((img) => ({
        id: img.id,
        x: 0.5,
        y: 0.5,
        scale: 1,
        angle: 0,
        position: "front",
      }));

      const response = await fetch("/api/printify/products/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          shopId: selectedShop,
          productData: {
            title: productData.title,
            description:
              productData.description ||
              `A custom ${selectedBlueprint.title} product`,
            blueprint_id: selectedBlueprint.id,
            print_provider_id: selectedPrintProvider.id,
            variants: enabledVariants,
            print_areas: [
              {
                variant_ids: variantIds,
                placeholders: [
                  {
                    position: "front",
                    images: imagesData,
                  },
                ],
              },
            ],
          },
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to create product");
      }

      const data = await response.json();
      alert(`Product created successfully! ID: ${data.id}`);

      // Reset form
      setProductData({
        title: "",
        description: "",
        blueprintId: null,
        printProviderId: null,
        variants: [],
        images: [],
        uploadedImages: [],
      });
      setSelectedBlueprint(null);
      setSelectedPrintProvider(null);
      setUploadedImages([]);
      setVariants([]);
      setActiveStep(1);
    } catch (error) {
      console.error("Error creating product:", error);
      alert(`Failed to create product: ${error}`);
    } finally {
      setUploadProgress("");
    }
  };

  // Fetch provider details including variants
  const fetchProviderDetails = async (
    blueprintId: number,
    providerId: number
  ) => {
    // Check if we already have the details
    if (providerDetails[providerId] && !providerDetails[providerId].loading) {
      return;
    }

    // Set loading state
    setProviderDetails((prev) => ({
      ...prev,
      [providerId]: { ...prev[providerId], loading: true, error: undefined },
    }));

    try {
      const response = await fetch(
        `/api/printify/catalog/${blueprintId}/variants?printProviderId=${providerId}`
      );

      if (!response.ok) {
        throw new Error("Failed to fetch provider details");
      }

      const data = await response.json();

      if (Array.isArray(data)) {
        // Log the first variant to see the data structure
        if (data.length > 0) {
          console.log("Variant data structure:", data[0]);
        }

        // Process variants to ensure they have the expected structure
        const processedVariants = data.map(
          (variant: {
            id: number;
            title?: string;
            name?: string;
            price?: number;
            cost?: number;
            base_price?: number;
            is_enabled?: boolean;
            [key: string]: unknown;
          }): Variant => ({
            id: variant.id,
            title: variant.title || variant.name || "Unknown Variant",
            price: variant.price || variant.cost || variant.base_price || 2000, // Default to $20.00 if no price
            is_enabled: variant.is_enabled !== false, // Default to true if not specified
          })
        );

        setProviderDetails((prev) => ({
          ...prev,
          [providerId]: {
            variants: processedVariants,
            loading: false,
          },
        }));
      } else {
        setProviderDetails((prev) => ({
          ...prev,
          [providerId]: {
            variants: [],
            loading: false,
            error: "Invalid response format",
          },
        }));
      }
    } catch (error) {
      console.error("Error fetching provider details:", error);
      setProviderDetails((prev) => ({
        ...prev,
        [providerId]: {
          variants: [],
          loading: false,
          error: "Failed to load details",
        },
      }));
    }
  };

  // Handle provider hover
  const handleProviderHover = (provider: PrintProvider) => {
    setHoveredProvider(provider);
    if (selectedBlueprint && !providerDetails[provider.id]) {
      fetchProviderDetails(selectedBlueprint.id, provider.id);
    }
  };

  // Handle provider hover out
  const handleProviderHoverOut = () => {
    setHoveredProvider(null);
  };

  const steps = [
    { id: 1, title: "Product Info", icon: Package },
    { id: 2, title: "Upload Images", icon: Upload },
    { id: 3, title: "Customize", icon: Settings },
    { id: 4, title: "Preview", icon: Eye },
  ];

  if (!selectedShop) {
    return (
      <div className="text-center py-12 text-gray-500">
        <Plus className="w-12 h-12 mx-auto mb-4 text-gray-300" />
        <p>Please select a shop first to create products.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold text-gray-900">Create Product</h2>
        {uploadProgress && (
          <div className="flex items-center gap-2 text-sm text-blue-600">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
            {uploadProgress}
          </div>
        )}
      </div>

      {/* Progress Steps */}
      <div className="flex items-center justify-between mb-8">
        {steps.map((step, _index) => {
          const Icon = step.icon;
          const isActive = activeStep === step.id;
          const isCompleted = activeStep > step.id;

          return (
            <div key={step.id} className="flex items-center">
              <div
                className={`flex items-center justify-center w-10 h-10 rounded-full border-2 ${
                  isActive
                    ? "border-blue-500 bg-blue-500 text-white"
                    : isCompleted
                    ? "border-green-500 bg-green-500 text-white"
                    : "border-gray-300 bg-gray-50 text-gray-400"
                }`}
              >
                {isCompleted ? (
                  <CheckCircle className="w-5 h-5" />
                ) : (
                  <Icon className="w-5 h-5" />
                )}
              </div>
              <span
                className={`ml-2 text-sm font-medium ${
                  isActive
                    ? "text-blue-600"
                    : isCompleted
                    ? "text-green-600"
                    : "text-gray-500"
                }`}
              >
                {step.title}
              </span>
              {_index < steps.length - 1 && (
                <div
                  className={`w-16 h-0.5 mx-4 ${
                    isCompleted ? "bg-green-500" : "bg-gray-300"
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Step 1: Product Info */}
      {activeStep === 1 && (
        <div className="space-y-6">
          <div className="bg-white rounded-lg border p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Product Information
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Product Title *
                </label>
                <input
                  type="text"
                  value={productData.title}
                  onChange={(e) =>
                    setProductData((prev) => ({
                      ...prev,
                      title: e.target.value,
                    }))
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter product title..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description
                </label>
                <textarea
                  value={productData.description}
                  onChange={(e) =>
                    setProductData((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter product description..."
                />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg border p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Select Product Type
            </h3>

            {blueprints.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Package className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <p>Loading product types...</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {blueprints.slice(0, 12).map((blueprint) => (
                  <div
                    key={blueprint.id}
                    onClick={() => handleBlueprintSelect(blueprint)}
                    className={`cursor-pointer border-2 rounded-lg p-4 transition-all ${
                      selectedBlueprint?.id === blueprint.id
                        ? "border-blue-500 bg-blue-50"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    {blueprint.images && blueprint.images[0] && (
                      <div className="w-full h-24 mb-3 relative">
                        <Image
                          src={blueprint.images[0]}
                          alt={blueprint.title}
                          fill
                          className="object-cover rounded"
                        />
                      </div>
                    )}
                    <h4 className="font-medium text-sm text-gray-900 mb-1">
                      {blueprint.title}
                    </h4>
                    <p className="text-xs text-gray-500">{blueprint.brand}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {selectedBlueprint && printProviders.length > 0 && (
            <div className="bg-white rounded-lg border p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Select Print Provider
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {printProviders.map((provider) => (
                  <div
                    key={provider.id}
                    onClick={() => handleProviderClick(provider)}
                    onMouseEnter={() => handleProviderHover(provider)}
                    onMouseLeave={handleProviderHoverOut}
                    className={`relative cursor-pointer border-2 rounded-lg p-4 transition-all ${
                      selectedPrintProvider?.id === provider.id
                        ? "border-blue-500 bg-blue-50"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900 mb-1">
                          {provider.title}
                        </h4>
                        {provider.location && (
                          <p className="text-sm text-gray-500 flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {provider.location.city},{" "}
                            {provider.location.country}
                          </p>
                        )}
                      </div>
                      <Info className="w-4 h-4 text-gray-400" />
                    </div>

                    {/* Provider Details Tooltip */}
                    {hoveredProvider?.id === provider.id && (
                      <div className="absolute z-50 left-full ml-2 top-0 w-80 bg-white border border-gray-200 rounded-lg shadow-lg p-4">
                        <div className="flex items-center justify-between mb-3">
                          <h5 className="font-semibold text-gray-900">
                            {provider.title}
                          </h5>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setHoveredProvider(null);
                            }}
                            className="text-gray-400 hover:text-gray-600"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>

                        {provider.location && (
                          <div className="flex items-center gap-2 mb-3 text-sm text-gray-600">
                            <MapPin className="w-4 h-4" />
                            <span>
                              {provider.location.city},{" "}
                              {provider.location.country}
                            </span>
                          </div>
                        )}

                        <div className="border-t pt-3">
                          <h6 className="font-medium text-gray-900 mb-2 flex items-center gap-2">
                            <Palette className="w-4 h-4" />
                            Available Variants
                          </h6>

                          {providerDetails[provider.id]?.loading ? (
                            <div className="flex items-center gap-2 text-sm text-gray-500">
                              <Loader2 className="w-4 h-4 animate-spin" />
                              Loading variants...
                            </div>
                          ) : providerDetails[provider.id]?.error ? (
                            <div className="text-sm text-red-500">
                              {providerDetails[provider.id].error}
                            </div>
                          ) : providerDetails[provider.id]?.variants ? (
                            <div className="space-y-2 max-h-40 overflow-y-auto">
                              {providerDetails[provider.id].variants.map(
                                (variant) => (
                                  <div
                                    key={variant.id}
                                    className="flex items-center justify-between text-sm p-2 bg-gray-50 rounded"
                                  >
                                    <span className="text-gray-700">
                                      {variant.title}
                                    </span>
                                    <div className="flex items-center gap-2">
                                      <span className="text-green-600 font-medium">
                                        {variant.price && !isNaN(variant.price)
                                          ? `$${(variant.price / 100).toFixed(
                                              2
                                            )}`
                                          : "Price not available"}
                                      </span>
                                      {variant.is_enabled ? (
                                        <CheckCircle className="w-3 h-3 text-green-500" />
                                      ) : (
                                        <AlertCircle className="w-3 h-3 text-gray-400" />
                                      )}
                                    </div>
                                  </div>
                                )
                              )}
                            </div>
                          ) : (
                            <div className="text-sm text-gray-500">
                              No variant information available
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex justify-end">
            <button
              onClick={() => setActiveStep(2)}
              disabled={
                !selectedBlueprint ||
                !selectedPrintProvider ||
                !productData.title.trim()
              }
              className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next: Upload Images
            </button>
          </div>
        </div>
      )}

      {/* Step 2: Upload Images */}
      {activeStep === 2 && (
        <div className="space-y-6">
          <div className="bg-white rounded-lg border p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Upload Product Images
            </h3>

            <div
              className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                dragActive ? "border-blue-500 bg-blue-50" : "border-gray-300"
              }`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              <Upload className="w-12 h-12 mx-auto mb-4 text-gray-400" />
              <p className="text-lg font-medium text-gray-900 mb-2">
                Drop images here or click to browse
              </p>
              <p className="text-sm text-gray-500 mb-4">
                Supports JPG, PNG, GIF up to 20MB each
              </p>
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handleFileInputChange}
                className="hidden"
                id="file-upload"
              />
              <label
                htmlFor="file-upload"
                className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors cursor-pointer"
              >
                Choose Files
              </label>
            </div>
          </div>

          {uploadedImages.length > 0 && (
            <div className="bg-white rounded-lg border p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Uploaded Images
              </h3>

              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {uploadedImages.map((image) => (
                  <div key={image.id} className="relative group">
                    <div className="w-full h-32 relative">
                      <Image
                        src={image.previewUrl}
                        alt={image.fileName}
                        fill
                        className="object-cover rounded-lg"
                      />
                    </div>
                    <button
                      onClick={() => removeUploadedImage(image.id)}
                      className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="w-4 h-4" />
                    </button>
                    <p className="text-xs text-gray-600 mt-2 truncate">
                      {image.fileName}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex justify-between">
            <button
              onClick={() => setActiveStep(1)}
              className="bg-gray-500 text-white px-6 py-2 rounded-lg hover:bg-gray-600 transition-colors"
            >
              Back
            </button>
            <button
              onClick={() => setActiveStep(3)}
              disabled={uploadedImages.length === 0}
              className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next: Customize
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Customize */}
      {activeStep === 3 && (
        <div className="space-y-6">
          <div className="bg-white rounded-lg border p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Customize Variants
            </h3>

            {variants.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Settings className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <p>Loading variants...</p>
              </div>
            ) : (
              <div className="space-y-4">
                {variants.map((variant) => (
                  <div
                    key={variant.id}
                    className="flex items-center justify-between p-4 border rounded-lg"
                  >
                    <div className="flex items-center gap-4">
                      <input
                        type="checkbox"
                        checked={variant.is_enabled}
                        onChange={() => toggleVariant(variant.id)}
                        className="w-4 h-4 text-blue-600"
                      />
                      <div>
                        <h4 className="font-medium text-gray-900">
                          {variant.title}
                        </h4>
                        <p className="text-sm text-gray-500">
                          Variant ID: {variant.id}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <DollarSign className="w-4 h-4 text-gray-400" />
                      <input
                        type="number"
                        value={variant.price / 100}
                        onChange={(e) =>
                          updateVariantPrice(
                            variant.id,
                            Math.round(parseFloat(e.target.value) * 100)
                          )
                        }
                        className="w-20 px-2 py-1 border border-gray-300 rounded text-sm"
                        min="0"
                        step="0.01"
                        disabled={!variant.is_enabled}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-between">
            <button
              onClick={() => setActiveStep(2)}
              className="bg-gray-500 text-white px-6 py-2 rounded-lg hover:bg-gray-600 transition-colors"
            >
              Back
            </button>
            <button
              onClick={() => setActiveStep(4)}
              disabled={variants.filter((v) => v.is_enabled).length === 0}
              className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next: Preview
            </button>
          </div>
        </div>
      )}

      {/* Step 4: Preview */}
      {activeStep === 4 && (
        <div className="space-y-6">
          <div className="bg-white rounded-lg border p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Product Preview
            </h3>

            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-medium text-gray-900 mb-2">
                  Product Details
                </h4>
                <div className="space-y-2 text-sm">
                  <p>
                    <strong>Title:</strong> {productData.title}
                  </p>
                  <p>
                    <strong>Description:</strong>{" "}
                    {productData.description || "No description"}
                  </p>
                  <p>
                    <strong>Blueprint:</strong> {selectedBlueprint?.title}
                  </p>
                  <p>
                    <strong>Print Provider:</strong>{" "}
                    {selectedPrintProvider?.title}
                  </p>
                  <p>
                    <strong>Images:</strong> {uploadedImages.length}
                  </p>
                  <p>
                    <strong>Variants:</strong>{" "}
                    {variants.filter((v) => v.is_enabled).length}
                  </p>
                </div>
              </div>

              <div>
                <h4 className="font-medium text-gray-900 mb-2">
                  Product Images
                </h4>
                <div className="grid grid-cols-2 gap-2">
                  {uploadedImages.map((image) => (
                    <div key={image.id} className="w-full h-20 relative">
                      <Image
                        src={image.previewUrl}
                        alt={image.fileName}
                        fill
                        className="object-cover rounded"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg border p-6">
            <h4 className="font-medium text-gray-900 mb-4">
              Selected Variants
            </h4>
            <div className="space-y-2">
              {variants
                .filter((v) => v.is_enabled)
                .map((variant) => (
                  <div
                    key={variant.id}
                    className="flex justify-between items-center p-2 bg-gray-50 rounded"
                  >
                    <span className="text-sm">{variant.title}</span>
                    <span className="text-sm font-medium">
                      ${(variant.price / 100).toFixed(2)}
                    </span>
                  </div>
                ))}
            </div>
          </div>

          <div className="flex justify-between">
            <button
              onClick={() => setActiveStep(3)}
              className="bg-gray-500 text-white px-6 py-2 rounded-lg hover:bg-gray-600 transition-colors"
            >
              Back
            </button>
            <button
              onClick={createProduct}
              disabled={loading}
              className="bg-green-500 text-white px-6 py-2 rounded-lg hover:bg-green-600 transition-colors disabled:opacity-50"
            >
              {loading ? "Creating..." : "Create Product"}
            </button>
          </div>
        </div>
      )}

      {/* Quick Create Option */}
      <div className="bg-gray-50 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Quick Create (Legacy)
        </h3>
        <p className="text-sm text-gray-600 mb-4">
          Create a simple test product with default settings.
        </p>
        <button
          onClick={onCreateTestProduct}
          disabled={loading}
          className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors disabled:opacity-50"
        >
          {loading ? "Creating..." : "Create Test Product"}
        </button>
      </div>
    </div>
  );
}
