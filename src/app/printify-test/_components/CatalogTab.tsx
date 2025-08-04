"use client";

import React from "react";
import Image from "next/image";
import { Package } from "lucide-react";
import {
  PrintifyBlueprint,
  PrintifyProvider,
  PrintifyBlueprintDetails,
} from "./types";

interface CatalogTabProps {
  blueprints: PrintifyBlueprint[];
  catalogSearch: string;
  catalogPage: number;
  catalogTotal: number;
  catalogPerPage: number;
  selectedBlueprint: PrintifyBlueprint | null;
  blueprintDetails: PrintifyBlueprintDetails | null;
  selectedShop: number | null;
  loading: boolean;
  onSearchChange: (search: string) => void;
  onSearch: () => void;
  onClearSearch: () => void;
  onRefresh: () => void;
  onBlueprintSelect: (blueprint: PrintifyBlueprint) => void;
  onBlueprintDetailsClose: () => void;
  onFetchBlueprintDetails: (blueprintId: number) => void;
  onCreateProduct: () => void;
}

export default function CatalogTab({
  blueprints,
  catalogSearch,
  catalogPage,
  catalogTotal,
  catalogPerPage,
  selectedBlueprint,
  blueprintDetails,
  selectedShop,
  loading,
  onSearchChange,
  onSearch,
  onClearSearch,
  onRefresh,
  onBlueprintSelect,
  onBlueprintDetailsClose,
  onFetchBlueprintDetails,
  onCreateProduct,
}: CatalogTabProps) {
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-semibold text-gray-900">
          Product Catalog
        </h2>
        <button
          onClick={onRefresh}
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
            onChange={(e) => onSearchChange(e.target.value)}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            onKeyPress={(e) => {
              if (e.key === "Enter") {
                onSearch();
              }
            }}
          />
          <button
            onClick={onSearch}
            className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors"
          >
            Search
          </button>
          <button
            onClick={onClearSearch}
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
            {(Array.isArray(blueprints) ? blueprints : []).map((blueprint) => (
              <div
                key={blueprint.id}
                className="border border-gray-200 rounded-lg p-4 cursor-pointer hover:border-blue-300 transition-colors"
                onClick={() => {
                  onBlueprintSelect(blueprint);
                  onFetchBlueprintDetails(blueprint.id);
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
            ))}
          </div>

          {/* Pagination */}
          {catalogTotal > 0 && Math.ceil(catalogTotal / catalogPerPage) > 1 && (
            <div className="mt-6 flex items-center justify-center gap-2">
              <button
                onClick={() => {
                  onSearch();
                }}
                disabled={catalogPage <= 1}
                className="px-3 py-1 border border-gray-300 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
              >
                Previous
              </button>
              <span className="px-3 py-1 text-sm">
                Page {catalogPage} of {Math.ceil(catalogTotal / catalogPerPage)}{" "}
                (Total: {catalogTotal}, Per page: {catalogPerPage})
              </span>
              <button
                onClick={() => {
                  onSearch();
                }}
                disabled={
                  catalogPage >= Math.ceil(catalogTotal / catalogPerPage)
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
                  onClick={onBlueprintDetailsClose}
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
                      <strong>Brand:</strong> {selectedBlueprint.brand}
                    </p>
                    <p>
                      <strong>Model:</strong> {selectedBlueprint.model}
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
                        {selectedBlueprint.images.map((image, index) => (
                          <Image
                            key={index}
                            src={image}
                            alt={`${selectedBlueprint.title} ${index + 1}`}
                            width={200}
                            height={96}
                            className="w-full h-24 object-cover rounded"
                          />
                        ))}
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
                      {blueprintDetails.print_providers.length > 5 && (
                        <p className="text-xs text-gray-500">
                          +{blueprintDetails.print_providers.length - 5} more
                          providers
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
                  onClick={onBlueprintDetailsClose}
                  className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600 transition-colors"
                >
                  Close
                </button>
                {selectedShop && (
                  <button
                    onClick={onCreateProduct}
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
  );
}
