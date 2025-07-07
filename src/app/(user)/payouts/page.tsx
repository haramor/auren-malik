"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import useCurrentUser from "@/hooks/useCurrentUser";
import PayoutsDashboard from "./_components/payoutsDashboard";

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
          <h1 className="text-3xl font-medium tracking-tight">
            Payouts
          </h1>
        </div>
      </div> */}
      <div className="p-6 flex justify-center w-full">
        <div className="max-w-[1350px] w-full flex flex-col">
          <PayoutsDashboard />
        </div>
      </div>
    </div>
  );
}
