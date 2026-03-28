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
} from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/auth.store";
import { useLogout } from "@/services/auth.service";

const navItems = [
  { label: "Dashboard", href: "/dashboard", icon: DashboardSquare01Icon },
  { label: "Courses", href: "/courses", icon: BookOpen01Icon },
  { label: "Questions", href: "/questions", icon: LibraryIcon },
  { label: "Assessments", href: "/assessments", icon: File02Icon },
  { label: "Users", href: "/users", icon: UserGroupIcon },
  { label: "Settings", href: "/settings", icon: Settings01Icon },
];

export function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const user = useAuthStore((state) => state.user);
  const logoutMutation = useLogout();

  const displayName = user?.name || "User";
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
        "relative flex h-full shrink-0 flex-col border-r border-gray-100 bg-white transition-[width] duration-300 ease-in-out",
        collapsed ? "w-[68px]" : "w-[220px]"
      )}
    >
      {/* Logo */}
      <div className="flex h-14 items-center border-b border-gray-100 px-4">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-green-500">
          <span className="text-sm font-bold text-white">I</span>
        </div>
        <span
          className={cn(
            "ml-2.5 text-base font-bold text-gray-900 whitespace-nowrap overflow-hidden transition-all duration-300",
            collapsed ? "w-0 opacity-0" : "w-24 opacity-100"
          )}
        >
          Intellix
        </span>
      </div>

      {/* Nav */}
      <nav className="flex flex-1 flex-col gap-1 p-3 pt-4">
        <p
          className={cn(
            "mb-2 px-2 text-[10px] font-semibold uppercase tracking-widest text-gray-400 whitespace-nowrap overflow-hidden transition-all duration-300",
            collapsed ? "opacity-0 h-0 mb-0" : "opacity-100 h-4"
          )}
        >
          Menu
        </p>
        {navItems.map((item) => {
          const active = isActive(item.href);
          return (
            <Link
              key={item.label}
              href={item.href}
              title={collapsed ? item.label : undefined}
              className={cn(
                "group relative flex items-center gap-3 rounded-lg px-2 py-2.5 text-sm font-medium transition-colors duration-150",
                active
                  ? "bg-green-50 text-green-700"
                  : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
              )}
            >
              {/* Active indicator */}
              {active && (
                <span className="absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-r bg-green-500" />
              )}
              <HugeiconsIcon
                icon={item.icon}
                size={19}
                className={cn(
                  "shrink-0 transition-colors",
                  active ? "text-green-600" : "text-gray-400 group-hover:text-gray-600"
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
      <div className="border-t border-gray-100 p-3">
        <div
          className={cn(
            "flex items-center gap-2.5 rounded-lg px-2 py-2 overflow-hidden",
            collapsed && "justify-center"
          )}
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-green-100 text-xs font-bold text-green-700">
            {initials || "U"}
          </div>
          <div
            className={cn(
              "min-w-0 transition-all duration-300",
              collapsed ? "w-0 opacity-0" : "flex-1 opacity-100"
            )}
          >
            <p className="truncate text-sm font-semibold text-gray-900">{displayName}</p>
            <p className="truncate text-xs text-gray-400">{displayRole}</p>
          </div>
        </div>

        <button
          title={collapsed ? "Log out" : undefined}
          type="button"
          onClick={() => logoutMutation.mutate()}
          disabled={logoutMutation.isPending}
          className={cn(
            "mt-1 flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-xs text-gray-400 transition-colors hover:bg-red-50 hover:text-red-500",
            collapsed && "justify-center",
            logoutMutation.isPending && "pointer-events-none opacity-60"
          )}
        >
          <HugeiconsIcon icon={Logout} size={16} className="shrink-0" />
          <span
            className={cn(
              "whitespace-nowrap overflow-hidden transition-all duration-300",
              collapsed ? "w-0 opacity-0" : "w-full opacity-100"
            )}
          >
            {logoutMutation.isPending ? "Logging out..." : "Log out"}
          </span>
        </button>
      </div>

      {/* Collapse toggle — floats on the right edge */}
      <button
        onClick={() => setCollapsed((v) => !v)}
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        className="absolute -right-3 top-[54px] flex h-6 w-6 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-400 shadow-sm hover:bg-gray-50 hover:text-gray-700 transition-colors z-10"
      >
        <HugeiconsIcon icon={collapsed ? ArrowRight01Icon : ArrowLeft01Icon} size={12} />
      </button>
    </aside>
  );
}
