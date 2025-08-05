import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET() {
  try {
    // Verify admin access
    const { auth } = await import("@/lib/auth");
    const { getUserById } = await import("@/lib/data/user");
    const session = await auth();
    
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const ADMIN_EMAILS = (process.env.ADMIN_EMAILS || '').split(',').filter(Boolean);
    
    let emailToCheck = session.user.email || '';
    
    // If impersonating, check the original admin's email
    if (session.user.isImpersonated && session.user.originalAdminId) {
      try {
        const originalAdmin = await getUserById(session.user.originalAdminId);
        if (originalAdmin) {
          emailToCheck = originalAdmin.email;
        }
      } catch (error) {
        console.error('Error getting original admin during analytics check:', error);
        return NextResponse.json({ error: "Forbidden - Admin verification failed" }, { status: 403 });
      }
    }
    
    const isAdmin = ADMIN_EMAILS.includes(emailToCheck);
    
    if (!isAdmin) {
      console.error('Non-admin user attempted to access analytics:', emailToCheck);
      return NextResponse.json({ error: "Forbidden - Admin access required" }, { status: 403 });
    }

    // Get total counts
    const [
      totalUsers,
      totalSites,
      totalProducts,
      totalOrders,
      publishedSites,
      usersWithSites,
      usersWithStripeAccount,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.site.count(),
      prisma.product.count(),
      prisma.order.count(),
      prisma.site.count({ where: { isPublished: true } }),
      prisma.user.count({
        where: {
          sites: {
            some: {},
          },
        },
      }),
      prisma.user.count({
        where: {
          stripeConnectAccountId: {
            not: null,
          },
        },
      }),
    ]);

    // Get total revenue
    const revenueResult = await prisma.order.aggregate({
      _sum: {
        totalAmount: true,
      },
      where: {
        status: "PAID",
      },
    });
    const totalRevenue = revenueResult._sum.totalAmount || 0;

    // Get all users with management data
    const users = await prisma.user.findMany({
      orderBy: {
        createdAt: "desc",
      },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
        stripeConnectAccountId: true,
        _count: {
          select: {
            sites: true,
            orders: true,
          },
        },
        sessions: {
          orderBy: {
            createdAt: "desc",
          },
          take: 1,
          select: {
            createdAt: true,
          },
        },
      },
    });

    // Get revenue for each user
    const usersWithRevenue = await Promise.all(
      users.map(async (user) => {
        const revenueResult = await prisma.order.aggregate({
          _sum: {
            totalAmount: true,
          },
          where: {
            siteOwnerId: user.id,
            status: "PAID",
          },
        });

        return {
          id: user.id,
          name: user.name || "No name",
          email: user.email,
          createdAt: user.createdAt.toISOString(),
          sitesCount: user._count.sites,
          ordersCount: user._count.orders,
          revenue: revenueResult._sum.totalAmount || 0,
          lastLogin: user.sessions[0]?.createdAt?.toISOString() || null,
          hasStripeAccount: !!user.stripeConnectAccountId,
        };
      })
    );

    // Get top sites by revenue
    const topSitesQuery = await prisma.order.groupBy({
      by: ["subdomain", "siteOwnerId"],
      _sum: {
        totalAmount: true,
      },
      _count: {
        id: true,
      },
      where: {
        status: "PAID",
      },
      orderBy: {
        _sum: {
          totalAmount: "desc",
        },
      },
      take: 10,
    });

    // Get site details for top sites
    const topSites = await Promise.all(
      topSitesQuery.map(async (siteData) => {
        const site = await prisma.site.findFirst({
          where: {
            subdomain: siteData.subdomain,
            userId: siteData.siteOwnerId,
          },
          select: {
            id: true,
            title: true,
            subdomain: true,
            user: {
              select: {
                email: true,
              },
            },
          },
        });

        return {
          id: site?.id || "",
          title: site?.title || "Unknown Site",
          subdomain: siteData.subdomain,
          orderCount: siteData._count.id,
          revenue: siteData._sum.totalAmount || 0,
          ownerEmail: site?.user.email || "Unknown",
        };
      })
    );

    // Get user growth data (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const userGrowthQuery = await prisma.user.groupBy({
      by: ["createdAt"],
      _count: {
        id: true,
      },
      where: {
        createdAt: {
          gte: thirtyDaysAgo,
        },
      },
      orderBy: {
        createdAt: "asc",
      },
    });

    // Process user growth data by day
    const userGrowthMap = new Map<string, number>();
    userGrowthQuery.forEach((day) => {
      const dateStr = day.createdAt.toISOString().split("T")[0];
      userGrowthMap.set(dateStr, (userGrowthMap.get(dateStr) || 0) + day._count.id);
    });

    const userGrowth = Array.from(userGrowthMap.entries()).map(([date, count]) => ({
      date,
      count,
    }));

    const analytics = {
      totalUsers,
      totalSites,
      totalProducts,
      totalOrders,
      totalRevenue,
      publishedSites,
      usersWithSites,
      usersWithStripeAccount,
      userGrowth,
      users: usersWithRevenue,
      topSites,
    };

    return NextResponse.json(analytics);
  } catch (error) {
    console.error("Error fetching admin analytics:", error);
    return NextResponse.json(
      { error: "Failed to fetch analytics" },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}