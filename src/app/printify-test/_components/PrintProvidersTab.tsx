"use client";

import React from "react";
import { Package } from "lucide-react";
import { PrintifyProvider } from "./types";

interface PrintProvidersTabProps {
  printProviders: PrintifyProvider[];
  _loading: boolean;
  onRefresh: () => void;
}

export default function PrintProvidersTab({
  printProviders,
  _loading,
  onRefresh,
}: PrintProvidersTabProps) {
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-semibold text-gray-900">
          Print Providers
        </h2>
        <button
          onClick={onRefresh}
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
          {(Array.isArray(printProviders) ? printProviders : []).map(
            (provider, index) => {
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
            }
          )}
        </div>
      )}
    </div>
  );
}
