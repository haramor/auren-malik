"use client";

import useCurrentUser from "@/hooks/useCurrentUser";
import StripeOnboarding from "./_components/stripeOnboarding";
import BusinessDashboard from "./_components/businessDashboard";

export default function BusinessPage() {
  const user = useCurrentUser();

  return (
    <div className="flex flex-col items-center justify-center">
      {/* <div className="flex items-center justify-center w-full px-6 py-10 border-b">
        <div className="max-w-[1350px] w-full">
          <h1 className="text-3xl font-medium tracking-tight">
            Business
          </h1>
        </div>
      </div> */}
      <div className="p-6 flex justify-center w-full">
        <div className="max-w-[1350px] w-full flex flex-col">
          {user?.stripeConnectAccountId ? (
            <BusinessDashboard />
          ) : (
            <StripeOnboarding />
          )}
        </div>
      </div>
    </div>
  );
}
