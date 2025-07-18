"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";

export default function BuilderRedirect() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const siteId = searchParams.get("siteId");

    if (siteId) {
      // Redirect to new route structure
      router.replace(`/dashboard/sites/${siteId}/builder`);
    } else {
      // If no siteId, redirect to dashboard
      router.replace("/dashboard");
    }
  }, [router, searchParams]);

  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto mb-4"></div>
        <p>Redirecting to the new builder...</p>
      </div>
    </div>
  );
}
