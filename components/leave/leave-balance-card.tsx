import React from "react";
import { LeaveBalance } from "@/types/leave";
import { Calendar, Palmtree } from "lucide-react";
import { cn } from "@/lib/utils";

export interface LeaveBalanceCardProps {
  balance: LeaveBalance;
  className?: string;
}

export const LeaveBalanceCard: React.FC<LeaveBalanceCardProps> = ({ balance, className }) => {
  const usagePercentage = Math.min(
    100,
    Math.round((balance.used / (balance.totalEntitled + balance.carriedForward)) * 100)
  );

  return (
    <div
      className={cn(
        "p-5 rounded-2xl backdrop-blur-md shadow-xs hover:shadow-md transition-all flex flex-col justify-between group border border-divider bg-surface-secondary",
        className
      )}
    >
      <div>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-primary/10 text-primary flex items-center justify-center font-bold">
              <Palmtree className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold leading-tight text-content-primary">
                {balance.leaveTypeName}
              </h3>
              <span className="text-[10px] font-bold text-content-tertiary">
                Fiscal Year {balance.fiscalYear}
              </span>
            </div>
          </div>
          <span className="text-xs font-extrabold px-3 py-1 rounded-full bg-primary/15 text-primary border border-primary/30">
            {balance.remaining} Days Left
          </span>
        </div>

        {/* Usage Progress Bar */}
        <div className="space-y-1 my-3">
          <div className="flex justify-between text-[11px] font-semibold">
            <span className="text-content-secondary">Used Quota</span>
            <span className="text-primary font-bold">{usagePercentage}%</span>
          </div>
          <div className="w-full h-2 rounded-full overflow-hidden bg-surface-inset">
            <div
              className="bg-gradient-to-r from-brand-cyan to-brand-teal h-full rounded-full transition-all duration-500"
              style={{ width: `${usagePercentage}%` }}
            />
          </div>
        </div>
      </div>

      <div
        className="grid grid-cols-3 gap-2 pt-3 text-center border-t border-divider-subtle mt-1"
      >
        <div>
          <span className="text-[10px] font-bold block uppercase text-content-tertiary">Entitled</span>
          <span className="text-xs font-black text-content-primary">
            {balance.totalEntitled}
          </span>
        </div>
        <div>
          <span className="text-[10px] font-bold block uppercase text-content-tertiary">Used</span>
          <span className="text-xs font-black text-amber-600 dark:text-amber-400">
            {balance.used}
          </span>
        </div>
        <div>
          <span className="text-[10px] font-bold block uppercase text-content-tertiary">Carried</span>
          <span className="text-xs font-black text-content-secondary">
            {balance.carriedForward}
          </span>
        </div>
      </div>
    </div>
  );
};

export default LeaveBalanceCard;
