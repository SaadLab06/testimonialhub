"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  Settings,
  CreditCard,
  LogOut,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { createClient } from "@/lib/supabase/client";
import { getInitials } from "@/lib/utils";
import type { Profile } from "@/lib/types";

interface HeaderProps {
  profile: Profile;
}

function getPageName(pathname: string): string {
  const segments = pathname.split("/").filter(Boolean);

  // If we're at /dashboard, show "Dashboard"
  if (segments.length <= 1) {
    return "Dashboard";
  }

  // Get the last meaningful segment
  const lastSegment = segments[segments.length - 1];
  // Capitalize first letter
  return lastSegment.charAt(0).toUpperCase() + lastSegment.slice(1);
}

export function Header({ profile }: HeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      // We listen on the main content area, but since the header is in the flex column,
      // we check the scroll of the parent overflow container
      const main = document.querySelector("main");
      if (main) {
        setScrolled(main.scrollTop > 0);
      }
    };

    const main = document.querySelector("main");
    if (main) {
      main.addEventListener("scroll", handleScroll, { passive: true });
      return () => main.removeEventListener("scroll", handleScroll);
    }
  }, []);

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
  };

  const pageName = getPageName(pathname);

  return (
    <header
      className={`sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between border-b border-border px-4 transition-colors duration-150 md:px-6 lg:px-10 ${
        scrolled
          ? "bg-background/80 backdrop-blur-xl"
          : "bg-background"
      }`}
    >
      {/* Left: Breadcrumb / Page name */}
      <div className="flex items-center gap-2">
        <h1 className="text-lg font-semibold text-foreground">{pageName}</h1>
      </div>

      {/* Right: User avatar dropdown (useful on all sizes, but especially mobile) */}
      <div className="flex items-center gap-3">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex items-center gap-2 rounded-full transition-colors duration-150 hover:opacity-80 focus:outline-none">
              <Avatar size="sm">
                {profile.avatar_url && (
                  <AvatarImage
                    src={profile.avatar_url}
                    alt={profile.full_name ?? "User"}
                  />
                )}
                <AvatarFallback>
                  {getInitials(profile.full_name ?? profile.email)}
                </AvatarFallback>
              </Avatar>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <div className="px-2 py-1.5">
              <p className="truncate text-sm font-medium text-foreground">
                {profile.full_name ?? "User"}
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {profile.email}
              </p>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => router.push("/dashboard/settings")}>
              <Settings className="mr-2 h-4 w-4" />
              Settings
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => router.push("/dashboard/billing")}>
              <CreditCard className="mr-2 h-4 w-4" />
              Billing
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleSignOut}>
              <LogOut className="mr-2 h-4 w-4" />
              Sign Out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
