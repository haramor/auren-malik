"use client";

import { Card, CardContent, CardFooter, CardHeader } from "../ui/card";
import BackButton from "./backButton";
import Header from "./header";

interface CardWrapperProps {
  children: React.ReactNode;
  headerMainLabel: string;
  headerSecondaryLabel?: string;
  headerAlignment?: string;
  backButtonLabel: string;
  backButtonHref: string;
  showBackButton?: boolean;
  cardWrapperStyles?: string;
}

export default function CardWrapper({
  children,
  headerMainLabel,
  headerSecondaryLabel,
  headerAlignment = "left",
  backButtonLabel,
  backButtonHref,
  showBackButton = true,
  cardWrapperStyles = "w-[420px] p-4 pb-3",
}: CardWrapperProps) {
  return (
    <Card className="flex rounded-md border-none">
      <div className={cardWrapperStyles}>
        <CardHeader>
          <Header
            mainLabel={headerMainLabel}
            secondaryLabel={headerSecondaryLabel}
            alignment={headerAlignment}
          />
        </CardHeader>
        <CardContent>{children}</CardContent>
        <CardFooter className="flex-col">
          {showBackButton && (
            <BackButton href={backButtonHref} label={backButtonLabel} />
          )}
        </CardFooter>
      </div>
    </Card>
  );
}
