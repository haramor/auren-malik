import Image from "next/image";
import { NavLink } from "./_components/navLink";
import {
  DropdownMenu,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { getCurrentUser } from "@/lib/session";
import { Button } from "@/components/ui/button";
import {
  MessageSquare,
  MessageSquareShare,
  Settings,
  User,
} from "lucide-react";
import Link from "next/link";
import ImpersonationBanner from "@/components/ImpersonationBanner";

export default async function UserLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();

  return (
    <div>
      <ImpersonationBanner />
      <header className="border-b pt-3 px-6 h-fit relative bg-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <Image
              src="/elevynlogo.png"
              alt="Elevyn Logo"
              width={32}
              height={32}
              className="rounded-full"
            />
            <p className="font-medium text-2xl mb-1">auren </p>
          </div>
          <div className="flex items-center space-x-2">
            <Button variant="outline">
              <MessageSquareShare />
              Feedback
            </Button>
            <Button
              size="icon"
              variant="ghost"
              className="rounded-full !size-9"
              asChild
            >
              <Link href="/settings">
                <Settings className="!size-5" />
              </Link>
            </Button>
            <Button
              size="icon"
              variant="ghost"
              className="rounded-full !size-9"
            >
              <Link href="/chat">
                <MessageSquare className="!size-5" />
              </Link>
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                {user?.image ? (
                  <button className="ml-1 flex items-center space-x-2 text-sm text-gray-700 hover:text-gray-900 cursor-pointer hover:opacity-90">
                    <Image
                      src={user.image}
                      alt="User Avatar"
                      width={32}
                      height={32}
                      className="rounded-full size-9"
                    />
                  </button>
                ) : (
                  <Button size="icon" className="rounded-full !size-9">
                    <User className="!size-9 rounded-full p-2.5" />
                  </Button>
                )}
              </DropdownMenuTrigger>
            </DropdownMenu>
          </div>
        </div>
        <div className="flex items-center text-sm">
          <NavLink href="/dashboard">Dashboard</NavLink>
          <NavLink href="/business">Business</NavLink>
          <NavLink href="/payouts">Payouts</NavLink>
          <NavLink href="/taxes">Taxes</NavLink>
          <NavLink href="/settings">Settings</NavLink>
        </div>
      </header>
      <div className="bg-white min-h-screen">{children}</div>
    </div>
  );
}
