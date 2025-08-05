import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getUserById } from "@/lib/data/user";

export async function GET() {
  try {
    const session = await auth();
    
    if (!session?.user) {
      return NextResponse.json({ isAdmin: false });
    }

    const ADMIN_EMAILS = (process.env.ADMIN_EMAILS || '').split(',').filter(Boolean);

    if (session.user.isImpersonated && session.user.originalAdminId) {
      try {
        const originalAdmin = await getUserById(session.user.originalAdminId);
        if (originalAdmin) {
          const isAdmin = ADMIN_EMAILS.includes(originalAdmin.email);
          return NextResponse.json({ isAdmin });
        }
      } catch (error) {
        console.error('Error checking original admin during impersonation:', error);
      }
      
      // Fallback: deny access if we can't verify original admin
      return NextResponse.json({ isAdmin: false });
    }

    // Normal case: check current user's email
    const isAdmin = session.user.email ? ADMIN_EMAILS.includes(session.user.email) : false;
    
    return NextResponse.json({ isAdmin });
  } catch (error) {
    console.error("Error checking admin status:", error);
    return NextResponse.json({ isAdmin: false });
  }
}