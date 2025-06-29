import useCurrentUser from "@/hooks/useCurrentUser";
import useStripeConnect from "@/hooks/useStripeConnect";
import {
  ConnectNotificationBanner,
  ConnectComponentsProvider,
  ConnectTaxSettings,
  ConnectTaxRegistrations,
  ConnectDocuments,
} from "@stripe/react-connect-js";
import { useState } from "react";
import { NotificationCount } from "@stripe/connect-js";
import { Skeleton } from "@/components/ui/skeleton";

export default function TaxesDashboard() {
  const user = useCurrentUser();
  // Always call the hook, but pass null or empty string when no ID exists
  const stripeConnectInstance = useStripeConnect(
    user?.stripeConnectAccountId || ""
  );

  // 0 = no notifications, 1 = notifications, 2 = notifications dismissed
  const [notificationDisplayState, setNotificationDisplayState] = useState(0);

  const handleNotificationsChange = ({ total }: NotificationCount) => {
    if (total > 0) {
      setNotificationDisplayState(1);
    } else {
      setNotificationDisplayState(2);
    }
  };

  const [taxSettingsLoading, setTaxSettingsLoading] = useState(true);
  const [taxRegistrationsLoading, setTaxRegistrationsLoading] = useState(true);
  const [taxInvoicesLoading, setTaxInvoicesLoading] = useState(true);

  // Early return if no user ID or stripe connect instance
  if (!user?.stripeConnectAccountId || !stripeConnectInstance) {
    return null;
  }

  return (
    <>
      <ConnectComponentsProvider connectInstance={stripeConnectInstance}>
        <div className="space-y-4">
          {notificationDisplayState < 2 && (
            <div className={notificationDisplayState === 1 ? "mb-8" : ""}>
              <ConnectNotificationBanner
                collectionOptions={{
                  fields: "eventually_due",
                  futureRequirements: "include",
                }}
                onNotificationsChange={handleNotificationsChange}
              />
            </div>
          )}

          <div className="!mb-12">
            {taxSettingsLoading && (
              <div className="space-y-4">
                <Skeleton className="h-12" />
                <Skeleton className="h-28" />
                <Skeleton className="h-12" />
              </div>
            )}
            <ConnectTaxSettings
              onLoaderStart={() => {
                setTaxSettingsLoading(false);
              }}
            />
          </div>
        </div>

        <div>
          <div className="!mb-12">
            {taxRegistrationsLoading && (
              <div className="space-y-4 mt-4">
                <div className="flex justify-between items-center">
                  <div className="flex gap-4">
                    <Skeleton className="w-24 h-10" />
                    <Skeleton className="w-24 h-10" />
                    <Skeleton className="w-24 h-10" />
                  </div>
                  <Skeleton className="w-24 h-6" />
                </div>
                {[...Array(3)].map((_, index) => (
                  <Skeleton key={index} className="w-full h-8" />
                ))}
              </div>
            )}
            <ConnectTaxRegistrations
              onLoaderStart={() => {
                setTaxRegistrationsLoading(false);
              }}
            />
          </div>
        </div>

        <div>
          {taxInvoicesLoading && (
            <div className="space-y-4">
              {[...Array(3)].map((_, index) => (
                <Skeleton key={index} className="w-full h-8" />
              ))}
            </div>
          )}
          <ConnectDocuments
            onLoaderStart={() => {
              setTaxInvoicesLoading(false);
            }}
          />
        </div>
      </ConnectComponentsProvider>
    </>
  );
}
