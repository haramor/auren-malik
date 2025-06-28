"use client";

import React, { useState } from "react";
import useStripeConnect from "@/hooks/useStripeConnect";
import {
  ConnectAccountOnboarding,
  ConnectComponentsProvider,
} from "@stripe/react-connect-js";
import { PropagateLoader } from "react-spinners";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { Card, CardContent } from "@/components/ui/card";

export default function BusinessPage() {
  const [accountCreatePending, setAccountCreatePending] = useState(false);
  const [error, setError] = useState(false);
  const [connectedAccountId, setConnectedAccountId] = useState();
  const stripeConnectInstance = useStripeConnect(connectedAccountId);

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="flex items-center justify-center w-full px-6 py-10 border-b">
        <div className="max-w-[1350px] w-full">
          <h1 className="text-3xl font-medium tracking-tight">
            Business details
          </h1>
        </div>
      </div>
      <div className="p-6 flex justify-center w-full">
        <div className="max-w-[1350px] w-full">
          <Card className="border-2 border-black">
            <CardContent>
              {(accountCreatePending || connectedAccountId) &&
                !stripeConnectInstance && (
                  <div className="flex justify-center items-center pt-4 pb-6">
                    <PropagateLoader size={10} color="#635BFF" />
                  </div>
                )}
              {!accountCreatePending && !connectedAccountId && (
                <div className="flex">
                  <div className="flex-grow space-y-4">
                    <div>
                      <h1 className="text-2xl font-semibold tracking-tight">
                        Finish setting up your business
                      </h1>
                      <h2 className="text-gray-700">
                        Add business details and link a bank account to accept
                        payments and handle finances.
                      </h2>
                    </div>
                    <Button
                      className="bg-[#635BFF] hover:bg-[#635BFF]/90"
                      onClick={async () => {
                        setAccountCreatePending(true);
                        setError(false);

                        try {
                          const response = await fetch(
                            "/api/stripe/create-account",
                            {
                              method: "POST",
                              headers: {
                                "Content-Type": "application/json",
                              },
                            }
                          );
                          const { account, error } = await response.json();

                          setAccountCreatePending(false);

                          if (account) {
                            setConnectedAccountId(account);
                          }

                          if (error) {
                            console.error("Error creating account:", error);
                            setError(true);
                          }
                        } catch (error) {
                          console.error("Error creating account:", error);
                          setError(true);
                        }
                      }}
                    >
                      Link account <ArrowUpRight />
                    </Button>
                  </div>
                  <div className="flex items-center w-36 px-4">
                    <Image
                      src="/stripe.png"
                      alt="Stripe Logo"
                      width={100}
                      height={100}
                    />
                  </div>
                </div>
              )}
              {stripeConnectInstance && (
                <div className="px-3 py-1">
                  <ConnectComponentsProvider
                    connectInstance={stripeConnectInstance}
                  >
                    <ConnectAccountOnboarding
                      onExit={() => {
                        setTimeout(() => {
                          window.location.reload();
                        }, 2000);
                      }}
                    />
                  </ConnectComponentsProvider>
                </div>
              )}
              {error && (
                <p className="text-destructive">Something went wrong!</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
