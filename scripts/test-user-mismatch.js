import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function testUserMismatch() {
  try {
    console.log('🔍 Testing User ID Mismatch...\n');

    // Get all users
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true
      }
    });

    console.log('👥 All Users:');
    users.forEach(user => {
      console.log(`   ${user.email} (${user.name}) - ID: ${user.id}`);
    });

    console.log('\n📊 Orders by User:');
    
    // Get all orders with their owners
    const allOrders = await prisma.order.findMany({
      include: {
        siteOwner: {
          select: {
            id: true,
            email: true,
            name: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    // Group orders by user
    const ordersByUser = {};
    allOrders.forEach(order => {
      const userKey = order.siteOwner.email;
      if (!ordersByUser[userKey]) {
        ordersByUser[userKey] = {
          user: order.siteOwner,
          orders: []
        };
      }
      ordersByUser[userKey].orders.push(order);
    });

    Object.entries(ordersByUser).forEach(([email, data]) => {
      const user = data.user;
      const orders = data.orders;
      const recentOrders = orders.filter(order => {
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        return order.createdAt >= thirtyDaysAgo;
      });
      
      console.log(`\n   ${user.name} (${email}):`);
      console.log(`     User ID: ${user.id}`);
      console.log(`     Total Orders: ${orders.length}`);
      console.log(`     Recent Orders (30 days): ${recentOrders.length}`);
      
      if (recentOrders.length > 0) {
        const totalRevenue = recentOrders.reduce((sum, order) => sum + order.totalAmount, 0);
        console.log(`     Recent Revenue: $${(totalRevenue / 100).toFixed(2)}`);
      }
    });

    // Check if there are any orders with missing siteOwnerId
    const ordersWithoutOwner = allOrders.filter(order => !order.siteOwner);
    if (ordersWithoutOwner.length > 0) {
      console.log(`\n⚠️  Orders without site owner: ${ordersWithoutOwner.length}`);
      ordersWithoutOwner.forEach(order => {
        console.log(`   Order ${order.orderConfirmation} - siteOwnerId: ${order.siteOwnerId}`);
      });
    }

    // Check for orders with invalid siteOwnerId
    const validUserIds = users.map(user => user.id);
    const ordersWithInvalidOwner = allOrders.filter(order => !validUserIds.includes(order.siteOwnerId));
    if (ordersWithInvalidOwner.length > 0) {
      console.log(`\n⚠️  Orders with invalid siteOwnerId: ${ordersWithInvalidOwner.length}`);
      ordersWithInvalidOwner.forEach(order => {
        console.log(`   Order ${order.orderConfirmation} - siteOwnerId: ${order.siteOwnerId}`);
      });
    }

    console.log('\n💡 Analysis:');
    console.log('The issue might be that:');
    console.log('1. You are logged in with a different user ID than the one that owns the orders');
    console.log('2. The orders have incorrect siteOwnerId values');
    console.log('3. There might be a session/user ID mismatch');

  } catch (error) {
    console.error('❌ Error testing user mismatch:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testUserMismatch(); 