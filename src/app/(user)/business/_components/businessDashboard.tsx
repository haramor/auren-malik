import useCurrentUser from "@/hooks/useCurrentUser";
import useStripeConnect from "@/hooks/useStripeConnect";
import {
  ConnectAccountManagement,
  ConnectComponentsProvider,
  ConnectNotificationBanner,
} from "@stripe/react-connect-js";
import { useState } from "react";
import { NotificationCount } from "@stripe/connect-js";
import { Skeleton } from "@/components/ui/skeleton";

export default function BusinessDashboard() {
  const user = useCurrentUser();
  // Always call hooks at the top level, regardless of conditions
  const stripeConnectInstance = useStripeConnect(
    user?.stripeConnectAccountId || "" // Provide a fallback value
  );

  // 0 = no notifications, 1 = notifications, 2 = notifications dismissed
  const [notificationDisplayState, setNotificationDisplayState] = useState(0);
  const [managementLoading, setManagementLoading] = useState(true);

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
              {managementLoading && (
                <div className="space-y-4">
                  {[...Array(4)].map((_, index) => (
                    <div className="space-y-4" key={index}>
                      <Skeleton key={index + "1"} className="w-96 h-6" />
                      <Skeleton key={index + "2"} className="w-full h-6" />
                      <Skeleton key={index + "3"} className="w-[50%] h-6" />
                    </div>
                  ))}
                </div>
              )}
              <ConnectAccountManagement
                onLoaderStart={() => {
                  setManagementLoading(false);
                }}
              />
            </div>
          </div>
        </ConnectComponentsProvider>
      )}
    </>
  );
}
