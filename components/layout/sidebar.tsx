"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Layers,
  LayoutDashboard,
  Calendar,
  History,
  FilePlus,
  Inbox,
  UserCheck,
  Users,
  ChevronDown,
  ChevronRight,
  LogOut,
  ShieldCheck,
  Search,
  Sparkles,
  Clock,
  Settings,
  ChevronLeft,
  Menu,
} from "lucide-react";
import { cn } from "@/lib/utils";

export interface SidebarProps {
  user?: {
    name: string;
    role: string;
    initials: string;
    email: string;
  };
  onLogout?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  user = {
    name: "Ehtisham Ali",
    role: "Software Engineer",
    initials: "EA",
    email: "ehtisham@auraems.com",
  },
  onLogout,
}) => {
  const pathname = usePathname();
  const [isLeaveMenuOpen, setIsLeaveMenuOpen] = useState<boolean>(true);
  const [isCollapsed, setIsCollapsed] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");

  const toggleLeaveMenu = () => {
    if (!isCollapsed) {
      setIsLeaveMenuOpen((prev) => !prev);
    }
  };

  const toggleSidebarCollapse = () => {
    setIsCollapsed((prev) => !prev);
  };

  const handleLogoutClick = async () => {
    if (onLogout) {
      onLogout();
      return;
    }
    try {
      await fetch("/api/v1/auth/logout", { method: "POST" });
    } catch {
      // ignore
    }
    if (typeof window !== "undefined") {
      window.location.href = "/";
    }
  };

  // Helper for active link styles
  const isLinkActive = (href: string, exact = false) => {
    return exact ? pathname === href : pathname.startsWith(href);
  };

  return (
    <aside
      className={cn(
        "bg-slate-900/95 dark:bg-slate-950/95 backdrop-blur-xl text-white flex flex-col h-screen shrink-0 transition-all duration-300 ease-in-out z-30 shadow-2xl border-r border-slate-800/80 relative group/sidebar",
        isCollapsed ? "w-20" : "w-72"
      )}
    >
      {/* Collapse / Expand Rail Toggle Button */}
      <button
        type="button"
        onClick={toggleSidebarCollapse}
        className="absolute -right-3.5 top-8 w-7 h-7 rounded-full bg-brand-cyan text-white border-2 border-surface-primary flex items-center justify-center shadow-lg hover:bg-brand-cyan/85 hover:scale-110 transition-all duration-200 cursor-pointer z-40"
        title={isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
      >
        {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
      </button>

      {/* Brand Header */}
      <div className={cn("p-5 flex items-center transition-all", isCollapsed ? "justify-center" : "justify-between")}>
        <div className="flex items-center space-x-3">
          <div className="relative group">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-cyan-500 to-teal-500 rounded-2xl blur-xs opacity-70 group-hover:opacity-100 transition-opacity" />
            <div className="relative w-11 h-11 rounded-2xl bg-slate-900 border border-white/20 text-white flex items-center justify-center font-extrabold shadow-lg shrink-0">
              <Layers className="w-6 h-6 text-cyan-400 group-hover:rotate-12 transition-transform duration-300" />
            </div>
          </div>
          {!isCollapsed && (
            <div className="flex flex-col">
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-white text-base tracking-tight leading-tight">
                  AURA EMS
                </span>
                <span className="text-[9px] font-bold py-0.5 px-1.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                  v2.4
                </span>
              </div>
              <span className="text-[10px] text-slate-400 font-medium tracking-wider uppercase mt-0.5">
                Enterprise Portal
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Quick Search Filter (Only when expanded) */}
      {!isCollapsed && (
        <div className="px-5 mb-3">
          <div className="relative flex items-center">
            <Search className="w-3.5 h-3.5 absolute left-3 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search navigation..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-slate-800/60 border border-slate-700/50 text-slate-200 placeholder-slate-400 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all"
            />
          </div>
        </div>
      )}

      {/* Navigation Scrollable Body */}
      <div className="flex-1 overflow-y-auto px-3 space-y-6 py-2 custom-scrollbar">
        {/* SECTION 1: OVERVIEW */}
        <div>
          {!isCollapsed && (
            <p className="px-3 text-[10px] font-bold text-slate-400 tracking-wider uppercase mb-2">
              Overview
            </p>
          )}

          <nav className="space-y-1">
            {/* Dashboard */}
            <Link
              href="/dashboard"
              title={isCollapsed ? "Dashboard" : undefined}
              className={cn(
                "flex items-center rounded-xl transition-all cursor-pointer group relative",
                isCollapsed ? "justify-center p-3" : "px-3.5 py-2.5 text-xs font-semibold",
                isLinkActive("/dashboard", true)
                  ? "bg-gradient-to-r from-cyan-600/30 to-teal-600/20 text-white border border-cyan-500/40 shadow-sm"
                  : "text-slate-300 hover:bg-white/5 hover:text-white"
              )}
            >
              <LayoutDashboard
                className={cn(
                  "w-4 h-4 shrink-0 transition-transform duration-200 group-hover:scale-110",
                  isCollapsed ? "" : "mr-3",
                  isLinkActive("/dashboard", true) ? "text-cyan-400" : "text-slate-400 group-hover:text-cyan-400"
                )}
              />
              {!isCollapsed && <span>Dashboard</span>}
              {isLinkActive("/dashboard", true) && !isCollapsed && (
                <span className="ml-auto w-1.5 h-1.5 rounded-full bg-cyan-400 shadow-[0_0_8px_#38bdf8]" />
              )}
            </Link>

            {/* Analytics */}
            <Link
              href="/dashboard/analytics"
              title={isCollapsed ? "Analytics" : undefined}
              className={cn(
                "flex items-center rounded-xl transition-all cursor-pointer group relative",
                isCollapsed ? "justify-center p-3" : "px-3.5 py-2.5 text-xs font-semibold",
                isLinkActive("/dashboard/analytics")
                  ? "bg-gradient-to-r from-indigo-600/30 to-violet-600/20 text-white border border-indigo-500/40 shadow-sm"
                  : "text-slate-300 hover:bg-white/5 hover:text-white"
              )}
            >
              <Sparkles
                className={cn(
                  "w-4 h-4 shrink-0 transition-transform duration-200 group-hover:scale-110",
                  isCollapsed ? "" : "mr-3",
                  isLinkActive("/dashboard/analytics") ? "text-indigo-400" : "text-slate-400 group-hover:text-amber-400"
                )}
              />
              {!isCollapsed && <span>Analytics</span>}
              {!isCollapsed && (
                <span className="ml-auto text-[9px] font-extrabold px-1.5 py-0.5 rounded bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 uppercase">
                  Pro
                </span>
              )}
            </Link>
          </nav>
        </div>

        {/* SECTION 2: HUMAN RESOURCES */}
        <div>
          {!isCollapsed && (
            <p className="px-3 text-[10px] font-bold text-slate-400 tracking-wider uppercase mb-2">
              Operations & Leave
            </p>
          )}

          <nav className="space-y-1">
            {/* Leave Module Accordion */}
            <div className="flex flex-col">
              <button
                type="button"
                onClick={toggleLeaveMenu}
                title={isCollapsed ? "Leave Module" : undefined}
                className={cn(
                  "flex items-center rounded-xl transition-all cursor-pointer group w-full text-left",
                  isCollapsed ? "justify-center p-3" : "px-3.5 py-2.5 text-xs font-semibold",
                  isLeaveMenuOpen && !isCollapsed
                    ? "bg-slate-800/80 text-white"
                    : "text-slate-300 hover:bg-white/5"
                )}
              >
                <Calendar
                  className={cn(
                    "w-4 h-4 shrink-0 transition-transform duration-200 group-hover:scale-110",
                    isCollapsed ? "" : "mr-3",
                    isLeaveMenuOpen ? "text-indigo-400" : "text-slate-400 group-hover:text-indigo-400"
                  )}
                />
                {!isCollapsed && <span>Leave Module</span>}
                {!isCollapsed && (
                  <span className="ml-auto flex items-center">
                    <span className="text-[10px] font-bold text-amber-400 bg-amber-400/10 px-1.5 py-0.5 rounded mr-1.5">
                      3 Pending
                    </span>
                    {isLeaveMenuOpen ? (
                      <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                    ) : (
                      <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                    )}
                  </span>
                )}
              </button>

              {/* Submenu Accordion Items */}
              {isLeaveMenuOpen && !isCollapsed && (
                <div className="flex flex-col my-1 pl-3 space-y-1 border-l-2 border-slate-800 ml-5">
                  <Link
                    href="/dashboard/leaves"
                    className={cn(
                      "flex items-center px-3 py-2 rounded-lg text-xs font-medium transition-all",
                      isLinkActive("/dashboard/leaves", true)
                        ? "text-white font-bold bg-indigo-600/30"
                        : "text-slate-400 hover:text-white hover:bg-white/5"
                    )}
                  >
                    <History className="w-3.5 h-3.5 mr-2 shrink-0 text-slate-400" />
                    <span>History & Balances</span>
                  </Link>

                  <Link
                    href="/dashboard/leaves/apply"
                    className={cn(
                      "flex items-center px-3 py-2 rounded-lg text-xs font-medium transition-all",
                      isLinkActive("/dashboard/leaves/apply")
                        ? "text-white font-bold bg-indigo-600/30"
                        : "text-slate-400 hover:text-white hover:bg-white/5"
                    )}
                  >
                    <FilePlus className="w-3.5 h-3.5 mr-2 shrink-0 text-slate-400" />
                    <span>Apply for Leave</span>
                  </Link>

                  <Link
                    href="/dashboard/leaves/inbox"
                    className={cn(
                      "flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all",
                      isLinkActive("/dashboard/leaves/inbox")
                        ? "text-white font-bold bg-indigo-600/30"
                        : "text-slate-400 hover:text-white hover:bg-white/5"
                    )}
                  >
                    <div className="flex items-center">
                      <Inbox className="w-3.5 h-3.5 mr-2 shrink-0 text-slate-400" />
                      <span>Approvals Inbox</span>
                    </div>
                    <span className="text-[10px] font-extrabold bg-accent-rose text-white px-1.5 py-0.2 rounded-full">
                      3
                    </span>
                  </Link>

                  <Link
                    href="/dashboard/leaves/mappings"
                    className={cn(
                      "flex items-center px-3 py-2 rounded-lg text-xs font-medium transition-all",
                      isLinkActive("/dashboard/leaves/mappings")
                        ? "text-white font-bold bg-indigo-600/30"
                        : "text-slate-400 hover:text-white hover:bg-white/5"
                    )}
                  >
                    <UserCheck className="w-3.5 h-3.5 mr-2 shrink-0 text-slate-400" />
                    <span>Officer Mappings</span>
                  </Link>
                </div>
              )}
            </div>

            {/* Attendance & Shift */}
            <Link
              href="/dashboard/attendance"
              title={isCollapsed ? "Attendance & Shift" : undefined}
              className={cn(
                "flex items-center rounded-xl transition-all cursor-pointer group",
                isCollapsed ? "justify-center p-3" : "px-3.5 py-2.5 text-xs font-semibold",
                isLinkActive("/dashboard/attendance")
                  ? "bg-gradient-to-r from-indigo-600/30 to-violet-600/20 text-white border border-indigo-500/40 shadow-sm"
                  : "text-slate-300 hover:bg-white/5 hover:text-white"
              )}
            >
              <Clock
                className={cn(
                  "w-4 h-4 shrink-0 transition-transform duration-200 group-hover:scale-110",
                  isCollapsed ? "" : "mr-3",
                  isLinkActive("/dashboard/attendance") ? "text-indigo-400" : "text-slate-400 group-hover:text-indigo-400"
                )}
              />
              {!isCollapsed && <span>Attendance & Shift</span>}
            </Link>

            {/* Team Roster */}
            <Link
              href="/dashboard/team"
              title={isCollapsed ? "Team Roster" : undefined}
              className={cn(
                "flex items-center rounded-xl transition-all cursor-pointer group",
                isCollapsed ? "justify-center p-3" : "px-3.5 py-2.5 text-xs font-semibold",
                isLinkActive("/dashboard/team")
                  ? "bg-gradient-to-r from-indigo-600/30 to-violet-600/20 text-white border border-indigo-500/40 shadow-sm"
                  : "text-slate-300 hover:bg-white/5 hover:text-white"
              )}
            >
              <Users
                className={cn(
                  "w-4 h-4 shrink-0 transition-transform duration-200 group-hover:scale-110",
                  isCollapsed ? "" : "mr-3",
                  isLinkActive("/dashboard/team") ? "text-indigo-400" : "text-slate-400 group-hover:text-indigo-400"
                )}
              />
              {!isCollapsed && <span>Team Roster</span>}
            </Link>
          </nav>
        </div>

        {/* SECTION 3: SYSTEM */}
        <div>
          {!isCollapsed && (
            <p className="px-3 text-[10px] font-bold text-slate-400 tracking-wider uppercase mb-2">
              System
            </p>
          )}

          <nav className="space-y-1">
            <Link
              href="/dashboard/security"
              title={isCollapsed ? "Security & 2FA" : undefined}
              className={cn(
                "flex items-center rounded-xl transition-all cursor-pointer group",
                isCollapsed ? "justify-center p-3" : "px-3.5 py-2.5 text-xs font-semibold",
                isLinkActive("/dashboard/security")
                  ? "bg-gradient-to-r from-indigo-600/30 to-violet-600/20 text-white border border-indigo-500/40 shadow-sm"
                  : "text-slate-300 hover:bg-white/5 hover:text-white"
              )}
            >
              <ShieldCheck
                className={cn(
                  "w-4 h-4 shrink-0 transition-transform duration-200 group-hover:scale-110",
                  isCollapsed ? "" : "mr-3",
                  isLinkActive("/dashboard/security") ? "text-indigo-400" : "text-slate-400 group-hover:text-emerald-400"
                )}
              />
              {!isCollapsed && <span>Security & 2FA</span>}
              {!isCollapsed && (
                <span className="ml-auto w-2 h-2 rounded-full bg-accent-emerald animate-pulse" />
              )}
            </Link>

            <Link
              href="/dashboard/settings"
              title={isCollapsed ? "Settings" : undefined}
              className={cn(
                "flex items-center rounded-xl transition-all cursor-pointer group",
                isCollapsed ? "justify-center p-3" : "px-3.5 py-2.5 text-xs font-semibold",
                isLinkActive("/dashboard/settings")
                  ? "bg-gradient-to-r from-indigo-600/30 to-violet-600/20 text-white border border-indigo-500/40 shadow-sm"
                  : "text-slate-300 hover:bg-white/5 hover:text-white"
              )}
            >
              <Settings
                className={cn(
                  "w-4 h-4 shrink-0 transition-transform duration-200 group-hover:scale-110",
                  isCollapsed ? "" : "mr-3",
                  isLinkActive("/dashboard/settings") ? "text-indigo-400" : "text-slate-400 group-hover:text-indigo-400"
                )}
              />
              {!isCollapsed && <span>Settings</span>}
            </Link>
          </nav>
        </div>
      </div>

      {/* User Profile Card Footer */}
      <div className="p-3 border-t border-slate-800/80 bg-slate-950/40">
        <div
          className={cn(
            "p-2.5 rounded-2xl bg-slate-800/60 border border-slate-700/50 flex items-center transition-all",
            isCollapsed ? "justify-center" : "justify-between"
          )}
        >
          <div className="flex items-center space-x-3 truncate">
            {/* User Avatar with Green Online Dot */}
            <div className="relative shrink-0">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white flex items-center justify-center font-bold text-xs shadow-md">
                {user.initials}
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-accent-emerald border-2 border-slate-900" />
            </div>

            {!isCollapsed && (
              <div className="truncate">
                <p className="text-xs font-bold text-white truncate leading-snug">{user.name}</p>
                <p className="text-[10px] text-slate-400 truncate">{user.role}</p>
              </div>
            )}
          </div>

          {!isCollapsed && (
            <button
              type="button"
              onClick={handleLogoutClick}
              title="Log Out"
              className="text-slate-400 hover:text-rose-400 p-2 rounded-xl hover:bg-slate-800 transition-colors cursor-pointer shrink-0 ml-1"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
