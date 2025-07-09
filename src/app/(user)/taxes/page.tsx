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
      {/* <div className="flex items-center justify-center w-full px-6 py-10 border-b">
        <div className="max-w-[1350px] w-full">
          <h1 className="text-3xl font-medium tracking-tight">Taxes</h1>
        </div>
      </div> */}
      <div className="p-6 flex justify-center w-full">
        <div className="max-w-[1350px] w-full flex flex-col space-y-6">
          {/* Tax Compliance Information */}
          {/* <Card className="border-amber-300 bg-amber-50 rounded-xl shadow-sm">
            <CardHeader className="pb-2 pt-4">
              <CardTitle className="flex items-center gap-3 text-amber-900 text-lg font-bold">
                <AlertTriangle className="h-6 w-6 text-amber-600" />
                Important Tax Information
              </CardTitle>
            </CardHeader>
            <CardContent className="text-amber-800 space-y-4">
              <p className="font-semibold text-base">
                As an independent merchant, you are responsible for your own tax
                compliance.
              </p>
              <hr className="border-amber-200" />
              <ul className="space-y-3 pl-2">
                <li className="flex items-start gap-2">
                  <span className="mt-1 h-2 w-2 rounded-full bg-amber-400 inline-block" />
                  <span>
                    <strong>Sales Tax:</strong> Register and collect sales tax
                    in states where you have nexus
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1 h-2 w-2 rounded-full bg-amber-400 inline-block" />
                  <span>
                    <strong>Income Tax:</strong> Report business income on your
                    tax returns
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1 h-2 w-2 rounded-full bg-amber-400 inline-block" />
                  <span>
                    <strong>Business Licenses:</strong> Obtain required licenses
                    for your business type and location
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1 h-2 w-2 rounded-full bg-amber-400 inline-block" />
                  <span>
                    <strong>Record Keeping:</strong> Maintain detailed records
                    of all transactions
                  </span>
                </li>
              </ul>
              <div className="flex items-center gap-2 pt-3 border-t border-amber-100 pb-4">
                <BookOpen className="h-4 w-4 text-amber-700" />
                <span className="text-sm">
                  Consult with a tax professional for advice specific to your
                  situation.
                </span>
              </div>
            </CardContent>
          </Card> */}

          {/* Helpful Resources */}
          <Card>
            <CardHeader>
              <CardTitle className="pt-4">Tax Resources</CardTitle>
            </CardHeader>
            <CardContent className="pb-4">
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
