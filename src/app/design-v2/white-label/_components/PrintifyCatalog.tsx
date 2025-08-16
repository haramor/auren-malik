"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { Package } from "lucide-react";

type PrintifyBlueprint = {
  id: number;
  title: string;
  brand: string;
  model: string;
  images: string[];
};

type PrintifyProvider = {
  id: number;
  title: string;
};

type PrintifyBlueprintDetails = {
  id: number;
  title: string;
  brand: string;
  model: string;
  images: string[];
  print_providers: PrintifyProvider[];
};

interface PrintifyCatalogProps {
  onSelect: (blueprint: PrintifyBlueprint) => void;
}

export default function PrintifyCatalog({ onSelect }: PrintifyCatalogProps) {
  const [blueprints, setBlueprints] = useState<PrintifyBlueprint[]>([]);
  const [catalogSearch, setCatalogSearch] = useState("");
  const [catalogTotal, setCatalogTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [selectedBlueprint, setSelectedBlueprint] =
    useState<PrintifyBlueprint | null>(null);
  const [blueprintDetails, setBlueprintDetails] =
    useState<PrintifyBlueprintDetails | null>(null);

  useEffect(() => {
    void fetchCatalog("");
  }, []);

  const fetchCatalog = async (search: string) => {
    setLoading(true);
    try {
      const url = search
        ? `/api/printify/catalog?search=${encodeURIComponent(search)}`
        : "/api/printify/catalog";
      const response = await fetch(url);
      if (!response.ok) throw new Error("Failed to fetch catalog");
      const data = await response.json();
      const items: PrintifyBlueprint[] = Array.isArray(data)
        ? data
        : Array.isArray(data?.data)
        ? data.data
        : [];
      setBlueprints(items);
      setCatalogTotal(items.length);
    } catch (_e) {
      setBlueprints([]);
      setCatalogTotal(0);
    } finally {
      setLoading(false);
    }
  };

  const fetchBlueprintDetails = async (blueprintId: number) => {
    try {
      const response = await fetch(`/api/printify/catalog/${blueprintId}`);
      if (!response.ok) throw new Error("Failed to fetch blueprint details");
      const data = (await response.json()) as PrintifyBlueprintDetails;
      setBlueprintDetails(data);
    } catch (_e) {
      setBlueprintDetails(null);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold">Product Catalog</h2>
      </div>

      <div className="mb-6">
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Search blueprints (e.g., 't-shirt', 'mug')..."
            value={catalogSearch}
            onChange={(e) => setCatalogSearch(e.target.value)}
            className="flex-1 px-4 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                void fetchCatalog(catalogSearch);
              }
            }}
          />
          <button
            onClick={() => fetchCatalog(catalogSearch)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Search
          </button>
          <button
            onClick={() => {
              setCatalogSearch("");
              void fetchCatalog("");
            }}
            className="bg-neutral-200 text-neutral-800 px-4 py-2 rounded-lg hover:bg-neutral-300 transition-colors"
          >
            Clear
          </button>
        </div>
      </div>

      <div className="mb-4 text-sm text-neutral-600">
        {loading
          ? "Loading..."
          : `Showing ${blueprints.length} of ${catalogTotal} blueprints${
              catalogSearch ? ` for "${catalogSearch}"` : ""
            }`}
      </div>

      {blueprints.length === 0 && !loading ? (
        <div className="text-center py-12 text-neutral-500">
          <Package className="w-10 h-10 mx-auto mb-4 text-neutral-300" />
          <p>No blueprints found</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {blueprints.map((bp) => (
            <div
              key={bp.id}
              className={`border border-neutral-200 rounded-lg p-4 cursor-pointer hover:border-blue-300 transition-colors ${
                selectedBlueprint?.id === bp.id ? "ring-2 ring-blue-500" : ""
              }`}
              onClick={() => {
                setSelectedBlueprint(bp);
                void fetchBlueprintDetails(bp.id);
              }}
            >
              <h3 className="font-medium text-neutral-900">{bp.title}</h3>
              <p className="text-xs text-neutral-600">
                {bp.brand} — {bp.model}
              </p>
              {bp.images?.[0] && (
                <Image
                  src={bp.images[0]}
                  alt={bp.title}
                  width={300}
                  height={160}
                  className="w-full h-32 object-cover rounded mt-2"
                />
              )}
              <div className="mt-3 text-xs text-blue-600">
                Click to view details →
              </div>
              <div className="mt-3">
                <button
                  className="w-full bg-green-600 text-white px-3 py-2 rounded hover:bg-green-700"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelect(bp);
                  }}
                >
                  Use This Blueprint
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedBlueprint && blueprintDetails && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-semibold text-neutral-900">
                  {selectedBlueprint.title}
                </h3>
                <button
                  onClick={() => {
                    setSelectedBlueprint(null);
                    setBlueprintDetails(null);
                  }}
                  className="text-neutral-500 hover:text-neutral-700"
                >
                  ✕
                </button>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold mb-2">Blueprint Details</h4>
                  <div className="text-sm space-y-1">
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
                  {selectedBlueprint.images?.length > 0 && (
                    <div className="mt-4">
                      <h5 className="font-semibold mb-2">Images</h5>
                      <div className="grid grid-cols-2 gap-2">
                        {selectedBlueprint.images.map((img, idx) => (
                          <Image
                            key={idx}
                            src={img}
                            alt={`${selectedBlueprint.title} ${idx + 1}`}
                            width={200}
                            height={96}
                            className="w-full h-24 object-cover rounded"
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div>
                  <h4 className="font-semibold mb-2">Print Providers</h4>
                  {blueprintDetails.print_providers?.length ? (
                    <div className="space-y-2">
                      {blueprintDetails.print_providers.slice(0, 5).map((p) => (
                        <div
                          key={p.id}
                          className="border border-neutral-200 rounded p-2"
                        >
                          <p className="text-sm font-medium">{p.title}</p>
                          <p className="text-xs text-neutral-600">ID: {p.id}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-neutral-500">
                      No providers found.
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
                  className="bg-neutral-200 text-neutral-800 px-4 py-2 rounded hover:bg-neutral-300"
                >
                  Close
                </button>
                <button
                  onClick={() => {
                    onSelect(selectedBlueprint);
                    setSelectedBlueprint(null);
                    setBlueprintDetails(null);
                  }}
                  className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                >
                  Use This Blueprint
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
