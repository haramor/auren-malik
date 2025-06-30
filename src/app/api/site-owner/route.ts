import { NextRequest, NextResponse } from "next/server"
import { getSiteOwnerInfo } from "@/lib/data/site"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const subdomain = searchParams.get('subdomain')

    if (!subdomain) {
      return NextResponse.json(
        { error: "Subdomain is required" },
        { status: 400 }
      )
    }

    const ownerInfo = await getSiteOwnerInfo(subdomain)

    return NextResponse.json({
      stripeConnectAccountId: ownerInfo.stripeConnectAccountId,
      siteTitle: ownerInfo.siteTitle,
    })
  } catch (error) {
    console.error("Error fetching site owner info:", error)
    
    if (error instanceof Error) {
      return NextResponse.json(
        { error: error.message },
        { status: 404 }
      )
    }
    
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
