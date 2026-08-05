"use client";

import React from "react";
import Link from "next/link";
import { LeaveOverview } from "@/types/attendance";
import { LeaveBalance } from "@/types/leave";
import { Palmtree, ArrowUpRight, Plus, CheckCircle2, AlertTriangle } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface LeaveSummaryWidgetProps {
  overview: LeaveOverview;
  balances?: LeaveBalance[];
}

export const LeaveSummaryWidget: React.FC<LeaveSummaryWidgetProps> = ({
  overview,
  balances = [
    { id: 1, leaveTypeId: 1, leaveTypeCode: "CASUAL", leaveTypeName: "Casual Leave", fiscalYear: 2026, totalEntitled: 12, used: 4, carriedForward: 0, remaining: 8 },
    { id: 2, leaveTypeId: 2, leaveTypeCode: "SICK", leaveTypeName: "Sick Leave", fiscalYear: 2026, totalEntitled: 10, used: 3, carriedForward: 0, remaining: 7 },
    { id: 3, leaveTypeId: 3, leaveTypeCode: "EARNED", leaveTypeName: "Earned / Annual Leave", fiscalYear: 2026, totalEntitled: 15, used: 2, carriedForward: 0, remaining: 13 },
  ],
}) => {
  return (
    <Card maxWidth="full" className="p-6 sm:p-7 flex flex-col justify-between">
      <div>
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-2xl bg-primary/10 text-primary">
              <Palmtree className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-black tracking-tight text-content-primary">
                Leave Balances & Quota
              </h3>
              <p className="text-xs font-semibold text-content-secondary">
                Fiscal Year 2026 Entitlements
              </p>
            </div>
          </div>

          <Link href="/dashboard/leaves/apply">
            <Button size="sm" variant="gradient" className="gap-1 text-xs">
              <Plus className="w-3.5 h-3.5" />
              <span>Apply Leave</span>
            </Button>
          </Link>
        </div>

        {/* Overall Quota Stat Box */}
        <div
          className="p-4 rounded-2xl border border-divider mb-5 flex items-center justify-between shadow-xs bg-surface-tertiary"
        >
          <div>
            <span className="text-[11px] font-black uppercase tracking-wider text-content-tertiary">
              Total Available Quota
            </span>
            <div className="text-2xl font-black mt-0.5 text-content-primary">
              {overview.totalRemaining} <span className="text-xs font-bold text-content-tertiary">/ {overview.totalEntitled} Days</span>
            </div>
          </div>

          <div className="text-right">
            <span className="text-[11px] font-black uppercase tracking-wider text-content-tertiary">
              Used Year-to-Date
            </span>
            <div className="text-xl font-black text-amber-600 dark:text-amber-400 mt-0.5">
              {overview.totalUsed} Days
            </div>
          </div>
        </div>

        {/* Progress Bars Per Leave Type */}
        <div className="space-y-4">
          {balances.map((bal) => {
            const percentage = bal.totalEntitled > 0
              ? Math.round((bal.remaining / bal.totalEntitled) * 100)
              : 0;

            return (
              <div key={bal.id} className="space-y-1.5">
                <div className="flex justify-between text-xs font-extrabold">
                  <span className="text-content-primary">{bal.leaveTypeName}</span>
                  <span className="text-content-secondary">
                    <strong className="text-primary">{bal.remaining}</strong> / {bal.totalEntitled} Days
                  </span>
                </div>

                <div className="w-full bg-surface-inset h-2.5 rounded-full overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-brand-cyan to-brand-teal h-full rounded-full transition-all duration-500"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Footer Link */}
      <div className="mt-6 pt-4 border-t border-divider flex items-center justify-between text-xs">
        {overview.pendingRequestsCount > 0 ? (
          <span className="text-amber-600 dark:text-amber-400 font-extrabold flex items-center gap-1">
            <AlertTriangle className="w-3.5 h-3.5" />
            {overview.pendingRequestsCount} Request Pending Approval
          </span>
        ) : (
          <span className="text-accent-emerald font-extrabold flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            All Leave Applications Processed
          </span>
        )}

        <Link
          href="/dashboard/leaves"
          className="font-black text-primary hover:underline flex items-center gap-0.5"
        >
          <span>View History</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </Card>
  );
};

export default LeaveSummaryWidget;
