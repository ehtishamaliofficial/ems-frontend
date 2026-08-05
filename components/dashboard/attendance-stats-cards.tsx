"use client";

import React from "react";
import { MonthlyAttendanceStats, LeaveOverview } from "@/types/attendance";
import {
  UserCheck,
  Clock,
  Palmtree,
  TrendingUp,
  AlertTriangle,
  Award,
} from "lucide-react";
import { Card } from "@/components/ui/card";

interface AttendanceStatsCardsProps {
  stats: MonthlyAttendanceStats;
  leaveOverview: LeaveOverview;
}

export const AttendanceStatsCards: React.FC<AttendanceStatsCardsProps> = ({
  stats,
  leaveOverview,
}) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      {/* 1. Monthly Attendance Rate Card */}
      <Card maxWidth="full" className="p-6 relative overflow-hidden group hover:border-brand-cyan/50 transition-all duration-300">
        <div className="flex items-center justify-between mb-3">
          <span
            className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 text-content-tertiary"
          >
            Attendance Rate
          </span>
          <div className="p-2.5 bg-brand-cyan/10 rounded-2xl text-brand-cyan group-hover:scale-110 transition-transform">
            <UserCheck className="w-5 h-5" />
          </div>
        </div>

        <div className="flex items-baseline gap-2">
          <span
            className="text-3xl sm:text-4xl font-extrabold tracking-tight text-content-primary"
          >
            {stats.attendancePercentage}%
          </span>
          <span className="text-xs font-semibold text-accent-emerald flex items-center gap-0.5">
            <TrendingUp className="w-3.5 h-3.5" /> +1.8%
          </span>
        </div>

        <div className="mt-4 space-y-1.5">
          <div className="w-full bg-surface-inset h-2 rounded-full overflow-hidden">
            <div
              className="bg-gradient-to-r from-brand-cyan to-brand-teal h-full rounded-full transition-all duration-500"
              style={{ width: `${Math.min(stats.attendancePercentage, 100)}%` }}
            />
          </div>
          <div className="flex justify-between text-[11px] text-content-secondary">
            <span>{stats.presentDays} Days Present</span>
            <span>{stats.totalWorkingDays} Working Days</span>
          </div>
        </div>
      </Card>

      {/* 2. On-Time vs Late Arrivals Card */}
      <Card maxWidth="full" className="p-6 relative overflow-hidden group hover:border-accent-emerald/50 transition-all duration-300">
        <div className="flex items-center justify-between mb-3">
          <span
            className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 text-content-tertiary"
          >
            Punctuality Ratio
          </span>
          <div className="p-2.5 bg-accent-emerald/10 rounded-2xl text-accent-emerald group-hover:scale-110 transition-transform">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        <div className="flex items-baseline gap-2">
          <span
            className="text-3xl sm:text-4xl font-extrabold tracking-tight text-content-primary"
          >
            {stats.onTimePercentage}%
          </span>
          <span className="text-xs font-medium text-accent-emerald">
            On-Time
          </span>
        </div>

        <div className="mt-4 flex items-center justify-between pt-2 border-t border-divider-subtle text-xs">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-accent-amber" />
            <span className="text-content-secondary">Late Days:</span>
            <span className="font-extrabold text-amber-600 dark:text-amber-400">{stats.lateDays}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-brand-cyan" />
            <span className="text-content-secondary">Early Exit:</span>
            <span className="font-extrabold text-content-primary">{stats.earlyLeaveDays}</span>
          </div>
        </div>
      </Card>

      {/* 3. Leave Summary & Count Card */}
      <Card maxWidth="full" className="p-6 relative overflow-hidden group hover:border-accent-amber/50 transition-all duration-300">
        <div className="flex items-center justify-between mb-3">
          <span
            className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 text-content-tertiary"
          >
            Total Leave Summary
          </span>
          <div className="p-2.5 bg-accent-amber/10 rounded-2xl text-accent-amber group-hover:scale-110 transition-transform">
            <Palmtree className="w-5 h-5" />
          </div>
        </div>

        <div className="flex items-baseline gap-2">
          <span
            className="text-3xl sm:text-4xl font-extrabold tracking-tight text-content-primary"
          >
            {leaveOverview.totalRemaining}
          </span>
          <span className="text-xs font-medium text-content-tertiary">
            Days Remaining
          </span>
        </div>

        <div className="mt-4 flex items-center justify-between pt-2 border-t border-divider-subtle text-xs">
          <div className="flex items-center gap-1 text-[11px] text-content-secondary">
            <span>Taken This Month:</span>
            <span className="font-bold text-amber-600 dark:text-amber-400">{leaveOverview.takenThisMonth} days</span>
          </div>
          {leaveOverview.pendingRequestsCount > 0 && (
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-accent-amber-light text-amber-700 dark:text-amber-300 border border-accent-amber/20 flex items-center gap-1">
              <AlertTriangle className="w-3 h-3" /> {leaveOverview.pendingRequestsCount} Pending
            </span>
          )}
        </div>
      </Card>

      {/* 4. Average Daily Work Hours & Overtime */}
      <Card maxWidth="full" className="p-6 relative overflow-hidden group hover:border-purple-500/50 transition-all duration-300">
        <div className="flex items-center justify-between mb-3">
          <span
            className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 text-content-tertiary"
          >
            Avg Work Hours
          </span>
          <div className="p-2.5 bg-purple-500/10 rounded-2xl text-purple-600 dark:text-purple-400 group-hover:scale-110 transition-transform">
            <Award className="w-5 h-5" />
          </div>
        </div>

        <div className="flex items-baseline gap-2">
          <span
            className="text-3xl sm:text-4xl font-extrabold tracking-tight text-content-primary"
          >
            {stats.avgHoursPerDay}h
          </span>
          <span className="text-xs font-medium text-purple-600 dark:text-purple-400">
            / Day Standard
          </span>
        </div>

        <div className="mt-4 flex items-center justify-between pt-2 border-t border-divider-subtle text-xs">
          <div className="flex items-center gap-1 text-[11px] text-content-secondary">
            <span>Overtime:</span>
            <span className="font-bold text-accent-emerald">+{stats.totalOvertimeHours} hrs</span>
          </div>
          <span className="text-[11px] font-medium text-content-tertiary">
            Shift: 09:00 - 17:30
          </span>
        </div>
      </Card>
    </div>
  );
};

export default AttendanceStatsCards;
