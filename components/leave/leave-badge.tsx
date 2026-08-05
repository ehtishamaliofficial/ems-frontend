import React from "react";
import { StageCode } from "@/types/leave";
import { cn } from "@/lib/utils";

export interface LeaveBadgeProps {
  status: StageCode;
  className?: string;
}

export const LeaveBadge: React.FC<LeaveBadgeProps> = ({ status, className }) => {
  const badgeConfigs: Record<
    StageCode,
    { label: string; bg: string; text: string; border: string; dot: string }
  > = {
    DRAFT: {
      label: "Draft",
      bg: "bg-slate-200/80 dark:bg-slate-800/80",
      text: "text-slate-800 dark:text-slate-200",
      border: "border-slate-300 dark:border-slate-700",
      dot: "bg-slate-500",
    },
    PENDING_RO: {
      label: "Pending RO Approval",
      bg: "bg-amber-500/15 dark:bg-amber-500/25",
      text: "text-amber-900 dark:text-amber-200",
      border: "border-amber-500/30 dark:border-amber-500/40",
      dot: "bg-amber-500 animate-pulse",
    },
    APPROVED_BY_RO: {
      label: "Approved by RO",
      bg: "bg-cyan-500/15 dark:bg-cyan-500/25",
      text: "text-cyan-900 dark:text-cyan-200",
      border: "border-cyan-500/30 dark:border-cyan-500/40",
      dot: "bg-cyan-500",
    },
    FORWARDED_TO_SRO: {
      label: "Forwarded to SRO",
      bg: "bg-cyan-500/15 dark:bg-cyan-500/25",
      text: "text-cyan-900 dark:text-cyan-200",
      border: "border-cyan-500/30 dark:border-cyan-500/40",
      dot: "bg-cyan-500 animate-pulse",
    },
    APPROVED_BY_SRO: {
      label: "Approved by SRO",
      bg: "bg-cyan-500/15 dark:bg-cyan-500/25",
      text: "text-cyan-900 dark:text-cyan-200",
      border: "border-cyan-500/30 dark:border-cyan-500/40",
      dot: "bg-cyan-500",
    },
    FORWARDED_TO_DH: {
      label: "Forwarded to Dept Head",
      bg: "bg-purple-500/15 dark:bg-purple-500/25",
      text: "text-purple-900 dark:text-purple-200",
      border: "border-purple-500/30 dark:border-purple-500/40",
      dot: "bg-purple-500 animate-pulse",
    },
    APPROVED: {
      label: "Fully Approved",
      bg: "bg-emerald-500/15 dark:bg-emerald-500/25",
      text: "text-emerald-950 dark:text-emerald-200",
      border: "border-emerald-500/30 dark:border-emerald-500/40",
      dot: "bg-emerald-500",
    },
    REJECTED: {
      label: "Rejected",
      bg: "bg-rose-500/15 dark:bg-rose-500/25",
      text: "text-rose-950 dark:text-rose-200",
      border: "border-rose-500/30 dark:border-rose-500/40",
      dot: "bg-rose-500",
    },
    CANCELLED: {
      label: "Cancelled",
      bg: "bg-slate-200/80 dark:bg-slate-800/80",
      text: "text-slate-800 dark:text-slate-300",
      border: "border-slate-300 dark:border-slate-700",
      dot: "bg-slate-400",
    },
  };

  const config = badgeConfigs[status] || badgeConfigs.DRAFT;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border shadow-2xs transition-all whitespace-nowrap",
        config.bg,
        config.text,
        config.border,
        className
      )}
    >
      <span className={cn("w-1.5 h-1.5 rounded-full shrink-0", config.dot)} />
      <span>{config.label}</span>
    </span>
  );
};

export default LeaveBadge;
