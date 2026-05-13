"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  DashboardSquare01Icon,
  BookOpen01Icon,
  Settings01Icon,
  Logout,
  ArrowLeft01Icon,
  ArrowRight01Icon,
  LibraryIcon,
  UserGroupIcon,
  File02Icon,
  Package01Icon,
  Award05Icon,
} from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/auth.store";
import { useLogout } from "@/services/auth.service";

const navItems = [
  { label: "Dashboard", href: "/dashboard", icon: DashboardSquare01Icon },
  { label: "Courses", href: "/courses", icon: BookOpen01Icon },
  { label: "Questions", href: "/questions", icon: LibraryIcon },
  { label: "Assessments", href: "/assessments", icon: File02Icon },
  { label: "Products", href: "/products", icon: Package01Icon },
  { label: "Users", href: "/users", icon: UserGroupIcon },
  { label: "Leaderboard", href: "/leaderboard", icon: Award05Icon, adminOnly: true },
  { label: "Settings", href: "/settings", icon: Settings01Icon },
];

export function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const user = useAuthStore((state) => state.user);
  const logoutMutation = useLogout();

  const displayName = user?.name || "User";
  const isAdmin = user?.roleName?.toLowerCase() === "admin";
  const displayRole = user?.roleName
    ? user.roleName.charAt(0).toUpperCase() + user.roleName.slice(1)
    : "Member";
  const initials = displayName
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const isActive = (href: string) => {
    if (href === "/dashboard") return pathname === "/dashboard";
    return pathname.startsWith(href);
  };

  return (
    <aside
      className={cn(
        "relative flex h-full shrink-0 flex-col border-r border-sidebar-border bg-sidebar transition-[width] duration-300 ease-in-out",
        collapsed ? "w-[60px]" : "w-[216px]"
      )}
    >
      {/* Logo */}
      <div className="flex h-14 items-center border-b border-sidebar-border px-4">
        <div className="flex h-7 w-7 shrink-0 items-center justify-center bg-primary">
          <span className="text-xs font-bold text-primary-foreground tracking-tight">IX</span>
        </div>
        <span
          className={cn(
            "ml-3 text-sm font-semibold text-sidebar-foreground tracking-tight whitespace-nowrap overflow-hidden transition-all duration-300",
            collapsed ? "w-0 opacity-0" : "w-20 opacity-100"
          )}
        >
          Intellix
        </span>
      </div>

      {/* Nav */}
      <nav className="flex flex-1 flex-col gap-0.5 px-2 py-4">
        <p
          className={cn(
            "mb-2 px-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground whitespace-nowrap overflow-hidden transition-all duration-300",
            collapsed ? "opacity-0 h-0 mb-0" : "opacity-100 h-4"
          )}
        >
          Menu
        </p>
        {navItems
          .filter((item) => !item.adminOnly || isAdmin)
          .map((item) => {
          const active = isActive(item.href);
          return (
            <Link
              key={item.label}
              href={item.href}
              title={collapsed ? item.label : undefined}
              className={cn(
                "group relative flex items-center gap-3 px-2 py-2 text-sm font-medium transition-colors duration-150",
                active
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-foreground"
              )}
            >
              {/* Active bar — left edge */}
              {active && (
                <span className="absolute left-0 top-0 h-full w-0.5 bg-sidebar-primary" />
              )}
              <HugeiconsIcon
                icon={item.icon}
                size={18}
                className={cn(
                  "shrink-0 transition-colors",
                  active ? "text-sidebar-primary" : "text-muted-foreground group-hover:text-sidebar-foreground"
                )}
              />
              <span
                className={cn(
                  "whitespace-nowrap overflow-hidden transition-all duration-300",
                  collapsed ? "w-0 opacity-0" : "w-full opacity-100"
                )}
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </nav>

      {/* User + logout */}
      <div className="border-t border-sidebar-border px-2 py-3">
        <div
          className={cn(
            "flex items-center gap-2.5 px-2 py-2 overflow-hidden",
            collapsed && "justify-center"
          )}
        >
          <div className="flex h-7 w-7 shrink-0 items-center justify-center bg-sidebar-accent border border-sidebar-border text-[10px] font-bold text-sidebar-accent-foreground">
            {initials || "U"}
          </div>
          <div
            className={cn(
              "min-w-0 transition-all duration-300",
              collapsed ? "w-0 opacity-0" : "flex-1 opacity-100"
            )}
          >
            <p className="truncate text-xs font-semibold text-sidebar-foreground">{displayName}</p>
            <p className="truncate text-[11px] text-muted-foreground">{displayRole}</p>
          </div>
        </div>

        <button
          title={collapsed ? "Log out" : undefined}
          type="button"
          onClick={() => logoutMutation.mutate()}
          disabled={logoutMutation.isPending}
          className={cn(
            "mt-0.5 flex w-full cursor-pointer items-center gap-2.5 px-2 py-2 text-xs text-muted-foreground transition-colors hover:bg-danger-100 hover:text-danger-700",
            collapsed && "justify-center",
            logoutMutation.isPending && "pointer-events-none opacity-60"
          )}
        >
          <HugeiconsIcon icon={Logout} size={15} className="shrink-0" />
          <span
            className={cn(
              "whitespace-nowrap overflow-hidden transition-all duration-300",
              collapsed ? "w-0 opacity-0" : "w-full opacity-100"
            )}
          >
            {logoutMutation.isPending ? "Logging out…" : "Log out"}
          </span>
        </button>
      </div>

      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed((v) => !v)}
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        className="absolute -right-3 top-[52px] flex h-6 w-6 cursor-pointer items-center justify-center border border-border bg-card text-muted-foreground shadow-sm hover:text-foreground transition-colors z-10"
      >
        <HugeiconsIcon icon={collapsed ? ArrowRight01Icon : ArrowLeft01Icon} size={11} />
      </button>
    </aside>
  );
}
