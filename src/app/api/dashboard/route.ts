import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET(_request: NextRequest) {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;

    // Add debugging for database connection
    // console.log('🔍 Dashboard API - User ID:', userId);
    // console.log('🔍 Dashboard API - Environment:', process.env.NODE_ENV);
    // console.log('🔍 Dashboard API - DATABASE_URL exists:', !!process.env.DATABASE_URL);

    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);

    const [
      currentPeriodOrders,
      previousPeriodOrders
    ] = await Promise.all([
      // Current period orders (last 30 days)
      db.order.findMany({
        where: {
          siteOwnerId: userId,
          createdAt: { gte: thirtyDaysAgo },
          status: { in: ['PAID', 'SHIPPED', 'DELIVERED'] }, // Only count successful orders
        },
        select: {
          id: true,
          totalAmount: true,
          status: true,
          customerEmail: true,
        },
      }),
      
      // Previous period orders (30-60 days ago)
      db.order.findMany({
        where: {
          siteOwnerId: userId,
          createdAt: { gte: sixtyDaysAgo, lt: thirtyDaysAgo },
          status: { in: ['PAID', 'SHIPPED', 'DELIVERED'] }, // Only count successful orders
        },
        select: {
          id: true,
          totalAmount: true,
          status: true,
          customerEmail: true,
        },
      }),
    ]);

    // Calculate analytics metrics from fetched data
    const currentRevenue = currentPeriodOrders.reduce((sum, order) => sum + order.totalAmount, 0);
    const currentOrderCount = currentPeriodOrders.length;
    const currentPendingCount = 0; // No pending orders in this filtered set
    const currentCustomerCount = new Set(currentPeriodOrders.map(order => order.customerEmail)).size;

    const previousRevenue = previousPeriodOrders.reduce((sum, order) => sum + order.totalAmount, 0);
    const previousOrderCount = previousPeriodOrders.length;
    const previousPendingCount = 0; // No pending orders in this filtered set
    const previousCustomerCount = new Set(previousPeriodOrders.map(order => order.customerEmail)).size;

    const calculateChange = (current: number, previous: number) => {
      if (previous === 0) return current > 0 ? 100 : 0;
      return ((current - previous) / previous) * 100;
    };

    const analytics = {
      totalRevenue: currentRevenue,
      totalOrders: currentOrderCount,
      uniqueCustomers: currentCustomerCount,
      pendingOrders: currentPendingCount,
      revenueChange: Math.round(calculateChange(currentRevenue, previousRevenue) * 100) / 100,
      ordersChange: Math.round(calculateChange(currentOrderCount, previousOrderCount) * 100) / 100,
      customersChange: Math.round(calculateChange(currentCustomerCount, previousCustomerCount) * 100) / 100,
      pendingChange: Math.round(calculateChange(currentPendingCount, previousPendingCount) * 100) / 100,
    };

    // Get top products
    const topProducts = await db.orderItem.groupBy({
      by: ['productName'],
      where: {
        order: {
          siteOwnerId: userId,
          status: {
            in: ['PAID', 'SHIPPED', 'DELIVERED'],
          },
        },
      },
      _sum: {
        quantity: true,
        totalAmount: true,
      },
      _avg: {
        unitAmount: true,
      },
      orderBy: {
        _sum: {
          totalAmount: 'desc',
        },
      },
      take: 4,
    });

    const productSubdomains = await db.orderItem.findMany({
      where: {
        productName: { in: topProducts.map(p => p.productName) },
        order: {
          siteOwnerId: userId,
          status: { in: ['PAID', 'SHIPPED', 'DELIVERED'] },
        },
      },
      select: {
        productName: true,
        order: { select: { subdomain: true } },
      },
      distinct: ['productName'],
    });

    const subdomainMap = new Map(
      productSubdomains.map(item => [item.productName, item.order.subdomain])
    );

    const topProductsData = topProducts.map(product => ({
      productName: product.productName,
      totalSales: product._sum.quantity || 0,
      totalRevenue: product._sum.totalAmount || 0,
      avgOrderValue: Math.round(product._avg.unitAmount || 0),
      subdomain: subdomainMap.get(product.productName) || 'unknown',
    }));

    return NextResponse.json({
      analytics,
      topProducts: topProductsData,
    });
  } catch (error) {
    console.error("Error fetching dashboard data:", error);
    return NextResponse.json(
      { error: "Failed to fetch dashboard data" },
      { status: 500 }
    );
  }
}