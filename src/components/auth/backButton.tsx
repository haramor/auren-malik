"use client";

import Link from "next/link";
import { Button } from "../ui/button";

interface BackButtonProps {
  href: string;
  label: string;
}

export default function BackButton({ href, label }: BackButtonProps) {
  return (
    <div className="w-full flex justify-center">
      <Button variant="link" className="w-fit tracking-tight" size="sm" asChild>
        <Link href={href}>{label}</Link>
      </Button>
    </div>
  );
}
