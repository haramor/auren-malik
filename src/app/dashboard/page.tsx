import InitialSignInReloader from "@/components/auth/initialSignInReloader";
import Link from "next/link";

export default function DashboardPage() {
  return (
    <div className="p-40">
      <InitialSignInReloader />
      <Link href="/" className="underline">
        Return back
      </Link>
    </div>
  );
}
