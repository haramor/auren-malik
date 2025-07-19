import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function testDashboardAPI() {
  try {
    console.log('🔍 Testing Dashboard API Logic...\n');

    // Get the user ID for yanfei.fan@gmail.com (which has orders)
    const user = await prisma.user.findFirst({
      where: { email: 'yanfei.fan@gmail.com' }
    });

    if (!user) {
      console.log('❌ User not found');
      return;
    }

    console.log(`👤 Found user: ${user.email} (ID: ${user.id})\n`);

    const userId = user.id;
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);

    console.log('📅 Date ranges:');
    console.log(`   Now: ${now.toISOString()}`);
    console.log(`   30 days ago: ${thirtyDaysAgo.toISOString()}`);
    console.log(`   60 days ago: ${sixtyDaysAgo.toISOString()}\n`);

    // Test the exact same queries as the dashboard API
    const [
      currentPeriodOrders,
      previousPeriodOrders
    ] = await Promise.all([
      // Current period orders (last 30 days)
      prisma.order.findMany({
        where: {
          siteOwnerId: userId,
          createdAt: { gte: thirtyDaysAgo },
        },
        select: {
          id: true,
          totalAmount: true,
          status: true,
          customerEmail: true,
        },
      }),
      
      // Previous period orders (30-60 days ago)
      prisma.order.findMany({
        where: {
          siteOwnerId: userId,
          createdAt: { gte: sixtyDaysAgo, lt: thirtyDaysAgo },
        },
        select: {
          id: true,
          totalAmount: true,
          status: true,
          customerEmail: true,
        },
      }),
    ]);

    console.log(`📊 Current Period Orders (last 30 days): ${currentPeriodOrders.length}`);
    console.log(`📊 Previous Period Orders (30-60 days ago): ${previousPeriodOrders.length}\n`);

    if (currentPeriodOrders.length > 0) {
      console.log('📋 Current Period Orders:');
      currentPeriodOrders.forEach((order, index) => {
        console.log(`${index + 1}. ${order.id} - $${(order.totalAmount / 100).toFixed(2)} - ${order.status} - ${order.customerEmail}`);
      });
    }

    // Calculate analytics metrics from fetched data
    const currentRevenue = currentPeriodOrders.reduce((sum, order) => sum + order.totalAmount, 0);
    const currentOrderCount = currentPeriodOrders.length;
    const currentPendingCount = currentPeriodOrders.filter(order => order.status === 'PENDING').length;
    const currentCustomerCount = new Set(currentPeriodOrders.map(order => order.customerEmail)).size;

    const previousRevenue = previousPeriodOrders.reduce((sum, order) => sum + order.totalAmount, 0);
    const previousOrderCount = previousPeriodOrders.length;
    const previousPendingCount = previousPeriodOrders.filter(order => order.status === 'PENDING').length;
    const previousCustomerCount = new Set(previousPeriodOrders.map(order => order.customerEmail)).size;

    const calculateChange = (current, previous) => {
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

    console.log('📈 Calculated Analytics:');
    console.log(`   Total Revenue: $${(analytics.totalRevenue / 100).toFixed(2)}`);
    console.log(`   Total Orders: ${analytics.totalOrders}`);
    console.log(`   Unique Customers: ${analytics.uniqueCustomers}`);
    console.log(`   Pending Orders: ${analytics.pendingOrders}`);
    console.log(`   Revenue Change: ${analytics.revenueChange}%`);
    console.log(`   Orders Change: ${analytics.ordersChange}%`);
    console.log(`   Customers Change: ${analytics.customersChange}%`);
    console.log(`   Pending Change: ${analytics.pendingChange}%\n`);

    // Test top products query
    const topProducts = await prisma.orderItem.groupBy({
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

    console.log(`🏆 Top Products: ${topProducts.length}`);
    topProducts.forEach((product, index) => {
      console.log(`${index + 1}. ${product.productName}`);
      console.log(`   Total Sales: ${product._sum.quantity || 0}`);
      console.log(`   Total Revenue: $${((product._sum.totalAmount || 0) / 100).toFixed(2)}`);
      console.log(`   Avg Price: $${((product._avg.unitAmount || 0) / 100).toFixed(2)}`);
    });

  } catch (error) {
    console.error('❌ Error testing dashboard API:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testDashboardAPI(); 