"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Home,
  Users,
  Building2,
  BedDouble,
  CreditCard,
  BarChart3,
  Settings,
  LogOut,
  Upload,
} from "lucide-react";
import { useSession, signOut } from "next-auth/react";

interface SidebarNavItem {
  title: string;
  href: string;
  icon: React.ReactNode;
}

const sidebarNavItems: SidebarNavItem[] = [
  {
    title: "Home",
    href: "/",
    icon: <Home className="h-4 w-4" />,
  },
  {
    title: "Dashboard",
    href: "/dashboard",
    icon: <Home className="h-4 w-4" />,
  },
  {
    title: "Tenants",
    href: "/tenants",
    icon: <Users className="h-4 w-4" />,
  },
  {
    title: "Properties",
    href: "/properties",
    icon: <Building2 className="h-4 w-4" />,
  },
  {
    title: "Rooms",
    href: "/rooms",
    icon: <BedDouble className="h-4 w-4" />,
  },
  {
    title: "Payments",
    href: "/payments",
    icon: <CreditCard className="h-4 w-4" />,
  },
  {
    title: "Reports",
    href: "/reports",
    icon: <BarChart3 className="h-4 w-4" />,
  },
  {
    title: "My Properties",
    href: "/landlord/properties",
    icon: <Upload className="h-4 w-4" />,
  },
];

export function AppSidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();

  return (
    <div className="flex h-full w-64 flex-col border-r bg-background">
      <div className="flex h-14 items-center border-b px-4">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <Building2 className="h-6 w-6" />
          <span>RentalMS</span>
        </Link>
      </div>
      <nav className="flex-1 overflow-auto py-4">
        <div className="flex flex-col gap-1 px-3">
          {sidebarNavItems.map((item) => (
            <Link key={item.href} href={item.href}>
              <Button
                variant={pathname === item.href ? "secondary" : "ghost"}
                className={cn(
                  "w-full justify-start",
                  pathname === item.href && "bg-secondary"
                )}
              >
                {item.icon}
                <span className="ml-2">{item.title}</span>
              </Button>
            </Link>
          ))}
        </div>
      </nav>
      <div className="border-t p-4">
        <div className="flex items-center gap-3 mb-3">
          <div className="flex-1">
            <p className="text-sm font-medium">{session?.user?.name || "Admin"}</p>
            <p className="text-xs text-muted-foreground">
              {session?.user?.email || "emmanuel@rentalms.com"}
            </p>
          </div>
        </div>
        <Button
          variant="ghost"
          className="w-full justify-start"
          onClick={() => signOut({ callbackUrl: "/login" })}
        >
          <LogOut className="h-4 w-4" />
          <span className="ml-2">Log out</span>
        </Button>
      </div>
    </div>
  );
}