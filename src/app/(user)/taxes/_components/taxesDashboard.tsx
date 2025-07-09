import useCurrentUser from "@/hooks/useCurrentUser";
import useStripeConnect from "@/hooks/useStripeConnect";
import {
  ConnectNotificationBanner,
  ConnectComponentsProvider,
} from "@stripe/react-connect-js";
// import { useState } from "react";
// import { NotificationCount } from "@stripe/connect-js";
// import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Info } from "lucide-react";

export default function TaxesDashboard() {
  const user = useCurrentUser();
  // Always call the hook, but pass null or empty string when no ID exists
  const stripeConnectInstance = useStripeConnect(
    user?.stripeConnectAccountId || ""
  );

  // 0 = no notifications, 1 = notifications, 2 = notifications dismissed
  // const [notificationDisplayState, setNotificationDisplayState] = useState(0);

  // const handleNotificationsChange = ({ total }: NotificationCount) => {
  //   if (total > 0) {
  //     setNotificationDisplayState(1);
  //   } else {
  //     setNotificationDisplayState(2);
  //   }
  // };

  // Early return if no user ID or stripe connect instance
  if (!user?.stripeConnectAccountId || !stripeConnectInstance) {
    return null;
  }

  return (
    <>
      <ConnectComponentsProvider connectInstance={stripeConnectInstance}>
        <div className="space-y-4">
          {/* {notificationDisplayState < 2 && (
            <div className={notificationDisplayState === 1 ? "mb-8" : ""}>
              <ConnectNotificationBanner
                collectionOptions={{
                  fields: "eventually_due",
                  futureRequirements: "include",
                }}
                onNotificationsChange={handleNotificationsChange}
              />
            </div>
          )} */}

          <Card>
            <CardHeader className="pt-4">
              <CardTitle className="flex items-center gap-2">
                <Info className="h-5 w-5" />
                Tax Management
              </CardTitle>
            </CardHeader>
            <CardContent className="pb-4">
              <div className="space-y-4">
                <p className="text-sm text-gray-600">
                  Sales tax is now automatically calculated and collected by our
                  platform using Stripe Tax. This ensures accurate tax
                  calculation based on your customer's location and current tax
                  rates.
                </p>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h4 className="font-medium text-blue-900 mb-2">
                    What this means for you:
                  </h4>
                  <ul className="text-sm text-blue-800 space-y-1">
                    <li>
                      • Automatic tax calculation based on customer location
                    </li>
                    <li>• Real-time tax rate updates</li>
                    <li>• Proper tax reporting and compliance</li>
                    <li>• No manual tax configuration required</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </ConnectComponentsProvider>
    </>
  );
}
