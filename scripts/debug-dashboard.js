import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function debugDashboard() {
  try {
    console.log('🔍 Debugging Dashboard Data...\n');

    // Get all orders
    const allOrders = await prisma.order.findMany({
      include: {
        siteOwner: {
          select: {
            id: true,
            email: true,
            name: true
          }
        },
        items: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    console.log(`📊 Total Orders in Database: ${allOrders.length}\n`);

    if (allOrders.length === 0) {
      console.log('❌ No orders found in database');
      return;
    }

    // Show recent orders
    console.log('📋 Recent Orders:');
    allOrders.slice(0, 5).forEach((order, index) => {
      console.log(`${index + 1}. Order: ${order.orderConfirmation}`);
      console.log(`   Status: ${order.status}`);
      console.log(`   Amount: $${(order.totalAmount / 100).toFixed(2)}`);
      console.log(`   Customer: ${order.customerEmail}`);
      console.log(`   Site Owner: ${order.siteOwner?.email} (${order.siteOwner?.id})`);
      console.log(`   Created: ${order.createdAt.toISOString()}`);
      console.log(`   Items: ${order.items.length}`);
      console.log('');
    });

    // Check orders by status
    const statusCounts = {};
    allOrders.forEach(order => {
      statusCounts[order.status] = (statusCounts[order.status] || 0) + 1;
    });

    console.log('📈 Orders by Status:');
    Object.entries(statusCounts).forEach(([status, count]) => {
      console.log(`   ${status}: ${count}`);
    });

    // Check orders in last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const recentOrders = allOrders.filter(order => 
      order.createdAt >= thirtyDaysAgo
    );

    console.log(`\n📅 Orders in Last 30 Days: ${recentOrders.length}`);

    // Check orders in last 7 days
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const lastWeekOrders = allOrders.filter(order => 
      order.createdAt >= sevenDaysAgo
    );

    console.log(`📅 Orders in Last 7 Days: ${lastWeekOrders.length}`);

    if (lastWeekOrders.length > 0) {
      console.log('\n🕐 Orders in Last 7 Days:');
      lastWeekOrders.forEach((order, index) => {
        console.log(`${index + 1}. ${order.orderConfirmation} - $${(order.totalAmount / 100).toFixed(2)} - ${order.status} - ${order.siteOwner?.email}`);
      });
    }

    // Check for specific user (you can replace with your user ID)
    console.log('\n👤 Checking for specific users...');
    const uniqueUsers = [...new Set(allOrders.map(order => order.siteOwnerId))];
    
    uniqueUsers.forEach(userId => {
      const userOrders = allOrders.filter(order => order.siteOwnerId === userId);
      const user = userOrders[0]?.siteOwner;
      console.log(`User ${user?.email || userId}: ${userOrders.length} orders`);
      
      const recentUserOrders = userOrders.filter(order => 
        order.createdAt >= thirtyDaysAgo
      );
      console.log(`  - Last 30 days: ${recentUserOrders.length}`);
      
      const lastWeekUserOrders = userOrders.filter(order => 
        order.createdAt >= sevenDaysAgo
      );
      console.log(`  - Last 7 days: ${lastWeekUserOrders.length}`);
    });

  } catch (error) {
    console.error('❌ Error debugging dashboard:', error);
  } finally {
    await prisma.$disconnect();
  }
}

debugDashboard(); 