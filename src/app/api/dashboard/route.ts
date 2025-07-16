import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const { searchParams } = new URL(request.url);
    const timeframe = searchParams.get('timeframe') || '14d';

    // Get analytics data
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);

    // Get current period data (last 30 days)
    const currentPeriodOrders = await db.order.findMany({
      where: {
        siteOwnerId: userId,
        createdAt: {
          gte: thirtyDaysAgo,
        },
      },
      select: {
        id: true,
        totalAmount: true,
        status: true,
        createdAt: true,
      },
    });

    // Get previous period data (30-60 days ago)
    const previousPeriodOrders = await db.order.findMany({
      where: {
        siteOwnerId: userId,
        createdAt: {
          gte: sixtyDaysAgo,
          lt: thirtyDaysAgo,
        },
      },
      select: {
        id: true,
        totalAmount: true,
        status: true,
        createdAt: true,
      },
    });

    // Calculate analytics metrics
    const currentRevenue = currentPeriodOrders.reduce((sum, order) => sum + order.totalAmount, 0);
    const currentOrderCount = currentPeriodOrders.length;
    const currentPendingCount = currentPeriodOrders.filter(order => order.status === 'PENDING').length;

    const previousRevenue = previousPeriodOrders.reduce((sum, order) => sum + order.totalAmount, 0);
    const previousOrderCount = previousPeriodOrders.length;
    const previousPendingCount = previousPeriodOrders.filter(order => order.status === 'PENDING').length;

    const calculateChange = (current: number, previous: number) => {
      if (previous === 0) return current > 0 ? 100 : 0;
      return ((current - previous) / previous) * 100;
    };

    // Get unique customers data
    const currentCustomers = await db.order.findMany({
      where: {
        siteOwnerId: userId,
        createdAt: {
          gte: thirtyDaysAgo,
        },
      },
      select: {
        customerEmail: true,
      },
      distinct: ['customerEmail'],
    });

    const previousCustomers = await db.order.findMany({
      where: {
        siteOwnerId: userId,
        createdAt: {
          gte: sixtyDaysAgo,
          lt: thirtyDaysAgo,
        },
      },
      select: {
        customerEmail: true,
      },
      distinct: ['customerEmail'],
    });

    const currentCustomerCount = currentCustomers.length;
    const previousCustomerCount = previousCustomers.length;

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

    // Get sales data for the specified timeframe
    let startDate: Date;
    let groupBy: 'day' | 'week' = 'day';

    switch (timeframe) {
      case '7d':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case '14d':
        startDate = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);
        break;
      case '30d':
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      case '90d':
        startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
        groupBy = 'week';
        break;
      default:
        startDate = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);
    }

    const salesOrders = await db.order.findMany({
      where: {
        siteOwnerId: userId,
        createdAt: {
          gte: startDate,
        },
        status: {
          in: ['PAID', 'SHIPPED', 'DELIVERED'],
        },
      },
      select: {
        totalAmount: true,
        createdAt: true,
      },
      orderBy: {
        createdAt: 'asc',
      },
    });

    // Group sales data
    const salesData: { [key: string]: { sales: number; revenue: number } } = {};

    if (groupBy === 'day') {
      for (let d = new Date(startDate); d <= now; d.setDate(d.getDate() + 1)) {
        const dateKey = d.toISOString().split('T')[0];
        salesData[dateKey] = { sales: 0, revenue: 0 };
      }

      salesOrders.forEach(order => {
        const dateKey = order.createdAt.toISOString().split('T')[0];
        if (salesData[dateKey]) {
          salesData[dateKey].sales += 1;
          salesData[dateKey].revenue += order.totalAmount;
        }
      });
    } else {
      const getWeekKey = (date: Date) => {
        const year = date.getFullYear();
        const weekNumber = Math.ceil(((date.getTime() - new Date(year, 0, 1).getTime()) / 86400000 + 1) / 7);
        return `${year}-W${weekNumber}`;
      };

      for (let d = new Date(startDate); d <= now; d.setDate(d.getDate() + 7)) {
        const weekKey = getWeekKey(d);
        salesData[weekKey] = { sales: 0, revenue: 0 };
      }

      salesOrders.forEach(order => {
        const weekKey = getWeekKey(order.createdAt);
        if (salesData[weekKey]) {
          salesData[weekKey].sales += 1;
          salesData[weekKey].revenue += order.totalAmount;
        }
      });
    }

    const chartData = Object.entries(salesData).map(([dateKey, data]) => {
      let formattedDate: string;
      
      if (groupBy === 'day') {
        const date = new Date(dateKey);
        formattedDate = date.toLocaleDateString('en-US', { 
          month: 'short', 
          day: 'numeric' 
        });
      } else {
        const [year, week] = dateKey.split('-W');
        const firstDayOfYear = new Date(parseInt(year), 0, 1);
        const weekStart = new Date(firstDayOfYear.getTime() + (parseInt(week) - 1) * 7 * 24 * 60 * 60 * 1000);
        formattedDate = weekStart.toLocaleDateString('en-US', { 
          month: 'short', 
          day: 'numeric' 
        });
      }

      return {
        date: formattedDate,
        sales: data.sales,
        revenue: data.revenue,
      };
    });

    // Get recent orders
    const recentOrders = await db.order.findMany({
      where: {
        siteOwnerId: userId,
      },
      select: {
        id: true,
        orderConfirmation: true,
        customerFirstName: true,
        customerLastName: true,
        customerEmail: true,
        totalAmount: true,
        subtotalAmount: true,
        taxAmount: true,
        applicationFeeAmount: true,
        status: true,
        fulfillmentStatus: true,
        subdomain: true,
        createdAt: true,
        paidAt: true,
        shippedAt: true,
        deliveredAt: true,
        items: {
          select: {
            id: true,
            quantity: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: 5,
    });

    const formattedRecentOrders = recentOrders.map(order => ({
      id: order.id,
      orderConfirmation: order.orderConfirmation,
      customerFirstName: order.customerFirstName,
      customerLastName: order.customerLastName,
      customerEmail: order.customerEmail,
      totalAmount: order.totalAmount,
      subtotalAmount: order.subtotalAmount,
      taxAmount: order.taxAmount,
      applicationFeeAmount: order.applicationFeeAmount,
      status: order.status,
      fulfillmentStatus: order.fulfillmentStatus,
      subdomain: order.subdomain,
      createdAt: order.createdAt.toISOString(),
      paidAt: order.paidAt?.toISOString() || null,
      shippedAt: order.shippedAt?.toISOString() || null,
      deliveredAt: order.deliveredAt?.toISOString() || null,
      itemCount: order.items.reduce((sum, item) => sum + item.quantity, 0),
    }));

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

    const topProductsData = await Promise.all(
      topProducts.map(async (product) => {
        const sampleOrder = await db.orderItem.findFirst({
          where: {
            productName: product.productName,
            order: {
              siteOwnerId: userId,
              status: {
                in: ['PAID', 'SHIPPED', 'DELIVERED'],
              },
            },
          },
          select: {
            order: {
              select: {
                subdomain: true,
              },
            },
          },
        });

        return {
          productName: product.productName,
          totalSales: product._sum.quantity || 0,
          totalRevenue: product._sum.totalAmount || 0,
          avgOrderValue: Math.round(product._avg.unitAmount || 0),
          subdomain: sampleOrder?.order.subdomain || 'unknown',
        };
      })
    );

    return NextResponse.json({
      analytics,
      salesData: chartData,
      recentOrders: formattedRecentOrders,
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