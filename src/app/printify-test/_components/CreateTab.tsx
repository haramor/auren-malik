"use client";

import React, { useState, useCallback, useEffect } from "react";
import {
  Plus,
  Upload,
  X,
  Eye,
  CheckCircle,
  Package,
  Settings,
  Globe,
} from "lucide-react";
import Image from "next/image";
import ProductInfo from "./ProductInfo";
import VariantCustomizer from "./VariantCustomizer";
import { builderAPI } from "@/lib/api";

interface CreateTabProps {
  selectedShop: number | null;
  loading: boolean;
  onCreateTestProduct: () => void;
}

interface Site {
  id: string;
  title: string;
  subdomain: string;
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
  const [selectedBlueprint, setSelectedBlueprint] = useState<Blueprint | null>(
    null
  );
  const [selectedPrintProvider, setSelectedPrintProvider] =
    useState<PrintProvider | null>(null);
  const [selectedSite, setSelectedSite] = useState<Site | null>(null);
  const [sites, setSites] = useState<Site[]>([]);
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

  // Fetch user's sites
  useEffect(() => {
    const fetchSites = async () => {
      try {
        const sitesData = await builderAPI.getSites();
        setSites(sitesData);
      } catch (error) {
        console.error("Error fetching sites:", error);
      }
    };
    fetchSites();
  }, []);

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
            price: variant.price || variant.cost || variant.base_price || 2000, // Use actual price or default to $20.00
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
    setVariants([]);
    setProductData((prev) => ({
      ...prev,
      blueprintId: blueprint.id,
      printProviderId: null,
      variants: [],
    }));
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

  // Toggle all variants of a specific color (overrides size selections)
  const toggleColorVariants = (color: string, enabled: boolean) => {
    setVariants((prev) =>
      prev.map((v) => {
        const variantColor = v.title.split(" / ")[0]?.trim() || v.title.trim();
        return variantColor === color ? { ...v, is_enabled: enabled } : v;
      })
    );

    setProductData((prev) => ({
      ...prev,
      variants: prev.variants.map((v) => {
        const variantColor = v.title.split(" / ")[0]?.trim() || v.title.trim();
        return variantColor === color ? { ...v, is_enabled: enabled } : v;
      }),
    }));
  };

  // Toggle all variants of a specific size
  const toggleSizeVariants = (size: string, enabled: boolean) => {
    setVariants((prev) =>
      prev.map((v) => {
        const variantSize = v.title.split(" / ")[1]?.trim() || "";
        if (variantSize === size) {
          return { ...v, is_enabled: enabled };
        }
        return v;
      })
    );

    setProductData((prev) => ({
      ...prev,
      variants: prev.variants.map((v) => {
        const variantSize = v.title.split(" / ")[1]?.trim() || "";
        if (variantSize === size) {
          return { ...v, is_enabled: enabled };
        }
        return v;
      }),
    }));
  };

  // Create product
  const createProduct = async () => {
    if (!selectedShop || !selectedBlueprint || !selectedPrintProvider || !selectedSite) {
      alert("Please select a shop, blueprint, print provider, and site");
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
          siteId: selectedSite.id,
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
      alert(`Product created successfully! Printify ID: ${data.printifyProduct.id}, Database ID: ${data.databaseProduct.id}`);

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
      setSelectedSite(null);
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
          {/* Site Selection */}
          <div className="bg-white rounded-lg border p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Select Site
            </h3>
            <div className="space-y-4">
              <label className="block text-sm font-medium text-gray-700">
                Choose which site to save this product to:
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {sites.map((site) => (
                  <div
                    key={site.id}
                    className={`border-2 rounded-lg p-4 cursor-pointer transition-colors ${
                      selectedSite?.id === site.id
                        ? "border-blue-500 bg-blue-50"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                    onClick={() => setSelectedSite(site)}
                  >
                    <div className="flex items-center gap-3">
                      <Globe className="w-5 h-5 text-gray-500" />
                      <div>
                        <h4 className="font-medium text-gray-900">
                          {site.title}
                        </h4>
                        <p className="text-sm text-gray-500">
                          {site.subdomain}.yourdomain.com
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              {sites.length === 0 && (
                <p className="text-sm text-gray-500">
                  No sites found. Please create a site first.
                </p>
              )}
            </div>
          </div>

          <ProductInfo
            selectedShop={selectedShop}
            productData={productData}
            onProductDataChange={(data) =>
              setProductData((prev) => ({ ...prev, ...data }))
            }
            onBlueprintSelect={handleBlueprintSelect}
            onPrintProviderSelect={handlePrintProviderSelect}
            onProviderDetailsFetch={fetchProviderDetails}
            providerDetails={providerDetails}
          />

          <div className="flex justify-end">
            <button
              onClick={() => setActiveStep(2)}
              disabled={
                !selectedBlueprint ||
                !selectedPrintProvider ||
                !selectedSite ||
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

            <VariantCustomizer
              variants={variants}
              onVariantToggle={toggleVariant}
              onVariantPriceUpdate={updateVariantPrice}
              onColorToggle={toggleColorVariants}
              onSizeToggle={toggleSizeVariants}
            />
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
                    <strong>Site:</strong> {selectedSite?.title}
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
