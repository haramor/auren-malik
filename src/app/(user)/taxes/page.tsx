"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import useCurrentUser from "@/hooks/useCurrentUser";
import TaxesDashboard from "./_components/taxesDashboard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertTriangle, BookOpen, ExternalLink } from "lucide-react";

export default function Connect() {
  const user = useCurrentUser();
  const router = useRouter();

  useEffect(() => {
    if (user && !user.stripeConnectAccountId) {
      router.push("/business");
    }
  }, [user, router]);

  // Show loading or nothing while redirecting
  if (!user?.stripeConnectAccountId) {
    return null;
  }

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="flex items-center justify-center w-full px-6 py-10 border-b">
        <div className="max-w-[1350px] w-full">
          <h1 className="text-3xl font-medium tracking-tight">Taxes</h1>
        </div>
      </div>
      <div className="p-6 flex justify-center w-full">
        <div className="max-w-[1350px] w-full flex flex-col space-y-6">
          {/* Tax Compliance Information */}
          <Card className="border-amber-200 bg-amber-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-amber-800">
                <AlertTriangle className="h-5 w-5" />
                Important Tax Information
              </CardTitle>
            </CardHeader>
            <CardContent className="text-amber-700 space-y-3">
              <p className="font-medium">
                As an independent merchant, you are responsible for your own tax
                compliance.
              </p>
              <ul className="space-y-2 text-sm">
                <li>
                  • <strong>Sales Tax:</strong> Register and collect sales tax
                  in states where you have nexus
                </li>
                <li>
                  • <strong>Income Tax:</strong> Report business income on your
                  tax returns
                </li>
                <li>
                  • <strong>Business Licenses:</strong> Obtain required licenses
                  for your business type and location
                </li>
                <li>
                  • <strong>Record Keeping:</strong> Maintain detailed records
                  of all transactions
                </li>
              </ul>
              <div className="flex items-center gap-2 pt-2">
                <BookOpen className="h-4 w-4" />
                <span className="text-sm">
                  Consult with a tax professional for advice specific to your
                  situation.
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Helpful Resources */}
          <Card>
            <CardHeader>
              <CardTitle>Tax Resources</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <a
                  href="https://www.irs.gov/businesses/small-businesses-self-employed"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 p-3 border rounded-lg hover:bg-gray-50"
                >
                  <ExternalLink className="h-4 w-4" />
                  <div>
                    <div className="font-medium">IRS Small Business Guide</div>
                    <div className="text-gray-600">Federal tax obligations</div>
                  </div>
                </a>
                <a
                  href="https://www.streamlinedsalestax.org/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 p-3 border rounded-lg hover:bg-gray-50"
                >
                  <ExternalLink className="h-4 w-4" />
                  <div>
                    <div className="font-medium">Streamlined Sales Tax</div>
                    <div className="text-gray-600">
                      Multi-state sales tax info
                    </div>
                  </div>
                </a>
              </div>
            </CardContent>
          </Card>

          {/* Stripe Tax Tools */}
          <TaxesDashboard />
        </div>
      </div>
    </div>
  );
}
