"use client";

import React, { useState, useEffect } from "react";
import {
  Package,
  MapPin,
  Info,
  X,
  Loader2,
  CheckCircle,
  AlertCircle,
  Palette,
} from "lucide-react";
import Image from "next/image";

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

interface ProductInfoProps {
  selectedShop: number | null;
  productData: {
    title: string;
    description: string;
    blueprintId: number | null;
    printProviderId: number | null;
  };
  onProductDataChange: (data: {
    title?: string;
    description?: string;
    blueprintId?: number | null;
    printProviderId?: number | null;
  }) => void;
  onBlueprintSelect: (blueprint: Blueprint) => void;
  onPrintProviderSelect: (provider: PrintProvider) => void;
  onProviderDetailsFetch: (blueprintId: number, providerId: number) => void;
  providerDetails: Record<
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
  >;
}

export default function ProductInfo({
  selectedShop,
  productData,
  onProductDataChange,
  onBlueprintSelect,
  onPrintProviderSelect,
  onProviderDetailsFetch,
  providerDetails,
}: ProductInfoProps) {
  const [blueprints, setBlueprints] = useState<Blueprint[]>([]);
  const [selectedBlueprint, setSelectedBlueprint] = useState<Blueprint | null>(
    null
  );
  const [printProviders, setPrintProviders] = useState<PrintProvider[]>([]);
  const [selectedPrintProvider, setSelectedPrintProvider] =
    useState<PrintProvider | null>(null);
  const [hoveredProvider, setHoveredProvider] = useState<PrintProvider | null>(
    null
  );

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

  // Handle blueprint selection
  const handleBlueprintSelect = (blueprint: Blueprint) => {
    setSelectedBlueprint(blueprint);
    setSelectedPrintProvider(null);
    setPrintProviders([]);
    onProductDataChange({
      blueprintId: blueprint.id,
      printProviderId: null,
    });

    fetchPrintProviders(blueprint.id);
    onBlueprintSelect(blueprint);
  };

  // Handle print provider selection
  const handlePrintProviderSelect = (provider: PrintProvider) => {
    setSelectedPrintProvider(provider);
    onProductDataChange({
      printProviderId: provider.id,
    });
    onPrintProviderSelect(provider);
  };

  // Handle provider click to show details
  const handleProviderClick = (provider: PrintProvider) => {
    if (selectedPrintProvider?.id === provider.id) {
      if (hoveredProvider?.id === provider.id) {
        setHoveredProvider(null);
      } else {
        setHoveredProvider(provider);
        if (selectedBlueprint && !providerDetails[provider.id]) {
          onProviderDetailsFetch(selectedBlueprint.id, provider.id);
        }
      }
    } else {
      handlePrintProviderSelect(provider);
      setHoveredProvider(provider);
      if (selectedBlueprint && !providerDetails[provider.id]) {
        onProviderDetailsFetch(selectedBlueprint.id, provider.id);
      }
    }
  };

  // Handle provider hover
  const handleProviderHover = (provider: PrintProvider) => {
    setHoveredProvider(provider);
    if (selectedBlueprint && !providerDetails[provider.id]) {
      onProviderDetailsFetch(selectedBlueprint.id, provider.id);
    }
  };

  // Handle provider hover out
  const handleProviderHoverOut = () => {
    setHoveredProvider(null);
  };

  if (!selectedShop) {
    return (
      <div className="text-center py-12 text-gray-500">
        <Package className="w-12 h-12 mx-auto mb-4 text-gray-300" />
        <p>Please select a shop first to create products.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Product Information */}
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
                onProductDataChange({
                  title: e.target.value,
                })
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
                onProductDataChange({
                  description: e.target.value,
                })
              }
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter product description..."
            />
          </div>
        </div>
      </div>

      {/* Select Product Type */}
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

      {/* Select Print Provider */}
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
                        {provider.location.city}, {provider.location.country}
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
                          {provider.location.city}, {provider.location.country}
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
                                      ? `$${(variant.price / 100).toFixed(2)}`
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
    </div>
  );
}
