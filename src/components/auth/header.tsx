import { Blocks } from "lucide-react";
import Link from "next/link";

interface HeaderProps {
  mainLabel: string;
  secondaryLabel: string | undefined;
  alignment: string;
}

export default function Header({
  mainLabel,
  secondaryLabel,
  alignment,
}: HeaderProps) {
  return (
    <>
      <Link
        href="/"
        className="hover:opacity-70 transition-opacity w-fit mb-4 flex items-center gap-1.5"
      >
        <Blocks className="!size-6" />
        <span className="text-2xl tracking-tight">auren</span>
      </Link>
      <h1
        className={`text-${alignment} text-3xl font-bold tracking-tight leading-none`}
      >
        {mainLabel}
      </h1>
      {secondaryLabel && (
        <h2 className={`text-${alignment} pt-4 text-gray-400`}>
          {secondaryLabel}
        </h2>
      )}
    </>
  );
}
