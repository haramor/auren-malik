import useCurrentUser from "@/hooks/useCurrentUser";
import useStripeConnect from "@/hooks/useStripeConnect";
import {
  ConnectNotificationBanner,
  ConnectComponentsProvider,
  ConnectPayouts,
} from "@stripe/react-connect-js";
import { useState } from "react";
import { NotificationCount } from "@stripe/connect-js";
import { Skeleton } from "@/components/ui/skeleton";

export default function PayoutsDashboard() {
  const user = useCurrentUser();
  // Always call hooks at the top level, regardless of conditions
  const stripeConnectInstance = useStripeConnect(
    user?.stripeConnectAccountId || "" // Provide a fallback value
  );

  // 0 = no notifications, 1 = notifications, 2 = notifications dismissed
  const [notificationDisplayState, setNotificationDisplayState] = useState(0);
  const [payoutsLoading, setPayoutsLoading] = useState(true);

  const handleNotificationsChange = ({ total }: NotificationCount) => {
    if (total > 0) {
      setNotificationDisplayState(1);
    } else {
      setNotificationDisplayState(2);
    }
  };

  // If no stripeConnectAccountId, then render nothing
  if (!user?.stripeConnectAccountId) {
    return null;
  }

  return (
    <>
      {stripeConnectInstance && (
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
            <div>
              {payoutsLoading && (
                <div className="space-y-6">
                  <div className="flex justify-between">
                    <div className="flex gap-6">
                      <Skeleton className="w-32 h-16" />
                      <Skeleton className="w-32 h-16" />
                      <Skeleton className="w-32 h-16" />
                    </div>
                    <Skeleton className="w-24 h-8" />
                  </div>
                  <div className="space-y-2">
                    <Skeleton className="w-96 h-8" />
                    <Skeleton className="w-20 h-8" />
                    <Skeleton className="w-16 h-8" />
                  </div>
                  <div className="flex justify-between">
                    <div className="flex gap-2">
                      {[...Array(4)].map((_, index) => (
                        <Skeleton key={index} className="w-20 h-8" />
                      ))}
                    </div>
                    <Skeleton className="w-20 h-8" />
                  </div>
                  <div className="space-y-4">
                    {[...Array(5)].map((_, index) => (
                      <Skeleton key={index} className="w-full h-8" />
                    ))}
                  </div>
                </div>
              )}
              <ConnectPayouts
                onLoaderStart={() => {
                  setPayoutsLoading(false);
                }}
              />
            </div>
          </div>
        </ConnectComponentsProvider>
      )}
    </>
  );
}
