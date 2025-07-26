"use client";

import { useState, useEffect, useCallback } from "react";
import { Site, builderAPI } from "@/lib/api";
import { Button } from "@/components/ui/button";
import {
  Plus,
  Edit,
  Trash2,
  Eye,
  Globe,
  AlertTriangle,
  ShoppingCart,
  Users,
  DollarSign,
  Package,
  ChevronDown,
  BarChart3,
  Layout,
  TrendingUp,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import Link from "next/link";
import { useRouter } from "next/navigation";
import useCurrentUser from "@/hooks/useCurrentUser";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

// Add proper types for dashboard and chart data
interface DashboardData {
  analytics: {
    totalRevenue: number;
    totalOrders: number;
    uniqueCustomers: number;
    pendingOrders: number;
    revenueChange: number;
    ordersChange: number;
    customersChange: number;
    pendingChange: number;
  };
  topProducts: Array<{
    productName: string;
    subdomain: string;
    totalRevenue: number;
    totalSales: number;
    avgOrderValue: number;
  }>;
}

interface ChartDataItem {
  name: string;
  value: number;
  sales: number;
}

interface SalesDataItem {
  date: string;
  revenue: number;
  sales: number;
}

type ChartData = ChartDataItem[];

export default function DashboardPage() {
  const user = useCurrentUser();
  const router = useRouter();
  const [sites, setSites] = useState<Site[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [siteToDelete, setSiteToDelete] = useState<{
    id: string;
    name: string;
  } | null>(null);

  // Chart state
  const [chartTimeframe, setChartTimeframe] = useState<
    "7d" | "14d" | "30d" | "90d"
  >("7d");
  const [activeView, setActiveView] = useState<"analytics" | "sites">(
    "analytics"
  );
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(
    null
  );
  const [dashboardLoading, setDashboardLoading] = useState(true);
  const [chartData, setChartData] = useState<ChartData | null>(null);
  const [chartLoading, setChartLoading] = useState(false);

  // Create site form state
  const [newSite, setNewSite] = useState({
    title: "",
    subdomain: "",
    template: "ecomm" as
      | "ecomm"
      | "fashion"
      | "skincare"
      | "fitness"
      | "performance"
      | "tavi"
      | "minimalist"
      | "drinks"
      | "portfolio"
      | "business"
      | "blog",
    description: "",
    primaryColor: "#000000",
    secondaryColor: "#ffffff",
  });

  // Subdomain validation state
  const [subdomainValidation, setSubdomainValidation] = useState({
    checking: false,
    available: null as boolean | null,
    error: null as string | null,
  });

  const loadChartData = useCallback(async () => {
    try {
      setChartLoading(true);
      const response = await fetch(
        `/api/dashboard/sales?timeframe=${chartTimeframe}`
      );
      if (!response.ok) {
        throw new Error("Failed to fetch chart data");
      }
      const data = await response.json();
      // Transform the data to match the chart expectations
      const transformedData = data.salesData.map((item: SalesDataItem) => ({
        name: item.date,
        value: item.revenue / 100, // Convert cents to dollars
        sales: item.sales,
      }));
      setChartData(transformedData);
    } catch (err) {
      console.error("Error loading chart data:", err);
      setError("Failed to load chart data");
    } finally {
      setChartLoading(false);
    }
  }, [chartTimeframe]);

  // Load initial data when user changes
  useEffect(() => {
    if (user) {
      loadSites();
      loadDashboardData();
      // loadChartData();
    }
  }, [user]);

  // Load chart data when timeframe changes
  useEffect(() => {
    if (user) {
      loadChartData();
    }
  }, [chartTimeframe, user, loadChartData]);

  // Reset create form when switching tabs
  useEffect(() => {
    setShowCreateForm(false);
  }, [activeView]);

  // Debounced subdomain checking
  useEffect(() => {
    if (!newSite.subdomain || newSite.subdomain.length < 2) {
      setSubdomainValidation({ checking: false, available: null, error: null });
      return;
    }

    const timeoutId = setTimeout(async () => {
      setSubdomainValidation({ checking: true, available: null, error: null });

      try {
        const result = await builderAPI.checkSubdomainAvailability(
          newSite.subdomain
        );
        setSubdomainValidation({
          checking: false,
          available: result.available,
          error: result.error || null,
        });
      } catch (_error) {
        setSubdomainValidation({
          checking: false,
          available: false,
          error: "Failed to check availability",
        });
      }
    }, 500); // 500ms debounce

    return () => clearTimeout(timeoutId);
  }, [newSite.subdomain]);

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

  const loadDashboardData = async () => {
    try {
      setDashboardLoading(true);
      const response = await fetch("/api/dashboard");
      if (!response.ok) {
        throw new Error("Failed to fetch dashboard data");
      }
      const data = await response.json();
      setDashboardData(data);
    } catch (err) {
      console.error("Error loading dashboard data:", err);
      setError("Failed to load dashboard data");
    } finally {
      setDashboardLoading(false);
    }
  };

  const handleCreateSite = async (e: React.FormEvent) => {
    e.preventDefault();

    // Check subdomain availability before submitting
    if (subdomainValidation.available === false) {
      setError("Please choose an available subdomain");
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const createdSite = await builderAPI.createSite(newSite);
      setShowCreateForm(false);
      setNewSite({
        title: "",
        subdomain: "",
        template: "ecomm" as
          | "ecomm"
          | "fashion"
          | "skincare"
          | "fitness"
          | "performance"
          | "tavi"
          | "minimalist"
          | "drinks"
          | "portfolio"
          | "business"
          | "blog",
        description: "",
        primaryColor: "#000000",
        secondaryColor: "#ffffff",
      });
      setSubdomainValidation({ checking: false, available: null, error: null });

      // Redirect to the new site's dashboard
      router.push(`/dashboard/sites/${createdSite.id}`);
    } catch (err: unknown) {
      // Handle specific subdomain conflict error
      if (
        err instanceof Error &&
        (err.message.includes("Subdomain already exists") ||
          err.message.includes("400"))
      ) {
        setError(
          "This subdomain is already taken. Please choose a different one."
        );
        setSubdomainValidation({
          checking: false,
          available: false,
          error: "Subdomain already taken",
        });
      } else {
        setError("Failed to create site");
      }
      console.error("Error creating site:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteSite = (siteId: string, siteName: string) => {
    setSiteToDelete({ id: siteId, name: siteName });
    setShowDeleteModal(true);
  };

  const confirmDeleteSite = async () => {
    if (!siteToDelete) return;

    try {
      setLoading(true);
      await builderAPI.deleteSite(siteToDelete.id);
      await loadSites();
      setShowDeleteModal(false);
      setSiteToDelete(null);
    } catch (err) {
      setError("Failed to delete site");
      console.error("Error deleting site:", err);
    } finally {
      setLoading(false);
    }
  };

  const handlePublishSite = async (siteId: string, currentStatus: boolean) => {
    try {
      setLoading(true);
      await builderAPI.updateSite(siteId, { isPublished: !currentStatus });
      await loadSites();
    } catch (err) {
      setError("Failed to update site");
      console.error("Error updating site:", err);
    } finally {
      setLoading(false);
    }
  };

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

          {/* Create Site Form */}
          {showCreateForm && (
            <div className="mb-8 bg-white p-6 rounded-lg shadow-sm border">
              <h2 className="text-lg font-semibold mb-4">Create New Site</h2>
              <form onSubmit={handleCreateSite} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Site Title
                    </label>
                    <input
                      type="text"
                      value={newSite.title}
                      onChange={(e) =>
                        setNewSite({ ...newSite, title: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-md"
                      placeholder="My Awesome Site"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Subdomain
                    </label>
                    <div className="relative">
                      <div className="flex">
                        <input
                          type="text"
                          value={newSite.subdomain}
                          onChange={(e) =>
                            setNewSite({
                              ...newSite,
                              subdomain: e.target.value.toLowerCase(),
                            })
                          }
                          className={`flex-1 px-3 py-2 border rounded-l-md pr-10 ${
                            subdomainValidation.available === false
                              ? "border-red-300 focus:border-red-500"
                              : subdomainValidation.available === true
                              ? "border-green-300 focus:border-green-500"
                              : "border-gray-300 focus:border-blue-500"
                          }`}
                          placeholder="mysite"
                          pattern="[a-z0-9-]+"
                          required
                        />
                        <span className="px-3 py-2 bg-gray-100 border border-l-0 border-gray-300 rounded-r-md text-gray-600">
                          .auren.co
                        </span>
                      </div>

                      {/* Validation indicators */}
                      {/* <div className="absolute right-20 top-1/2 transform -translate-y-1/2">
                      {subdomainValidation.checking && (
                        <div className="animate-spin rounded-full h-4 w-4 border-2 border-gray-300 border-t-blue-600"></div>
                      )}
                      {!subdomainValidation.checking && subdomainValidation.available === true && (
                        <svg className="h-4 w-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                      {!subdomainValidation.checking && subdomainValidation.available === false && (
                        <svg className="h-4 w-4 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      )}
                    </div> */}
                    </div>

                    {/* Validation messages */}
                    {newSite.subdomain.length >= 2 && (
                      <div className="mt-1 text-sm">
                        {subdomainValidation.checking && (
                          <span className="text-gray-500">
                            Checking availability...
                          </span>
                        )}
                        {!subdomainValidation.checking &&
                          subdomainValidation.available === true && (
                            <span className="text-green-600">✓ Available</span>
                          )}
                        {!subdomainValidation.checking &&
                          subdomainValidation.available === false && (
                            <span className="text-red-600">
                              ✗ {subdomainValidation.error || "Not available"}
                            </span>
                          )}
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Template
                  </label>
                  <select
                    value={newSite.template}
                    onChange={(e) =>
                      setNewSite({
                        ...newSite,
                        template: e.target.value as
                          | "ecomm"
                          | "fashion"
                          | "skincare"
                          | "fitness"
                          | "performance"
                          | "tavi"
                          | "minimalist"
                          | "portfolio"
                          | "business"
                          | "blog",
                      })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    required
                  >
                    <optgroup label="E-commerce Templates">
                      <option value="ecomm">E-commerce (Generic)</option>
                      <option value="fashion">Fashion Store</option>
                      <option value="skincare">Beauty & Wellness</option>
                      <option value="fitness">Fitness Store</option>
                      <option value="performance">Performance</option>
                      <option value="tavi">Tavi</option>
                      <option value="minimalist">Minimalist</option>
                      <option value="drinks">Drinks & Beverages</option>
                    </optgroup>
                    <optgroup label="Business Templates">
                      <option value="portfolio">Portfolio</option>
                      <option value="business">Business Services</option>
                      <option value="blog">Blog</option>
                    </optgroup>
                  </select>
                  <p className="text-xs text-gray-500 mt-1">
                    Choose a template that best fits your website's purpose
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <textarea
                    value={newSite.description}
                    onChange={(e) =>
                      setNewSite({ ...newSite, description: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    rows={3}
                    placeholder="Brief description of your site"
                  />
                </div>

                <div className="flex justify-end gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowCreateForm(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={
                      loading ||
                      subdomainValidation.checking ||
                      subdomainValidation.available === false ||
                      !newSite.subdomain ||
                      newSite.subdomain.length < 2
                    }
                  >
                    {loading ? "Creating..." : "Create Site"}
                  </Button>
                </div>
              </form>
            </div>
          )}

          {/* Analytics View */}
          {activeView === "analytics" && (
            <div className="mb-8 space-y-6">
              {/* Analytics Cards */}
              {dashboardLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {[...Array(4)].map((_, i) => (
                    <div
                      key={i}
                      className="bg-white p-6 rounded-lg shadow-sm border animate-pulse"
                    >
                      <div className="h-12 bg-gray-200 rounded mb-4"></div>
                      <div className="h-6 bg-gray-200 rounded w-3/4 mb-2"></div>
                      <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <div className="bg-white p-6 rounded-lg shadow-sm border">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-600">
                          Total Revenue
                        </p>
                        <p className="text-2xl font-bold text-gray-900">
                          $
                          {(
                            (dashboardData?.analytics?.totalRevenue || 0) / 100
                          ).toLocaleString("en-US", {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </p>
                      </div>
                      <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center">
                        <DollarSign className="h-6 w-6 text-green-600" />
                      </div>
                    </div>
                    <div className="mt-4 flex items-center">
                      <span
                        className={`text-sm font-medium ${
                          (dashboardData?.analytics?.revenueChange || 0) > 0
                            ? "text-green-600"
                            : "text-red-600"
                        }`}
                      >
                        {(dashboardData?.analytics?.revenueChange || 0) > 0
                          ? "+"
                          : ""}
                        {dashboardData?.analytics?.revenueChange || 0}%
                      </span>
                      <span className="text-sm text-gray-600 ml-2">
                        from last month
                      </span>
                    </div>
                  </div>

                  <div className="bg-white p-6 rounded-lg shadow-sm border">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-600">
                          Total Orders
                        </p>
                        <p className="text-2xl font-bold text-gray-900">
                          {(
                            dashboardData?.analytics?.totalOrders || 0
                          ).toLocaleString()}
                        </p>
                      </div>
                      <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
                        <ShoppingCart className="h-6 w-6 text-blue-600" />
                      </div>
                    </div>
                    <div className="mt-4 flex items-center">
                      <span
                        className={`text-sm font-medium ${
                          (dashboardData?.analytics?.ordersChange || 0) > 0
                            ? "text-green-600"
                            : "text-red-600"
                        }`}
                      >
                        {(dashboardData?.analytics?.ordersChange || 0) > 0
                          ? "+"
                          : ""}
                        {dashboardData?.analytics?.ordersChange || 0}%
                      </span>
                      <span className="text-sm text-gray-600 ml-2">
                        from last month
                      </span>
                    </div>
                  </div>

                  <div className="bg-white p-6 rounded-lg shadow-sm border">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-600">
                          Unique Customers
                        </p>
                        <p className="text-2xl font-bold text-gray-900">
                          {(
                            dashboardData?.analytics?.uniqueCustomers || 0
                          ).toLocaleString()}
                        </p>
                      </div>
                      <div className="h-12 w-12 bg-purple-100 rounded-lg flex items-center justify-center">
                        <Users className="h-6 w-6 text-purple-600" />
                      </div>
                    </div>
                    <div className="mt-4 flex items-center">
                      <span
                        className={`text-sm font-medium ${
                          (dashboardData?.analytics?.customersChange || 0) > 0
                            ? "text-green-600"
                            : "text-red-600"
                        }`}
                      >
                        {(dashboardData?.analytics?.customersChange || 0) > 0
                          ? "+"
                          : ""}
                        {dashboardData?.analytics?.customersChange || 0}%
                      </span>
                      <span className="text-sm text-gray-600 ml-2">
                        from last month
                      </span>
                    </div>
                  </div>

                  <div className="bg-white p-6 rounded-lg shadow-sm border">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-600">
                          Pending Orders
                        </p>
                        <p className="text-2xl font-bold text-gray-900">
                          {(
                            dashboardData?.analytics?.pendingOrders || 0
                          ).toLocaleString()}
                        </p>
                      </div>
                      <div className="h-12 w-12 bg-orange-100 rounded-lg flex items-center justify-center">
                        <Package className="h-6 w-6 text-orange-600" />
                      </div>
                    </div>
                    <div className="mt-4 flex items-center">
                      <span
                        className={`text-sm font-medium ${
                          (dashboardData?.analytics?.pendingChange || 0) > 0
                            ? "text-green-600"
                            : "text-red-600"
                        }`}
                      >
                        {(dashboardData?.analytics?.pendingChange || 0) > 0
                          ? "+"
                          : ""}
                        {dashboardData?.analytics?.pendingChange || 0}%
                      </span>
                      <span className="text-sm text-gray-600 ml-2">
                        from last month
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Daily Sales Chart */}
              <div className="bg-white rounded-lg shadow-sm border">
                <div className="p-6 border-b border-gray-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">
                        Daily Sales
                      </h3>
                      <p className="text-sm text-gray-600 mt-1">
                        Sales performance over time
                      </p>
                    </div>
                    <div className="relative">
                      <select
                        value={chartTimeframe}
                        onChange={(e) =>
                          setChartTimeframe(
                            e.target.value as "7d" | "14d" | "30d" | "90d"
                          )
                        }
                        className="appearance-none bg-white border border-gray-300 rounded-md px-4 py-2 pr-8 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      >
                        <option value="7d">Last 7 days</option>
                        <option value="14d">Last 14 days</option>
                        <option value="30d">Last 30 days</option>
                        <option value="90d">Last 90 days</option>
                      </select>
                      <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
                    </div>
                  </div>
                </div>
                <div className="p-6">
                  {chartLoading ? (
                    <div className="flex items-center justify-center h-[300px]">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={chartData || []}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                        <XAxis
                          dataKey="name"
                          stroke="#888888"
                          fontSize={12}
                          tickLine={false}
                          axisLine={false}
                        />
                        <YAxis
                          stroke="#888888"
                          fontSize={12}
                          tickLine={false}
                          axisLine={false}
                          tickFormatter={(value) => `$${value}`}
                        />
                        <Tooltip />
                        <Line
                          type="monotone"
                          dataKey="value"
                          stroke="#8884d8"
                          strokeWidth={2}
                          dot={false}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>

              {/* Top Products Section - Horizontal Layout */}
              <div className="bg-white rounded-lg shadow-sm border">
                <div className="p-6 border-b border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-900">
                    Top Products
                  </h3>
                  <p className="text-sm text-gray-600 mt-1">
                    Best performing products by revenue
                  </p>
                </div>
                <div className="p-6">
                  {dashboardLoading ? (
                    <div className="flex items-center justify-center py-12">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                    </div>
                  ) : (dashboardData?.topProducts || []).length === 0 ? (
                    <div className="text-center py-12">
                      <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                        <TrendingUp className="w-8 h-8 text-gray-400" />
                      </div>
                      <h3 className="text-lg font-medium text-gray-900 mb-2">
                        No products yet
                      </h3>
                      <p className="text-gray-600">
                        Your top products will appear here once you start
                        receiving orders.
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                      {(dashboardData?.topProducts || []).map(
                        (
                          product: DashboardData["topProducts"][0],
                          index: number
                        ) => (
                          <div
                            key={product.productName}
                            className="bg-gray-50 rounded-lg p-4 border border-gray-200 hover:border-gray-300 transition-colors"
                          >
                            <div className="flex items-center justify-between mb-3">
                              <div className="h-8 w-8 bg-indigo-100 rounded-full flex items-center justify-center">
                                <span className="text-sm font-bold text-indigo-600">
                                  #{index + 1}
                                </span>
                              </div>
                              <div className="text-xs text-gray-500 bg-gray-200 px-2 py-1 rounded-full">
                                {product.subdomain}
                              </div>
                            </div>

                            <div className="mb-3">
                              <h4 className="text-sm font-medium text-gray-900 line-clamp-2 mb-1">
                                {product.productName}
                              </h4>
                            </div>

                            <div className="space-y-2">
                              <div>
                                <p className="text-xs text-gray-500">
                                  Total Revenue
                                </p>
                                <p className="text-lg font-bold text-gray-900">
                                  $
                                  {(product.totalRevenue / 100).toLocaleString(
                                    "en-US",
                                    {
                                      minimumFractionDigits: 0,
                                      maximumFractionDigits: 0,
                                    }
                                  )}
                                </p>
                              </div>

                              <div className="flex justify-between text-xs text-gray-600">
                                <span>{product.totalSales} sales</span>
                                <span>
                                  avg $
                                  {(product.avgOrderValue / 100).toFixed(0)}
                                </span>
                              </div>
                            </div>
                          </div>
                        )
                      )}
                    </div>
                  )}

                  {/* {!dashboardLoading &&
                    (dashboardData?.topProducts || []).length > 0 && (
                      <div className="mt-6 pt-4 border-t border-gray-200">
                        <Button variant="outline" className="w-full">
                          View All Products
                        </Button>
                      </div>
                    )} */}
                </div>
              </div>
            </div>
          )}

          {/* Sites View */}
          {activeView === "sites" && (
            <>
              {/* Sites Section */}
              <div className="mb-6">
                <div className="flex justify-between items-center">
                  <h2 className="text-2xl font-bold text-gray-900">
                    Your Sites
                  </h2>
                  <Button onClick={() => setShowCreateForm(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Create New Site
                  </Button>
                </div>
              </div>

              {/* Sites Grid */}
              {loading && sites.length === 0 ? (
                <div className="text-center py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
                  <p className="mt-4 text-gray-600">Loading your sites...</p>
                </div>
              ) : sites.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">🚀</div>
                  <h2 className="text-2xl font-semibold text-gray-900 mb-2">
                    No sites yet
                  </h2>
                  <p className="text-gray-600 mb-6">
                    Create your first site to get started
                  </p>
                  <Button onClick={() => setShowCreateForm(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Create Your First Site
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {sites.map((site) => (
                    <div
                      key={site.id}
                      className="bg-white rounded-lg shadow-sm border overflow-hidden flex flex-col h-full"
                    >
                      <div className="p-6 flex-1 flex flex-col">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex-1 min-w-0">
                            <h3 className="text-lg font-semibold text-gray-900 mb-1 truncate">
                              {site.title}
                            </h3>
                            <p className="text-sm text-gray-600 flex items-center">
                              <Globe className="w-4 h-4 mr-1 flex-shrink-0" />
                              {site.isPublished ? (
                                <a
                                  href={`https://${site.subdomain}.auren.co`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="hover:underline text-blue-600 truncate"
                                >
                                  {site.subdomain}.auren.co
                                </a>
                              ) : (
                                <span className="text-gray-500 truncate">
                                  {site.subdomain}.auren.co
                                </span>
                              )}
                            </p>
                          </div>
                          <div className="flex items-center gap-1 flex-shrink-0 ml-2">
                            <span
                              className={`px-2 py-1 text-xs rounded-full ${
                                site.isPublished
                                  ? "bg-green-100 text-green-800"
                                  : "bg-gray-100 text-gray-800"
                              }`}
                            >
                              {site.isPublished ? "Published" : "Draft"}
                            </span>
                          </div>
                        </div>

                        <div className="flex-1 min-h-0">
                          {site.description ? (
                            <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                              {site.description}
                            </p>
                          ) : (
                            <div className="h-10 mb-4"></div>
                          )}

                          <div className="flex items-center justify-between text-sm text-gray-500">
                            <span>{site.pageCount || 0} pages</span>
                          </div>
                        </div>
                      </div>

                      <div className="px-6 py-3 bg-gray-50 border-t flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Link href={`/dashboard/sites/${site.id}`}>
                            <Button size="sm" variant="outline">
                              <Edit className="w-4 h-4 mr-1" />
                              Manage
                            </Button>
                          </Link>
                          {site.isPublished && (
                            <a
                              href={`https://${site.subdomain}.auren.co`}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <Button size="sm" variant="outline">
                                <Eye className="w-4 h-4 mr-1" />
                                View
                              </Button>
                            </a>
                          )}
                        </div>

                        <div className="flex items-center gap-1">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              handlePublishSite(site.id, site.isPublished)
                            }
                            disabled={loading}
                          >
                            {site.isPublished ? "Unpublish" : "Publish"}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              handleDeleteSite(site.id, site.title)
                            }
                            disabled={loading}
                            className="text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {/* Delete Confirmation Modal */}
      <Dialog open={showDeleteModal} onOpenChange={setShowDeleteModal}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <div className="flex items-center gap-3 mb-2">
              <div className="flex-shrink-0 w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <DialogTitle className="text-lg font-semibold text-gray-900">
                  Delete Site
                </DialogTitle>
              </div>
            </div>
            <DialogDescription className="text-gray-600">
              Are you sure you want to delete "{siteToDelete?.name}"? This
              action cannot be undone and will permanently remove your site and
              all its data.
            </DialogDescription>
          </DialogHeader>

          <div className="flex justify-end gap-3 mt-6">
            <Button
              variant="outline"
              onClick={() => setShowDeleteModal(false)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={confirmDeleteSite}
              disabled={loading}
              className="bg-red-600 hover:bg-red-700"
            >
              {loading ? "Deleting..." : "Delete Site"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
