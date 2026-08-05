"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sun, Moon, ShieldCheck } from "lucide-react";
import { useTheme } from "next-themes";

export interface HeaderProps {
  title?: string;
}

export const Header: React.FC<HeaderProps> = () => {
  const pathname = usePathname();
  const { setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = mounted && resolvedTheme === "dark";

  const toggleTheme = () => {
    setTheme(isDark ? "light" : "dark");
  };

  // Generate breadcrumb items from URL path
  const segments = pathname.split("/").filter(Boolean);
  const breadcrumbs = segments.map((segment, index) => {
    const url = "/" + segments.slice(0, index + 1).join("/");
    const label =
      segment.charAt(0).toUpperCase() + segment.slice(1).replace(/-/g, " ");
    return { url, label };
  });

  return (
    <header
      className="h-16 backdrop-blur-md flex items-center justify-between px-8 z-20 shadow-xs shrink-0 transition-colors duration-200 bg-header-bg border-b border-header-border"
    >
      {/* Breadcrumb Path Navigation */}
      <div className="flex items-center text-xs font-medium text-content-secondary">
        <Link href="/dashboard" className="hover:text-primary transition-colors">
          AURA EMS
        </Link>
        {breadcrumbs.map((crumb, idx) => {
          const isLast = idx === breadcrumbs.length - 1;
          return (
            <React.Fragment key={crumb.url}>
              <span className="mx-2 text-content-tertiary">/</span>
              <Link
                href={crumb.url}
                className={`transition-colors ${
                  isLast
                    ? "font-bold text-content-primary"
                    : "hover:text-primary"
                }`}
              >
                {crumb.label}
              </Link>
            </React.Fragment>
          );
        })}
      </div>

      {/* Header Action Icons */}
      <div className="flex items-center space-x-3">
        <div className="hidden sm:flex items-center gap-1.5 text-xs font-semibold text-accent-emerald bg-accent-emerald-light border border-accent-emerald/20 py-1.5 px-3 rounded-full">
          <ShieldCheck className="w-4 h-4" />
          <span>2FA Protected</span>
        </div>

        {/* Theme Toggle Button */}
        <button
          type="button"
          onClick={toggleTheme}
          title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
          className="px-3 py-1.5 rounded-xl transition-all flex items-center gap-2 text-xs font-semibold cursor-pointer shadow-xs bg-surface-tertiary border border-divider text-content-primary"
        >
          {isDark ? (
            <>
              <Sun className="w-4 h-4 text-amber-400" />
              <span>Light Mode</span>
            </>
          ) : (
            <>
              <Moon className="w-4 h-4 text-primary" />
              <span>Dark Mode</span>
            </>
          )}
        </button>
      </div>
    </header>
  );
};

export default Header;
