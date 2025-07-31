"use client";

import { useState, useEffect, useCallback } from "react";

import {
  DollarSign,
  ShoppingCart,
  Users,
  Package,
  ChevronDown,
  TrendingUp,
} from "lucide-react";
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

interface AnalyticsViewProps {
  user: {
    name?: string | null;
    id?: string;
  } | null;
}

export default function AnalyticsView({ user }: AnalyticsViewProps) {
  // Chart state
  const [chartTimeframe, setChartTimeframe] = useState<
    "7d" | "14d" | "30d" | "90d"
  >("7d");
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(
    null
  );
  const [dashboardLoading, setDashboardLoading] = useState(true);
  const [chartData, setChartData] = useState<ChartData | null>(null);
  const [chartLoading, setChartLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

  // Load initial data when user changes
  useEffect(() => {
    if (user) {
      loadDashboardData();
      loadChartData();
    }
  }, [user, loadChartData]);

  // Load chart data when timeframe changes
  useEffect(() => {
    if (user) {
      loadChartData();
    }
  }, [chartTimeframe, user, loadChartData]);

  return (
    <div className="mb-8 space-y-6">
      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
          {error}
        </div>
      )}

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
                {(dashboardData?.analytics?.revenueChange || 0) > 0 ? "+" : ""}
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
                {(dashboardData?.analytics?.ordersChange || 0) > 0 ? "+" : ""}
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
                {(dashboardData?.analytics?.pendingChange || 0) > 0 ? "+" : ""}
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
          <h3 className="text-lg font-semibold text-gray-900">Top Products</h3>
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
                Your top products will appear here once you start receiving
                orders.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {(dashboardData?.topProducts || []).map(
                (product: DashboardData["topProducts"][0], index: number) => (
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
                        <p className="text-xs text-gray-500">Total Revenue</p>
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
                          avg ${(product.avgOrderValue / 100).toFixed(0)}
                        </span>
                      </div>
                    </div>
                  </div>
                )
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
