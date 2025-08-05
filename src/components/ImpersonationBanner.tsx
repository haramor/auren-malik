"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { AlertTriangle, X } from "lucide-react";
import useCurrentUser from "@/hooks/useCurrentUser";

export default function ImpersonationBanner() {
  const user = useCurrentUser();
  const [stopping, setStopping] = useState(false);

  if (!user?.isImpersonated) {
    return null;
  }

  const handleStopImpersonation = async () => {
    try {
      setStopping(true);
      const response = await fetch('/api/admin/impersonate', {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to stop impersonation');
      }

      const data = await response.json();
      window.location.href = data.redirectUrl;
    } catch (error) {
      console.error('Error stopping impersonation:', error);
      setStopping(false);
    }
  };

  return (
    <div className="bg-orange-100 border border-orange-200 px-4 py-3 flex items-center justify-between">
      <div className="flex items-center gap-2">
        <AlertTriangle className="h-4 w-4 text-orange-600" />
        <span className="text-sm font-medium text-orange-800">
          You are impersonating: <strong>{user.name || user.email}</strong>
        </span>
      </div>
      <Button
        size="sm"
        variant="outline"
        onClick={handleStopImpersonation}
        disabled={stopping}
        className="text-orange-800 border-orange-300 hover:bg-orange-50 flex items-center gap-1"
      >
        <X className="h-3 w-3" />
        {stopping ? "Stopping..." : "Stop Impersonation"}
      </Button>
    </div>
  );
}