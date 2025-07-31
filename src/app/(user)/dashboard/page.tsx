"use client";

import { useState, useEffect } from "react";
import { Site, builderAPI } from "@/lib/api";
import { BarChart3, Layout, Package } from "lucide-react";
import Link from "next/link";
import useCurrentUser from "@/hooks/useCurrentUser";
import AnalyticsView from "./_components/AnalyticsView";
import SitesView from "./_components/SitesView";
import ProductsView from "./_components/ProductsView";

export default function DashboardPage() {
  const user = useCurrentUser();
  const [sites, setSites] = useState<Site[]>([]);
  const [productCount, setProductCount] = useState<number>(0);
  const [_loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeView, setActiveView] = useState<
    "analytics" | "sites" | "products"
  >("analytics");

  const loadSites = async () => {
    try {
      setLoading(true);
      setError(null);
      const sitesData = await builderAPI.getSites();
      setSites(sitesData);
    } catch (err) {
      setError("Failed to load sites");
      console.error("Error loading sites:", err);
    } finally {
      setLoading(false);
    }
  };

  const loadProductCount = async () => {
    try {
      const response = await fetch("/api/products");
      if (response.ok) {
        const products = await response.json();
        setProductCount(products.length);
      }
    } catch (err) {
      console.error("Error loading product count:", err);
    }
  };

  // Load initial data when user changes
  useEffect(() => {
    if (user) {
      loadSites();
      loadProductCount();
    }
  }, [user]);

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-semibold mb-4">
            Please sign in to access the dashboard
          </h2>
          <Link href="/auth/login" className="text-blue-600 hover:underline">
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <div className="w-64 bg-white shadow-sm border-r">
        <div className="p-6">
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 text-sm mt-1">
            Welcome back{user?.name ? `, ${user.name}` : ""}!
          </p>
        </div>

        <nav className="px-4 pb-4">
          <div className="space-y-1">
            <button
              onClick={() => setActiveView("analytics")}
              className={`w-full flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                activeView === "analytics"
                  ? "bg-blue-50 text-blue-700 border-r-2 border-blue-600"
                  : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
              }`}
            >
              <BarChart3 className="w-5 h-5 mr-3" />
              Analytics
            </button>

            <button
              onClick={() => setActiveView("sites")}
              className={`w-full flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                activeView === "sites"
                  ? "bg-blue-50 text-blue-700 border-r-2 border-blue-600"
                  : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
              }`}
            >
              <Layout className="w-5 h-5 mr-3" />
              Sites ({sites.length})
            </button>

            <button
              onClick={() => setActiveView("products")}
              className={`w-full flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                activeView === "products"
                  ? "bg-blue-50 text-blue-700 border-r-2 border-blue-600"
                  : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
              }`}
            >
              <Package className="w-5 h-5 mr-3" />
              Products ({productCount})
            </button>
          </div>
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1">
        <main className="p-8">
          {error && (
            <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
              {error}
            </div>
          )}

          {/* Analytics View */}
          {activeView === "analytics" && <AnalyticsView user={user} />}

          {/* Sites View */}
          {activeView === "sites" && <SitesView user={user} />}

          {/* Products View */}
          {activeView === "products" && (
            <ProductsView user={user} sites={sites} />
          )}
        </main>
      </div>
    </div>
  );
}
