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

    // Calculate date ranges based on timeframe
    const now = new Date();
    let startDate: Date;
    let groupBy: 'day' | 'week' = 'day';

    switch (timeframe) {
      case '7d':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        groupBy = 'day';
        break;
      case '14d':
        startDate = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);
        groupBy = 'day';
        break;
      case '30d':
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        groupBy = 'day';
        break;
      case '90d':
        startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
        groupBy = 'week';
        break;
      default:
        startDate = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);
        groupBy = 'day';
    }

    // Get orders for the specified timeframe
    const orders = await db.order.findMany({
      where: {
        siteOwnerId: userId,
        createdAt: {
          gte: startDate,
        },
        status: {
          in: ['PAID', 'SHIPPED', 'DELIVERED'], // Only count successful orders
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

    // Group orders by date
    const salesData: { [key: string]: { sales: number; revenue: number } } = {};

    if (groupBy === 'day') {
      // Group by day
      for (let d = new Date(startDate); d <= now; d.setDate(d.getDate() + 1)) {
        const dateKey = d.toISOString().split('T')[0];
        salesData[dateKey] = { sales: 0, revenue: 0 };
      }

      orders.forEach(order => {
        const dateKey = order.createdAt.toISOString().split('T')[0];
        if (salesData[dateKey]) {
          salesData[dateKey].sales += 1;
          salesData[dateKey].revenue += order.totalAmount;
        }
      });
    } else {
      // Group by week
      const getWeekKey = (date: Date) => {
        const year = date.getFullYear();
        const weekNumber = Math.ceil(((date.getTime() - new Date(year, 0, 1).getTime()) / 86400000 + 1) / 7);
        return `${year}-W${weekNumber}`;
      };

      // Initialize weeks (including the current partial week)
      const d = new Date(startDate);
      while (d <= now) {
        const weekKey = getWeekKey(d);
        salesData[weekKey] = { sales: 0, revenue: 0 };
        d.setDate(d.getDate() + 7);
      }
      // Ensure the current week (up to today) is included
      const currentWeekKey = getWeekKey(now);
      if (!salesData[currentWeekKey]) {
        salesData[currentWeekKey] = { sales: 0, revenue: 0 };
      }

      orders.forEach(order => {
        const weekKey = getWeekKey(order.createdAt);
        if (salesData[weekKey]) {
          salesData[weekKey].sales += 1;
          salesData[weekKey].revenue += order.totalAmount;
        }
      });
    }

    // Format data for the chart
    const chartData = Object.entries(salesData).map(([dateKey, data]) => {
      let formattedDate: string;
      
      if (groupBy === 'day') {
        const date = new Date(dateKey);
        formattedDate = date.toLocaleDateString('en-US', { 
          month: 'short', 
          day: 'numeric',
          timeZone: 'UTC'
        });
      } else {
        // For weeks, use the first day of the week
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

    return NextResponse.json({ salesData: chartData });
  } catch (error) {
    console.error("Error fetching sales data:", error);
    return NextResponse.json(
      { error: "Failed to fetch sales data" },
      { status: 500 }
    );
  }
}