import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET() {
  try {
    const cookieStore = await cookies();
    const impersonatingUserId = cookieStore.get('impersonating')?.value;

    if (!impersonatingUserId) {
      return NextResponse.json({ impersonating: false });
    }

    const user = await prisma.user.findUnique({
      where: { id: impersonatingUserId },
      select: {
        id: true,
        email: true,
        name: true,
        stripeConnectAccountId: true,
      }
    });

    if (!user) {
      const response = NextResponse.json({ impersonating: false });
      response.cookies.delete('impersonating');
      return response;
    }

    return NextResponse.json({
      impersonating: true,
      user: user
    });
  } catch (error) {
    console.error("Error checking impersonation:", error);
    return NextResponse.json({ impersonating: false });
  } finally {
    await prisma.$disconnect();
  }
}